import { kitTasks } from "@/lib/factory";
import { doseLine } from "@/lib/agents";
import { readKit } from "@/lib/store";
import { LANGS } from "@/lib/types";
import { fail, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const kit = await readKit(id);
    if (!kit) return json({ error: "not_found" }, 404);
    const tasks = await kitTasks(id);
    const exercises = (kit.plan?.exercises ?? []).map((e, i) => {
      const art = kit.art.find((a) => a.exerciseId === e.id) ?? kit.art[i] ?? null;
      return {
        ...e,
        dose: doseLine(e),
        artUrl: art?.attachmentId ? `/api/art/${art.attachmentId}` : null,
        artKind: art?.kind ?? null,
        doneDates: kit.checkins.filter((c) => c.exerciseId === e.id).map((c) => c.date),
      };
    });
    return json({
      id: kit.id,
      status: kit.status,
      languageName: LANGS[kit.prescription.patient.language],
      prescription: kit.prescription,
      greeting: kit.plan?.greeting ?? null,
      greetingLocal: kit.plan?.greetingLocal ?? null,
      exercises,
      design: kit.design,
      check: kit.check,
      approval: kit.approval,
      kitUrl: `/kit/${kit.id}`,
      icsUrl: `/api/kits/${kit.id}/ics`,
      timeline: kit.timeline,
      tasks,
      createdAt: kit.createdAt,
      updatedAt: kit.updatedAt,
    });
  } catch (e) {
    return fail(e);
  }
}
