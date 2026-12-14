// Built-in exercise library. Used when no model is reachable (offline dev) and as a reference for the planner.
import type { Lang, Plan, PlannedExercise, PrescribedExercise, Prescription } from "./types";

type Entry = {
  match: RegExp;
  id: string;
  plainName: string;
  steps: string[];
  safety: string;
  picture: string;
  es: { plainName: string; steps: string[]; safety: string };
};

const LIB: Entry[] = [
  {
    match: /heel slide/i,
    id: "heel-slide",
    plainName: "Heel slide",
    steps: ["Lie on your back with legs straight.", "Slide your heel toward you, bending the knee.", "Slide it back out slowly."],
    safety: "Go only as far as feels okay.",
    picture: "A person lying on a bed sliding one heel toward their body.",
    es: { plainName: "Deslizar el talón", steps: ["Acuéstate boca arriba con las piernas estiradas.", "Desliza el talón hacia ti, doblando la rodilla.", "Vuelve a estirarla despacio."], safety: "Llega solo hasta donde te sientas bien." },
  },
  {
    match: /balance|single.?leg|stand on one/i,
    id: "balance",
    plainName: "Balance on one leg",
    steps: ["Stand next to a counter and hold it.", "Lift one foot off the floor.", "Hold still, then switch legs."],
    safety: "Keep a hand near the counter at all times.",
    picture: "A person standing on one leg holding a kitchen counter.",
    es: { plainName: "Equilibrio en un pie", steps: ["Párate junto a la mesa y agárrate.", "Levanta un pie del piso.", "Quédate quieto y cambia de pierna."], safety: "Mantén una mano cerca de la mesa siempre." },
  },
  {
    match: /ankle|alphabet|circle/i,
    id: "ankle-circles",
    plainName: "Ankle circles",
    steps: ["Sit with your foot off the floor.", "Draw slow circles with your toes.", "Switch direction."],
    safety: "Keep the movement small and smooth.",
    picture: "A foot drawing circles in the air while seated.",
    es: { plainName: "Círculos con el tobillo", steps: ["Siéntate con el pie levantado.", "Dibuja círculos lentos con los dedos.", "Cambia de dirección."], safety: "Haz el movimiento pequeño y suave." },
  },
  {
    match: /chin tuck|neck/i,
    id: "chin-tuck",
    plainName: "Chin tuck",
    steps: ["Sit up straight and look ahead.", "Gently pull your chin straight back.", "Relax."],
    safety: "Don't tilt your head down.",
    picture: "A person sitting tall, gently tucking their chin back.",
    es: { plainName: "Meter la barbilla", steps: ["Siéntate derecho y mira al frente.", "Lleva la barbilla hacia atrás con suavidad.", "Relájate."], safety: "No bajes la cabeza." },
  },
  {
    match: /knee.?to.?chest|back|cat.?cow|pelvic tilt|bridge/i,
    id: "back-stretch",
    plainName: "Gentle back stretch",
    steps: ["Lie on your back with knees bent.", "Hug one knee toward your chest.", "Lower it and switch."],
    safety: "Stop if pain runs down your leg.",
    picture: "A person lying on a mat hugging one knee to their chest.",
    es: { plainName: "Estiramiento de espalda", steps: ["Acuéstate boca arriba con las rodillas dobladas.", "Abraza una rodilla hacia el pecho.", "Bájala y cambia."], safety: "Para si el dolor baja por la pierna." },
  },
  {
    match: /big step|amplitude|turn/i,
    id: "big-steps",
    plainName: "Big steps",
    steps: ["Stand tall in a clear hallway.", "Take big, long steps.", "Swing your arms as you walk."],
    safety: "Clear the floor of rugs and clutter first.",
    picture: "A person taking big confident steps down a clear hallway.",
    es: { plainName: "Pasos grandes", steps: ["Párate derecho en un pasillo libre.", "Da pasos grandes y largos.", "Mueve los brazos al caminar."], safety: "Quita alfombras y cosas del piso primero." },
  },
  {
    match: /word|speech|say|naming|read aloud/i,
    id: "word-practice",
    plainName: "Word practice",
    steps: ["Sit somewhere quiet.", "Say each word out loud slowly.", "Repeat any word that felt hard."],
    safety: "Take a break if you feel tired.",
    picture: "A person reading words aloud from a card at a kitchen table.",
    es: { plainName: "Práctica de palabras", steps: ["Siéntate en un lugar tranquilo.", "Di cada palabra en voz alta, despacio.", "Repite las palabras difíciles."], safety: "Descansa si te sientes cansado." },
  },
  {
    match: /stack|block|pick up toy|grab toy|game/i,
    id: "block-game",
    plainName: "Block tower game",
    steps: ["Put blocks on the table.", "Pick up one block at a time.", "Stack them into a tower!"],
    safety: "An adult should sit with the child.",
    picture: "A child happily stacking colorful blocks on a table.",
    es: { plainName: "Juego de la torre", steps: ["Pon bloques en la mesa.", "Toma un bloque a la vez.", "¡Haz una torre!"], safety: "Un adulto debe estar con el niño." },
  },
  {
    match: /walk(ing)? program|walk for|walking/i,
    id: "walking",
    plainName: "Daily walk",
    steps: ["Wear comfortable shoes.", "Walk at a pace where you can still talk.", "Slow down for the last part."],
    safety: "Stop and call your care team if you feel chest pain or dizziness.",
    picture: "A person walking happily on a park path.",
    es: { plainName: "Caminata diaria", steps: ["Usa zapatos cómodos.", "Camina a un ritmo en el que puedas hablar.", "Ve más despacio al final."], safety: "Para y llama a tu equipo médico si sientes dolor de pecho o mareo." },
  },
  {
    match: /squeeze|grip|ball/i,
    id: "hand-squeeze",
    plainName: "Hand squeeze",
    steps: ["Hold a soft ball in your hand.", "Squeeze it slowly.", "Let go slowly."],
    safety: "Stop if you feel sharp pain.",
    picture: "A hand gently squeezing a soft round ball on a table.",
    es: { plainName: "Apretar la mano", steps: ["Sostén una pelota blanda en la mano.", "Apriétala despacio.", "Suéltala despacio."], safety: "Para si sientes un dolor fuerte." },
  },
  {
    match: /wrist.*(lift|ext|raise)|(lift|raise).*wrist/i,
    id: "wrist-lift",
    plainName: "Wrist lift",
    steps: ["Rest your forearm on a table, palm down.", "Lift your hand up at the wrist.", "Lower it slowly."],
    safety: "Keep your forearm on the table.",
    picture: "A forearm resting on a table with the hand lifting up at the wrist.",
    es: { plainName: "Levantar la muñeca", steps: ["Apoya el antebrazo en la mesa, palma hacia abajo.", "Levanta la mano desde la muñeca.", "Bájala despacio."], safety: "Mantén el antebrazo sobre la mesa." },
  },
  {
    match: /finger|open.*hand|hand.*open|spread/i,
    id: "finger-spread",
    plainName: "Open your hand",
    steps: ["Make a gentle fist.", "Open your hand wide.", "Spread your fingers apart."],
    safety: "Move slowly and gently.",
    picture: "A hand opening from a fist with fingers spread wide.",
    es: { plainName: "Abrir la mano", steps: ["Cierra la mano suavemente.", "Abre la mano bien.", "Separa los dedos."], safety: "Muévete despacio y con suavidad." },
  },
  {
    match: /reach|shoulder.*flex/i,
    id: "reach-forward",
    plainName: "Reach forward",
    steps: ["Sit tall in a chair.", "Reach your arm forward slowly.", "Bring it back to your lap."],
    safety: "Don't lean too far forward.",
    picture: "A person sitting in a chair reaching one arm forward.",
    es: { plainName: "Estirar el brazo", steps: ["Siéntate derecho en una silla.", "Estira el brazo hacia adelante despacio.", "Vuelve a ponerlo en tus piernas."], safety: "No te inclines demasiado." },
  },
  {
    match: /sit.*stand|stand.*sit|chair rise/i,
    id: "sit-to-stand",
    plainName: "Sit to stand",
    steps: ["Sit at the edge of a sturdy chair.", "Lean forward and stand up.", "Sit back down slowly."],
    safety: "Use a chair that won't slide. Have someone nearby.",
    picture: "A person standing up from a sturdy chair.",
    es: { plainName: "Pararse de la silla", steps: ["Siéntate al borde de una silla firme.", "Inclínate hacia adelante y párate.", "Siéntate despacio."], safety: "Usa una silla que no se deslice. Ten a alguien cerca." },
  },
  {
    match: /heel.*(raise|lift)|calf|toe.*raise/i,
    id: "heel-raise",
    plainName: "Heel raise",
    steps: ["Hold the back of a chair.", "Rise up onto your toes.", "Lower your heels slowly."],
    safety: "Always hold on to something steady.",
    picture: "A person holding a chair back and rising onto their toes.",
    es: { plainName: "Subir los talones", steps: ["Agárrate del respaldo de una silla.", "Súbete en las puntas de los pies.", "Baja los talones despacio."], safety: "Siempre agárrate de algo firme." },
  },
  {
    match: /quad|knee.*(ext|straight)|leg.*(straight|ext)/i,
    id: "knee-straighten",
    plainName: "Straighten your knee",
    steps: ["Sit in a chair.", "Straighten one knee slowly.", "Lower your foot back down."],
    safety: "Stop if your knee hurts more.",
    picture: "A person sitting in a chair straightening one leg.",
    es: { plainName: "Estirar la rodilla", steps: ["Siéntate en una silla.", "Estira una rodilla despacio.", "Baja el pie otra vez."], safety: "Para si la rodilla te duele más." },
  },
  {
    match: /march|step|walk/i,
    id: "seated-march",
    plainName: "Marching in place",
    steps: ["Stand tall and hold a counter.", "Lift one knee, then the other.", "Keep a steady pace."],
    safety: "Hold on to something steady.",
    picture: "A person holding a kitchen counter, lifting one knee.",
    es: { plainName: "Marchar en el lugar", steps: ["Párate derecho y agárrate de la mesa.", "Levanta una rodilla y luego la otra.", "Mantén un ritmo constante."], safety: "Agárrate de algo firme." },
  },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "exercise";

export function libraryEntry(name: string): Entry | null {
  return LIB.find((e) => e.match.test(name)) ?? null;
}

/** Offline planner: real, deterministic, copies the numbers straight from the prescription. */
export function libraryPlan(rx: Prescription): Plan {
  const lang = rx.patient.language as Lang;
  const exercises: PlannedExercise[] = rx.exercises.map((ex, i) => {
    const e = libraryEntry(ex.name);
    const base = e ?? {
      id: slug(ex.name),
      plainName: ex.name,
      steps: ["Get into a comfortable position.", "Do the movement slowly, as your therapist showed you.", "Rest between sets."],
      safety: "Stop if you feel sharp pain.",
      picture: `A person doing the exercise "${ex.name}" slowly and comfortably.`,
      es: null,
    };
    return {
      id: `${base.id}-${i + 1}`,
      name: ex.name,
      plainName: base.plainName,
      sets: ex.sets,
      reps: ex.reps,
      holdSeconds: ex.holdSeconds,
      minutes: ex.minutes ?? null,
      words: ex.words ?? null,
      frequency: ex.frequency,
      side: ex.side,
      steps: base.steps,
      safety: base.safety,
      picture: base.picture,
      local: lang === "es" && base.es ? base.es : null,
    };
  });
  return {
    greeting: `Hi ${rx.patient.firstName}! Here is your home exercise plan from ${rx.therapist.name}.`,
    greetingLocal: lang === "es" ? `¡Hola ${rx.patient.firstName}! Este es tu plan de ejercicios de ${rx.therapist.name}.` : null,
    exercises,
  };
}

// ---------- Messy text → prescription (offline fallback) ----------

const FREQ: [RegExp, PrescribedExercise["frequency"]][] = [
  [/twice (a )?day|2x ?(a |per )?day|bid/i, "twice daily"],
  [/3x ?(a |per )?week|three times a week/i, "3x per week"],
  [/every other day/i, "every other day"],
  [/daily|every day|each day|qd/i, "daily"],
];
const LANG_WORDS: [RegExp, Lang][] = [
  [/spanish|español/i, "es"],
  [/chinese|mandarin|cantonese/i, "zh"],
  [/vietnamese/i, "vi"],
  [/hindi/i, "hi"],
  [/tagalog|filipino/i, "tl"],
];

export function parseLoose(text: string): Prescription {
  const name = text.match(/^\s*([A-Z][a-z]+)/)?.[1] ?? "Patient";
  const age = Number(text.match(/\b(\d{1,3})\s*(?:y\/?o|yo|years?|,)/i)?.[1] ?? text.match(/^\s*\p{L}+\s+(\d{1,3})\b/u)?.[1] ?? NaN);
  const condition = text.match(/\b(stroke|parkinson'?s|knee replacement|hip replacement|acl|rotator cuff|back pain|cerebral palsy|fall risk)\b/i)?.[1] ?? "rehabilitation";
  const lang = LANG_WORDS.find(([r]) => r.test(text))?.[1] ?? "en";
  const globalFreq = FREQ.find(([r]) => r.test(text))?.[1] ?? "daily";
  const side: PrescribedExercise["side"] = /\b(R|right)\b/.test(text) ? "right" : /\b(L|left)\b/.test(text) ? "left" : null;

  const exercises: PrescribedExercise[] = [];
  for (const part of text.split(/[,;\n]|\band\b/)) {
    const m = part.match(/([a-z][a-z\s-]{2,40}?)\s+(\d{1,2})\s*[x×]\s*(\d{1,3})\s*(s|sec|seconds)?\b/i);
    if (!m) continue;
    const isHold = Boolean(m[4]);
    exercises.push({
      name: m[1].trim().replace(/^(do|then)\s+/i, "").replace(/\s+/g, " "),
      sets: Number(m[2]),
      reps: isHold ? null : Number(m[3]),
      holdSeconds: isHold ? Number(m[3]) : null,
      minutes: null,
      words: null,
      frequency: FREQ.find(([r]) => r.test(part))?.[1] ?? globalFreq,
      side,
      notes: null,
    });
  }
  return {
    patient: { firstName: name, age: Number.isFinite(age) && age > 0 && age < 120 ? age : null, condition, language: lang },
    therapist: { name: "Your therapist", clinic: null },
    exercises: exercises.length ? exercises : [{ name: "Hand squeeze", sets: 3, reps: 10, holdSeconds: null, minutes: null, words: null, frequency: globalFreq, side, notes: null }],
    weeks: 4,
  };
}
