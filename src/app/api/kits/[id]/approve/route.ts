import { approveKit } from "@/lib/factory";
import { fail, json } from "@/lib/http";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { by } = (await req.json().catch(() => ({}))) as { by?: string };
    await approveKit(id, by?.trim() || "the therapist");
    return json({ ok: true, status: "published" });
  } catch (e) {
    return fail(e);
  }
}
