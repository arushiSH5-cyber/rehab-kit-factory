// The Safety Checker. Code, not a model: it never wrote the plan, and it trusts only the prescription.
import type { CheckReport, CheckRow, Plan, Prescription } from "./types";

const numbersIn = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

export const dose = (e: { sets: number; reps: number | null; holdSeconds: number | null; minutes?: number | null; words?: string[] | null }) =>
  e.minutes != null
    ? `${e.minutes} min`
    : e.words?.length
      ? `${e.sets} × ${e.words.length} words`
      : `${e.sets} × ${e.reps != null ? `${e.reps} reps` : e.holdSeconds != null ? `${e.holdSeconds}s hold` : "as shown"}`;

const describe = (e: Parameters<typeof dose>[0] & { frequency: string; side: string | null }) =>
  `${dose(e)}, ${e.frequency}${e.side ? `, ${e.side} side` : ""}`;

export function checkKit(rx: Prescription, plan: Plan): CheckReport {
  const rows: CheckRow[] = [];
  const used = new Set<number>();

  rx.exercises.forEach((want, i) => {
    // Match by position first (the planner keeps the order), then by name.
    let j = plan.exercises[i]?.name === want.name ? i : plan.exercises.findIndex((p) => p.name === want.name);
    if (j < 0 || used.has(j)) j = -1;
    const got = j >= 0 ? plan.exercises[j] : null;
    if (!got) {
      rows.push({ id: `missing-${i}`, exercise: want.name, name: "Prescribed exercise is in the kit", pass: false, detail: `“${want.name}” is missing from the kit.` });
      return;
    }
    used.add(j);

    const diffs: string[] = [];
    if (got.sets !== want.sets) diffs.push(`sets ${got.sets} (prescribed ${want.sets})`);
    if ((got.reps ?? null) !== (want.reps ?? null)) diffs.push(`reps ${got.reps ?? "none"} (prescribed ${want.reps ?? "none"})`);
    if ((got.holdSeconds ?? null) !== (want.holdSeconds ?? null)) diffs.push(`hold ${got.holdSeconds ?? "none"}s (prescribed ${want.holdSeconds ?? "none"}s)`);
    if ((got.minutes ?? null) !== (want.minutes ?? null)) diffs.push(`${got.minutes ?? "no"} minutes (prescribed ${want.minutes ?? "none"})`);
    const gw = (got.words ?? []).join("|"), ww = (want.words ?? []).join("|");
    if (gw !== ww) diffs.push(`word list changed`);
    if (got.frequency !== want.frequency) diffs.push(`“${got.frequency}” (prescribed “${want.frequency}”)`);
    if ((got.side ?? null) !== (want.side ?? null)) diffs.push(`side ${got.side ?? "none"} (prescribed ${want.side ?? "none"})`);
    rows.push({
      id: `dose-${i}`,
      exercise: want.name,
      name: "Dose matches the prescription",
      pass: diffs.length === 0,
      detail: diffs.length ? `Mismatch: ${diffs.join("; ")}.` : `Matches: ${describe(want)}.`,
    });

    // No numbers in the instructions that the therapist didn't prescribe (e.g. "hold for 10 seconds").
    const allowed = new Set([want.sets, want.reps, want.holdSeconds, want.minutes].filter((n): n is number => n != null));
    const text = [...got.steps, got.safety, ...(got.local ? [...got.local.steps, got.local.safety] : [])].join(" ");
    const extra = [...new Set(numbersIn(text).filter((n) => !allowed.has(n)))];
    rows.push({
      id: `numbers-${i}`,
      exercise: want.name,
      name: "No unprescribed numbers in the steps",
      pass: extra.length === 0,
      detail: extra.length ? `Steps mention ${extra.join(", ")}, which the therapist didn't prescribe.` : "Steps add no new numbers.",
    });

    // The translation exists when the patient doesn't read English.
    if (rx.patient.language !== "en") {
      const ok = Boolean(got.local && got.local.steps.length === got.steps.length && got.local.plainName);
      rows.push({
        id: `lang-${i}`,
        exercise: want.name,
        name: "Translated for the patient",
        pass: ok,
        detail: ok ? `All ${got.steps.length} steps are in the patient's language.` : "The patient's-language version is missing or incomplete.",
      });
    }
  });

  const extras = plan.exercises.filter((_, j) => !used.has(j));
  rows.push({
    id: "extras",
    exercise: "—",
    name: "Nothing added that wasn't prescribed",
    pass: extras.length === 0,
    detail: extras.length ? `Not prescribed: ${extras.map((e) => `“${e.name}”`).join(", ")}.` : `Exactly the ${rx.exercises.length} prescribed exercises.`,
  });

  return { pass: rows.every((r) => r.pass), rows, checkedAt: new Date().toISOString() };
}
