import { checkin } from "@/lib/factory";
import { fail, json } from "@/lib/http";

/** Body: { exerciseId, date? } — the patient ticked an exercise off. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { exerciseId, date } = (await req.json()) as { exerciseId?: string; date?: string };
    if (!exerciseId) return json({ error: "exerciseId is required" }, 400);
    await checkin(id, exerciseId, date ?? new Date().toISOString().slice(0, 10));
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
