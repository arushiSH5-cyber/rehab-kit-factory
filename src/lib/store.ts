// Reading and writing a kit's state. The Board is the database: the kit's thread holds every version.
import { AGENTS, CH, getBoard, readJson, withJson } from "./board";
import { dose } from "./checker";
import type { Art, CheckReport, Plan, Prescription, Status, TimelineItem } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Msg = any;

export type Kind = "rx" | "plan" | "art" | "design" | "check" | "approval" | "checkin" | "note";

export type Design = {
  pages: string[];
  schedule: { day: string; exerciseIds: string[] }[];
  version: number;
};

export type KitState = {
  id: string;
  status: Status;
  prescription: Prescription;
  plan: Plan | null;
  art: Art[];
  design: Design | null;
  check: CheckReport | null;
  approval: { by: string; at: string } | null;
  checkins: { exerciseId: string; date: string }[];
  timeline: TimelineItem[];
  createdAt: string | null;
  updatedAt: string | null;
};

export async function createKitThread(rx: Prescription): Promise<string> {
  const team = getBoard().as(AGENTS.therapist.name);
  const ex = rx.exercises.map((e) => `- ${e.name}: ${dose(e)}, ${e.frequency}`).join("\n");
  const msg = await team.post(CH.kits, {
    text: withJson(`**New kit: ${rx.patient.firstName}** (${rx.patient.condition}) from ${rx.therapist.name}\n${ex}`, { kind: "rx", rx }),
    labels: { status: "queued", kind: "kit" },
  });
  return String(msg.id);
}

export async function postAs(agent: keyof typeof AGENTS, kitId: string, kind: Kind, text: string, data: unknown, labels: Record<string, string> = {}) {
  const team = getBoard().as(AGENTS[agent].name);
  return team.reply(kitId, { text: withJson(text, { kind, ...((data as object) ?? {}) }), labels: { kind, ...labels } });
}

export async function setStatus(kitId: string, status: Status) {
  await getBoard().label(kitId, { set: { status } });
}

function who(m: Msg): string {
  const by = m.by ?? {};
  return by.profile ?? m.author?.name ?? m.author?.handle ?? by.name ?? "factory";
}

export async function readKit(kitId: string): Promise<KitState | null> {
  const team = getBoard();
  let thread: Msg;
  try {
    thread = await team.thread(kitId, { limit: 500 });
  } catch {
    return null;
  }
  const root: Msg = thread.message;
  const rootData = readJson<{ kind: string; rx: Prescription }>(root?.text);
  if (!rootData?.rx) return null;

  const state: KitState = {
    id: kitId,
    status: (root.labels?.status as Status) ?? "queued",
    prescription: rootData.rx,
    plan: null,
    art: [],
    design: null,
    check: null,
    approval: null,
    checkins: [],
    timeline: [{ at: root.createdAt ?? "", who: who(root), kind: "rx", text: "Prescription posted" }],
    createdAt: root.createdAt ?? null,
    updatedAt: root.createdAt ?? null,
  };

  for (const m of thread.replies as Msg[]) {
    const d = readJson<any>(m.text);
    const lines = String(m.text ?? "").split("```json")[0].trim().split("\n");
    state.timeline.push({ at: m.createdAt ?? "", who: who(m), kind: d?.kind ?? "note", text: lines[0].replace(/\*\*/g, ""), more: lines.slice(1) });
    state.updatedAt = m.createdAt ?? state.updatedAt;
    if (!d) continue;
    switch (d.kind) {
      case "rx":
        state.prescription = d.rx;
        break;
      case "plan":
        state.plan = d.plan;
        break;
      case "art":
        for (const a of d.art as Art[]) state.art = [...state.art.filter((x) => x.exerciseId !== a.exerciseId), a];
        break;
      case "design":
        state.design = d.design;
        break;
      case "check":
        state.check = d.report;
        break;
      case "approval":
        state.approval = { by: d.by, at: m.createdAt ?? new Date().toISOString() };
        break;
      case "checkin":
        state.checkins.push({ exerciseId: d.exerciseId, date: d.date });
        break;
    }
  }
  return state;
}

export async function listKits() {
  const team = getBoard();
  const page: Msg = await team.threads({ channel: CH.kits, limit: 100 });
  return (page.threads as Msg[])
    .map((t) => {
      const d = readJson<{ rx: Prescription }>(t.message.text);
      if (!d?.rx) return null;
      return {
        id: String(t.message.id),
        patient: d.rx.patient.firstName,
        condition: d.rx.patient.condition,
        language: d.rx.patient.language,
        therapist: d.rx.therapist.name,
        exercises: d.rx.exercises.length,
        status: (t.message.labels?.status as Status) ?? "queued",
        updatedAt: t.last?.createdAt ?? t.message.createdAt ?? null,
      };
    })
    .filter(Boolean)
    .reverse();
}
