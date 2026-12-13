// The factory: every step is a Vercel Board task. Each agent claims its task, posts its work in the
// kit's thread as itself, and completes the task, which makes the next one ready.
import { AGENTS, CH, getBoard } from "./board";
import { patchPlan, runDesigner, runIllustrator, runPlanner } from "./agents";
import { checkKit } from "./checker";
import { createKitThread, postAs, readKit, setStatus } from "./store";
import type { Plan, Prescription } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Step = "plan" | "illustrate" | "design" | "check" | "approve";
const AGENT_FOR: Record<Step, keyof typeof AGENTS> = {
  plan: "planner",
  illustrate: "illustrator",
  design: "designer",
  check: "checker",
  approve: "therapist",
};
const MAX_FIXES = 2;
const LEASE = 300;

async function createRound(kitId: string, steps: Step[], who: string) {
  const team = getBoard();
  const round = String(Date.now());
  const text: Record<Step, string> = {
    plan: `Plan the home kit for ${who}`,
    illustrate: `Illustrate each exercise for ${who}`,
    design: `Design print, phone, checklist and calendar for ${who}`,
    check: `Safety-check ${who}'s kit against the prescription`,
    approve: `Therapist approval for ${who}'s kit`,
  };
  await team.tasks.createMany(
    CH.work,
    steps.map((step, i) => ({
      key: step,
      text: `${text[step]} (kit #${kitId})`,
      labels: { kit: kitId, step, round },
      ...(i > 0 ? { needs: [{ key: steps[i - 1] }] } : {}),
    })) as any,
  );
}

export async function startKit(rx: Prescription): Promise<string> {
  const kitId = await createKitThread(rx);
  await createRound(kitId, ["plan", "illustrate", "design", "check", "approve"], rx.patient.firstName);
  return kitId;
}

export async function kitTasks(kitId: string) {
  const team = getBoard();
  const { tasks } = await team.tasks.list({ channel: CH.work, label: { kit: kitId }, state: "all", limit: 100 } as any);
  return (tasks as any[]).map((t) => ({
    id: String(t.message.id),
    step: t.message.labels?.step as Step,
    round: t.message.labels?.round as string,
    state: t.message.task?.state as string,
    text: t.message.text as string,
    result: t.message.task?.result ?? null,
    reason: t.message.task?.reason ?? t.message.task?.blocked?.reason ?? null,
    createdAt: t.message.createdAt,
  }));
}

/** Run every task of this kit that is ready, in order, until nothing more is ready. */
export async function runKit(kitId: string): Promise<string[]> {
  const ran: string[] = [];
  for (let guard = 0; guard < 12; guard++) {
    const ready = (await kitTasks(kitId)).filter((t) => t.state === "ready").sort((a, b) => Number(a.id) - Number(b.id));
    const next = ready.find((t) => t.step !== "approve");
    if (next) {
      const ok = await runTask(kitId, next.id, next.step);
      if (ok) ran.push(next.step);
      else break;
      continue;
    }
    const gate = ready.find((t) => t.step === "approve");
    if (gate) {
      // The approval task waits on a person. The owner blocks it until the therapist answers.
      await getBoard().tasks.block(gate.id, "Waiting for the therapist to review and approve", { kind: "awaiting_approval" });
      await setStatus(kitId, "awaiting_approval");
      ran.push("awaiting_approval");
    }
    break;
  }
  return ran;
}

async function runTask(kitId: string, taskId: string, step: Step): Promise<boolean> {
  const agent = getBoard().as(AGENTS[AGENT_FOR[step]].name);
  let claim: any;
  try {
    claim = await agent.tasks.claim(taskId, { lease: LEASE });
  } catch (e: any) {
    if (e?.status === 409 || /409|claimed|waiting|finished/i.test(String(e?.message))) return false; // someone else has it
    throw e;
  }
  try {
    const kit = await readKit(kitId);
    if (!kit) throw new Error(`Kit ${kitId} not found`);
    const rx = kit.prescription;

    if (step === "plan") {
      await setStatus(kitId, "planning");
      const { plan, engine } = await runPlanner(rx);
      await postAs("planner", kitId, "plan", `**Plan ready** · ${plan.exercises.length} exercises · written by ${engineName(engine)}`, { plan, engine });
      await claim.complete(`Planned ${plan.exercises.length} exercises with ${engineName(engine)}`);
    }

    if (step === "illustrate") {
      await setStatus(kitId, "illustrating");
      const art = await runIllustrator(kit.plan!, kit.art);
      const real = art.filter((a) => a.kind === "image").length;
      await postAs("illustrator", kitId, "art", `**Pictures ready** · ${real} illustrated, ${art.length - real} placeholder`, { art });
      await claim.complete(`${art.length} pictures`);
    }

    if (step === "design") {
      await setStatus(kitId, "designing");
      const version = (kit.design?.version ?? 0) + 1;
      const design = runDesigner(rx, kit.plan!, version);
      await postAs("designer", kitId, "design", `**Kit designed (v${version})** · print page, phone page, checklist, calendar`, { design });
      await claim.complete(`Kit v${version}: print, phone, checklist, calendar`);
    }

    if (step === "check") {
      await setStatus(kitId, "checking");
      let plan = kit.plan!;
      let report = checkKit(rx, plan);
      await postReport(kitId, report, 1);
      for (let fix = 1; !report.pass && fix <= MAX_FIXES; fix++) {
        // Send the failures back to the planner, then check again.
        const reasons = report.rows.filter((r) => !r.pass).map((r) => `${r.exercise}: ${r.detail}`);
        await setStatus(kitId, "needs_fix");
        await claim.renew(LEASE);
        const { plan: fixed, engine } = await runPlanner(rx, reasons);
        plan = fixed;
        await postAs("planner", kitId, "plan", `**Plan fixed (attempt ${fix})** · after the safety checker's notes · ${engineName(engine)}`, { plan, engine });
        await postAs("designer", kitId, "design", `**Kit redesigned** with the fixed plan`, { design: runDesigner(rx, plan, (kit.design?.version ?? 0) + fix) });
        report = checkKit(rx, plan);
        await postReport(kitId, report, fix + 1);
      }
      if (report.pass) {
        await claim.complete(`PASS · ${report.rows.length} checks`);
      } else {
        await setStatus(kitId, "needs_fix");
        await claim.fail(`FAIL after ${MAX_FIXES} fixes: ${report.rows.filter((r) => !r.pass).map((r) => r.detail).join(" ")}`.slice(0, 990));
        return false;
      }
    }
    return true;
  } catch (e) {
    console.error(`[factory] ${step} failed:`, e);
    await claim.fail(`${step} crashed: ${(e as Error).message}`.slice(0, 990)).catch(() => {});
    await setStatus(kitId, "needs_fix").catch(() => {});
    return false;
  }
}

async function postReport(kitId: string, report: ReturnType<typeof checkKit>, attempt: number) {
  const failed = report.rows.filter((r) => !r.pass);
  const table = report.rows.map((r) => (r.pass ? `✅ ${r.exercise} · ${r.name}` : `❌ ${r.exercise}: ${r.detail}`)).join("\n");
  await postAs(
    "checker",
    kitId,
    "check",
    `**Safety check ${report.pass ? "PASSED" : "FAILED"}** (attempt ${attempt}) · ${report.rows.length - failed.length}/${report.rows.length}\n${table}`,
    { report, attempt },
  );
}

const engineName = (e: string) => (e === "droid" ? "Factory Droid" : e === "gateway" ? "AI Gateway" : "built-in library");

// ---------------- Human actions ----------------

export async function approveKit(kitId: string, by: string) {
  const team = getBoard();
  const kit = await readKit(kitId);
  if (!kit) throw new Error("not_found");
  if (!kit.check?.pass) throw new Error("not_checked");
  const gate = (await kitTasks(kitId)).filter((t) => t.step === "approve" && t.state === "blocked").pop();
  if (!gate) throw new Error("not_awaiting_approval");
  await team.tasks.unblock(gate.id);
  const claim = await team.as(AGENTS.therapist.name).tasks.claim(gate.id, { lease: 60 });
  await postAs("therapist", kitId, "approval", `**Approved by ${by}** · kit published`, { by });
  await claim.complete(`Approved by ${by}`);
  await setStatus(kitId, "published");
}

/** Change one number. Only the planner's copy of the dose, the designer and the checker run again: the art stays. */
export async function editKit(kitId: string, exercise: number, field: "sets" | "reps" | "holdSeconds" | "minutes" | "frequency", value: number | string) {
  const kit = await readKit(kitId);
  if (!kit?.plan) throw new Error("not_found");
  const rx: Prescription = structuredClone(kit.prescription);
  const target = rx.exercises[exercise];
  if (!target) throw new Error("no_such_exercise");
  (target as any)[field] = value;
  await cancelOpen(kitId);
  await postAs("therapist", kitId, "rx", `**Prescription changed** · ${target.name}: ${field} → ${value}`, { rx });
  await postAs("planner", kitId, "plan", `**Dose updated** · pictures and wording kept`, { plan: patchPlan(kit.plan, rx), engine: "patch" });
  await setStatus(kitId, "designing");
  await createRound(kitId, ["design", "check", "approve"], rx.patient.firstName);
}

/** Demo only: slip a wrong number into the plan so the audience sees the checker catch it. */
export async function simulateMistake(kitId: string) {
  const kit = await readKit(kitId);
  if (!kit?.plan) throw new Error("not_found");
  const plan: Plan = structuredClone(kit.plan);
  const ex = plan.exercises[0];
  if (ex.reps != null) ex.reps = ex.reps + 5;
  else if (ex.holdSeconds != null) ex.holdSeconds = ex.holdSeconds * 2;
  else ex.sets = ex.sets + 2;
  ex.steps = [...ex.steps.slice(0, -1), `${ex.steps.at(-1)} Do it 20 times.`];
  await cancelOpen(kitId);
  await postAs("planner", kitId, "plan", `**Plan changed** (DEMO: a deliberate mistake was injected)`, { plan, engine: "demo-mistake" }, { demo: "mistake" });
  await setStatus(kitId, "checking");
  await createRound(kitId, ["check", "approve"], kit.prescription.patient.firstName);
}

export async function checkin(kitId: string, exerciseId: string, date: string) {
  await postAs("therapist", kitId, "checkin", `Patient checked in: ${exerciseId} on ${date}`, { exerciseId, date });
}

async function cancelOpen(kitId: string) {
  const team = getBoard();
  for (const t of await kitTasks(kitId)) {
    if (["ready", "waiting", "blocked", "claimed"].includes(t.state)) {
      await team.tasks.cancel(t.id, "Replaced by a newer round").catch(() => {});
    }
  }
}

/** Weekly progression: propose next week's dose from the check-ins, for the therapist to approve. */
export async function proposeProgression(kitId: string) {
  const kit = await readKit(kitId);
  if (!kit?.plan || kit.status !== "published") return null;
  const weekAgo = Date.now() - 7 * 86_400_000;
  const recent = kit.checkins.filter((c) => Date.parse(c.date) >= weekAgo);
  const days = new Set(recent.map((c) => c.date.slice(0, 10))).size;
  const proposal =
    days >= 5
      ? `${kit.prescription.patient.firstName} practiced ${days} of the last 7 days. Suggest progressing: +2 reps on each exercise.`
      : `${kit.prescription.patient.firstName} practiced ${days} of the last 7 days. Suggest keeping the same dose and checking in.`;
  await postAs("planner", kitId, "note", `**Weekly progression proposal** · ${proposal} (therapist decides)`, { proposal, days });
  return { kitId, days, proposal };
}
