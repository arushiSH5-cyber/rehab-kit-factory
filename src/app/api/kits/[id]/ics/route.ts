import { icsFor } from "@/lib/agents";
import { readKit } from "@/lib/store";
import { fail } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const kit = await readKit(id);
    if (!kit?.plan) return new Response("Not found", { status: 404 });
    return new Response(icsFor(kit.prescription, kit.plan), {
      headers: {
        "content-type": "text/calendar; charset=utf-8",
        "content-disposition": `attachment; filename="${kit.prescription.patient.firstName}-exercises.ics"`,
      },
    });
  } catch (e) {
    return fail(e);
  }
}
