import { z } from "zod";

export const LANGS = { en: "English", es: "Español", zh: "中文", vi: "Tiếng Việt", hi: "हिन्दी", tl: "Tagalog" } as const;
export type Lang = keyof typeof LANGS;

export const Frequency = z.enum(["daily", "twice daily", "3x per week", "every other day"]);
export const Side = z.enum(["left", "right", "both"]);

/** What the therapist prescribed. The single source of truth the checker compares against. */
export const PrescribedExercise = z.object({
  name: z.string().min(2),
  sets: z.number().int().min(1).max(10),
  reps: z.number().int().min(1).max(50).nullable().default(null),
  holdSeconds: z.number().int().min(1).max(120).nullable().default(null),
  minutes: z.number().int().min(1).max(90).nullable().default(null),
  words: z.array(z.string().min(1).max(40)).max(20).nullable().default(null),
  frequency: Frequency,
  side: Side.nullable().default(null),
  notes: z.string().max(300).nullable().default(null),
});
export type PrescribedExercise = z.infer<typeof PrescribedExercise>;

export const Prescription = z.object({
  patient: z.object({
    firstName: z.string().min(1).max(40),
    age: z.number().int().min(1).max(120).nullable(),
    condition: z.string().min(2).max(120),
    language: z.enum(Object.keys(LANGS) as [Lang, ...Lang[]]),
  }),
  therapist: z.object({ name: z.string().min(1).max(60), clinic: z.string().max(80).nullable() }),
  exercises: z.array(PrescribedExercise).min(1).max(8),
  weeks: z.number().int().min(1).max(12),
});
export type Prescription = z.infer<typeof Prescription>;

/** The planner's output: patient-friendly instructions for each prescribed exercise. */
export const PlannedExercise = z.object({
  id: z.string().describe("Short slug, e.g. 'hand-squeeze'."),
  name: z.string().describe("The prescribed exercise name, unchanged."),
  plainName: z.string().describe("A friendly name a patient understands, 4 words or fewer."),
  sets: z.number().int(),
  reps: z.number().int().nullable(),
  holdSeconds: z.number().int().nullable(),
  minutes: z.number().int().nullable(),
  words: z.array(z.string()).nullable().describe("Speech practice words, copied exactly from the prescription, or null."),
  frequency: Frequency,
  side: Side.nullable(),
  steps: z.array(z.string()).min(2).max(5).describe("Short how-to steps, 12 words or fewer each. Do not add numbers that weren't prescribed."),
  safety: z.string().describe("One short safety tip, e.g. 'Stop if you feel sharp pain.'"),
  picture: z.string().describe("A one-sentence description of a simple illustration of this exercise."),
  local: z
    .object({ plainName: z.string(), steps: z.array(z.string()), safety: z.string() })
    .nullable()
    .describe("The same plainName, steps and safety in the patient's language, or null if the patient's language is English."),
});
export type PlannedExercise = z.infer<typeof PlannedExercise>;

export const Plan = z.object({
  greeting: z.string().describe("One warm sentence to the patient, by first name. No medical claims."),
  greetingLocal: z.string().nullable(),
  exercises: z.array(PlannedExercise),
});
export type Plan = z.infer<typeof Plan>;

export type Art = { exerciseId: string; attachmentId: string | null; kind: "image" | "placeholder"; model: string | null };

export type CheckRow = { id: string; exercise: string; name: string; pass: boolean; detail: string };
export type CheckReport = { pass: boolean; rows: CheckRow[]; checkedAt: string };

export type Status = "queued" | "planning" | "illustrating" | "designing" | "checking" | "awaiting_approval" | "published" | "needs_fix";

export type TimelineItem = { at: string; who: string; text: string; kind: string; more?: string[] };
