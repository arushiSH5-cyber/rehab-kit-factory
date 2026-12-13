// 8 demo use cases. Each is a realistic prescription a therapist could post. Demo data, not patients.
import type { Prescription } from "./types";

type Ex = Partial<Prescription["exercises"][number]> & { name: string; sets: number; frequency: Prescription["exercises"][number]["frequency"] };
const ex = (e: Ex): Prescription["exercises"][number] => ({
  reps: null, holdSeconds: null, minutes: null, words: null, side: null, notes: null, ...e,
});

export type Preset = { id: string; title: string; emoji: string; who: string; therapy: "PT" | "OT" | "Speech"; messy: string; prescription: Prescription };

export const PRESETS: Preset[] = [
  {
    id: "stroke", title: "Stroke: hand & arm", emoji: "🧠", who: "Adult after a stroke", therapy: "OT",
    messy: "Maria 64 stroke R hand, squeezes 3x10 daily, wrist lifts 2x15 daily, reach forward 2x10, Spanish",
    prescription: {
      patient: { firstName: "Maria", age: 64, condition: "stroke", language: "es" },
      therapist: { name: "Dr. Lee, OT", clinic: "Mission Rehab" },
      exercises: [
        ex({ name: "Hand squeeze", sets: 3, reps: 10, frequency: "daily", side: "right" }),
        ex({ name: "Wrist lift", sets: 2, reps: 15, frequency: "daily", side: "right" }),
        ex({ name: "Reach forward", sets: 2, reps: 10, frequency: "daily", side: "right" }),
      ],
      weeks: 4,
    },
  },
  {
    id: "knee", title: "Knee replacement", emoji: "🦵", who: "Adult after knee surgery", therapy: "PT",
    messy: "James 71 knee replacement L, heel slides 3x10 twice a day, knee straighten 3x10 twice a day, sit to stand 2x8 daily",
    prescription: {
      patient: { firstName: "James", age: 71, condition: "knee replacement", language: "en" },
      therapist: { name: "Sam Ortiz, PT", clinic: null },
      exercises: [
        ex({ name: "Heel slide", sets: 3, reps: 10, frequency: "twice daily", side: "left" }),
        ex({ name: "Knee straighten", sets: 3, reps: 10, frequency: "twice daily", side: "left" }),
        ex({ name: "Sit to stand", sets: 2, reps: 8, frequency: "daily" }),
      ],
      weeks: 6,
    },
  },
  {
    id: "sports", title: "Sprained ankle", emoji: "⚽", who: "Athlete after an ankle sprain", therapy: "PT",
    messy: "Diego 19 ankle sprain R, ankle circles 2x10 daily, balance 3x30s daily, heel raises 3x12 every other day",
    prescription: {
      patient: { firstName: "Diego", age: 19, condition: "ankle sprain", language: "en" },
      therapist: { name: "Priya Shah, PT", clinic: "Campus Sports Medicine" },
      exercises: [
        ex({ name: "Ankle circles", sets: 2, reps: 10, frequency: "daily", side: "right" }),
        ex({ name: "Single-leg balance", sets: 3, holdSeconds: 30, frequency: "daily", side: "right" }),
        ex({ name: "Heel raises", sets: 3, reps: 12, frequency: "every other day" }),
      ],
      weeks: 4,
    },
  },
  {
    id: "back", title: "Back & neck pain", emoji: "🪑", who: "Desk worker with back and neck pain", therapy: "PT",
    messy: "Linh 38 back pain, chin tucks 2x10 twice a day, knee to chest 2x20s daily, walking 15 min daily, Vietnamese",
    prescription: {
      patient: { firstName: "Linh", age: 38, condition: "back pain", language: "vi" },
      therapist: { name: "Alex Kim, PT", clinic: null },
      exercises: [
        ex({ name: "Chin tuck", sets: 2, reps: 10, frequency: "twice daily" }),
        ex({ name: "Knee to chest stretch", sets: 2, holdSeconds: 20, frequency: "daily" }),
        ex({ name: "Walking program", sets: 1, minutes: 15, frequency: "daily" }),
      ],
      weeks: 4,
    },
  },
  {
    id: "falls", title: "Fall prevention", emoji: "👵", who: "Older adult at risk of falling", therapy: "PT",
    messy: "Rosa 82 fall risk, sit to stand 2x8 daily, heel raises 2x10 daily, balance 3x10s daily, Tagalog",
    prescription: {
      patient: { firstName: "Rosa", age: 82, condition: "fall risk", language: "tl" },
      therapist: { name: "Jordan Bell, PT", clinic: "Sunset Senior Center" },
      exercises: [
        ex({ name: "Sit to stand", sets: 2, reps: 8, frequency: "daily" }),
        ex({ name: "Heel raises", sets: 2, reps: 10, frequency: "daily" }),
        ex({ name: "Balance at the counter", sets: 3, holdSeconds: 10, frequency: "daily" }),
      ],
      weeks: 8,
    },
  },
  {
    id: "parkinsons", title: "Parkinson's", emoji: "🚶", who: "Adult with Parkinson's", therapy: "PT",
    messy: "Wei 69 parkinson's, big steps 3x10 daily, marching 2x20 daily, Chinese",
    prescription: {
      patient: { firstName: "Wei", age: 69, condition: "Parkinson's", language: "zh" },
      therapist: { name: "Dana Cruz, PT", clinic: null },
      exercises: [
        ex({ name: "Big steps", sets: 3, reps: 10, frequency: "daily" }),
        ex({ name: "Marching in place", sets: 2, reps: 20, frequency: "daily" }),
      ],
      weeks: 6,
    },
  },
  {
    id: "kids", title: "Kids: cerebral palsy", emoji: "🧒", who: "Child with cerebral palsy (kit for parents)", therapy: "OT",
    messy: "Ava 6 cerebral palsy L hand, block stacking game 3x5 daily, squeeze ball 2x10 daily",
    prescription: {
      patient: { firstName: "Ava", age: 6, condition: "cerebral palsy", language: "en" },
      therapist: { name: "Ms. Patel, OT", clinic: "Children's Therapy Center" },
      exercises: [
        ex({ name: "Block stacking game", sets: 3, reps: 5, frequency: "daily", side: "left" }),
        ex({ name: "Squeeze ball", sets: 2, reps: 10, frequency: "daily", side: "left" }),
      ],
      weeks: 4,
    },
  },
  {
    id: "speech", title: "Speech after stroke", emoji: "🗣️", who: "Adult with aphasia after a stroke", therapy: "Speech",
    messy: "Ravi 58 stroke aphasia, word practice 2 rounds daily: water, help, family, tea, bathroom, Hindi",
    prescription: {
      patient: { firstName: "Ravi", age: 58, condition: "aphasia after stroke", language: "hi" },
      therapist: { name: "Mia Rossi, SLP", clinic: null },
      exercises: [ex({ name: "Word practice", sets: 2, words: ["water", "help", "family", "tea", "bathroom"], frequency: "daily" })],
      weeks: 4,
    },
  },
];
