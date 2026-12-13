// The four agents. Each does one job and returns data; factory.ts posts it to the Board.
import { dose } from "./checker";
import { libraryPlan } from "./library";
import { droidObject, gatewayObject, hasGateway, illustrate, plannerEngine, type Engine } from "./llm";
import { LANGS, Plan, type Art, type Prescription } from "./types";
import { getBoard } from "./board";
import type { Design } from "./store";

// ---------------- Planner ----------------

const PLANNER_RULES = `You write home exercise kits for rehab patients from a therapist's prescription.
Rules (a separate safety checker verifies every one, and rejects the kit if any is broken):
- One planned exercise per prescribed exercise, same order, "name" copied exactly.
- Copy sets, reps, holdSeconds, minutes, words, frequency and side EXACTLY. Never change or round a number.
- Steps are short, plain words (12 words or fewer each), reading level of a 10-year-old.
- Do NOT write any number in steps or safety. The kit shows the dose separately.
- Never claim the exercise cures or treats anything. Never add an exercise.
- For a child, phrase steps as a fun game for the parent to run.
- "local": the same plainName, steps and safety translated into the patient's language, or null if the language is English.`;

function plannerPrompt(rx: Prescription, feedback?: string[]): string {
  return `${PLANNER_RULES}

Patient: ${rx.patient.firstName}, ${rx.patient.age ?? "age unknown"}, ${rx.patient.condition}. Language: ${LANGS[rx.patient.language]} (${rx.patient.language}).
Therapist: ${rx.therapist.name}.
Prescription (JSON, the source of truth):
${JSON.stringify(rx.exercises, null, 1)}
${feedback?.length ? `\nYour last kit was REJECTED by the safety checker. Fix exactly these problems:\n- ${feedback.join("\n- ")}` : ""}`;
}

export async function runPlanner(rx: Prescription, feedback?: string[]): Promise<{ plan: Plan; engine: Engine }> {
  const engine = plannerEngine();
  try {
    if (engine === "droid") return { plan: await droidObject(Plan, plannerPrompt(rx, feedback)), engine };
    if (engine === "gateway")
      return { plan: await gatewayObject(Plan, "You are a careful rehab kit planner.", plannerPrompt(rx, feedback)), engine };
  } catch (e) {
    console.error(`[planner] ${engine} failed, using the built-in library:`, (e as Error).message);
  }
  return { plan: libraryPlan(rx), engine: "library" };
}

/** A therapist edited a number: copy the new dose into the plan without rewriting anything else. */
export function patchPlan(plan: Plan, rx: Prescription): Plan {
  return {
    ...plan,
    exercises: plan.exercises.map((p, i) => {
      const want = rx.exercises.find((e) => e.name === p.name) ?? rx.exercises[i];
      if (!want) return p;
      return { ...p, sets: want.sets, reps: want.reps, holdSeconds: want.holdSeconds, minutes: want.minutes, words: want.words, frequency: want.frequency, side: want.side };
    }),
  };
}

// ---------------- Illustrator ----------------

const STYLE =
  "Soft 3D clay illustration, cute and friendly, pastel colors, rounded shapes, plain light background, gentle studio lighting, no text, no numbers, no logos.";

const PALETTE = ["#F7C8C8", "#C9E4DE", "#FCE1A8", "#C6D8F7", "#E2D4F4", "#D5EBC8"];
const EMOJI: [RegExp, string][] = [
  [/hand|squeeze|grip|finger|wrist|ball/i, "✋"],
  [/knee|heel|leg|quad/i, "🦵"],
  [/ankle|foot|toe|calf/i, "🦶"],
  [/balance|stand/i, "🧍"],
  [/walk|step|march/i, "🚶"],
  [/neck|chin/i, "🙆"],
  [/back|chest|bridge/i, "🧘"],
  [/word|speech|say/i, "🗣️"],
  [/block|game|toy|stack/i, "🧸"],
  [/reach|arm|shoulder/i, "💪"],
];

function placeholderSvg(name: string, i: number): string {
  const bg = PALETTE[i % PALETTE.length];
  const emoji = EMOJI.find(([r]) => r.test(name))?.[1] ?? "⭐";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<defs><radialGradient id="g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="${bg}"/></radialGradient>
<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-opacity=".18"/></filter></defs>
<rect width="512" height="512" rx="96" fill="${bg}"/>
<circle cx="256" cy="240" r="150" fill="url(#g)" filter="url(#s)"/>
<text x="256" y="300" font-size="160" text-anchor="middle" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${emoji}</text>
</svg>`;
}

export async function runIllustrator(plan: Plan, keep: Art[] = []): Promise<Art[]> {
  const team = getBoard();
  const out: Art[] = [];
  for (const [i, ex] of plan.exercises.entries()) {
    const kept = keep.find((a) => a.exerciseId === ex.id) ?? keep[i];
    if (kept?.attachmentId && kept.kind === "image") {
      out.push({ ...kept, exerciseId: ex.id });
      continue;
    }
    let art: Art | null = null;
    if (hasGateway() && process.env.ILLUSTRATOR !== "off") {
      try {
        const { bytes, model } = await illustrate(`${ex.picture} ${STYLE}`);
        const file = await team.upload({ data: new Uint8Array(bytes), name: `${ex.id}.png`, type: "image/png" });
        art = { exerciseId: ex.id, attachmentId: file.id, kind: "image", model };
      } catch (e) {
        console.error("[illustrator] image model failed, using a placeholder:", (e as Error).message);
      }
    }
    if (!art) {
      const svg = new TextEncoder().encode(placeholderSvg(ex.name, i));
      const file = await team.upload({ data: svg, name: `${ex.id}.svg`, type: "image/svg+xml" });
      art = { exerciseId: ex.id, attachmentId: file.id, kind: "placeholder", model: null };
    }
    out.push(art);
  }
  return out;
}

// ---------------- Designer (deterministic) ----------------

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const onDay: Record<string, (d: number) => boolean> = {
  daily: () => true,
  "twice daily": () => true,
  "3x per week": (d) => d === 0 || d === 2 || d === 4,
  "every other day": (d) => d % 2 === 0,
};

export function runDesigner(rx: Prescription, plan: Plan, version: number): Design {
  const schedule = DAYS.map((day, d) => ({
    day,
    exerciseIds: plan.exercises.filter((e) => onDay[e.frequency]?.(d) ?? true).map((e) => e.id),
  }));
  return {
    pages: ["print", "phone", "checklist", "calendar"],
    schedule,
    version,
  };
}

export function doseLine(e: Parameters<typeof dose>[0] & { frequency: string; side: string | null }): string {
  return `${dose(e)} · ${e.frequency}${e.side ? ` · ${e.side} side` : ""}`;
}

export function icsFor(rx: Prescription, plan: Plan, startIso = new Date().toISOString()): string {
  const start = new Date(startIso);
  start.setHours(9, 0, 0, 0);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const rule: Record<string, string> = {
    daily: "FREQ=DAILY",
    "twice daily": "FREQ=DAILY",
    "3x per week": "FREQ=WEEKLY;BYDAY=MO,WE,FR",
    "every other day": "FREQ=DAILY;INTERVAL=2",
  };
  const events = plan.exercises.flatMap((e, i) => {
    const times = e.frequency === "twice daily" ? [9, 18] : [9];
    return times.map((h, k) => {
      const s = new Date(start);
      s.setHours(h, i * 10, 0, 0);
      const end = new Date(s.getTime() + 10 * 60_000);
      return [
        "BEGIN:VEVENT",
        `UID:${e.id}-${k}@rehab-kit-factory`,
        `DTSTAMP:${fmt(new Date())}`,
        `DTSTART:${fmt(s)}`,
        `DTEND:${fmt(end)}`,
        `RRULE:${rule[e.frequency]};UNTIL=${fmt(new Date(start.getTime() + rx.weeks * 7 * 86_400_000))}`,
        `SUMMARY:${e.plainName}: ${dose(e)}`,
        `DESCRIPTION:${e.steps.join(" ").replace(/[,;]/g, "\\$&")}`,
        "BEGIN:VALARM",
        "TRIGGER:-PT0M",
        "ACTION:DISPLAY",
        `DESCRIPTION:Time for ${e.plainName}`,
        "END:VALARM",
        "END:VEVENT",
      ].join("\r\n");
    });
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rehab Kit Factory//EN", ...events, "END:VCALENDAR"].join("\r\n");
}
