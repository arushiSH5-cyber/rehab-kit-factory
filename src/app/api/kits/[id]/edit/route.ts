import { after } from "next/server";
import { editKit, runKit } from "@/lib/factory";
import { fail, json } from "@/lib/http";

export const maxDuration = 300;
const FIELDS = ["sets", "reps", "holdSeconds", "minutes", "frequency"] as const;

/** Body: { exercise: 0, field: "reps", value: 12 } */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { exercise, field, value } = (await req.json()) as { exercise: number; field: (typeof FIELDS)[number]; value: number | string };
    if (!FIELDS.includes(field)) return json({ error: `field must be one of ${FIELDS.join(", ")}` }, 400);
    if (field !== "frequency" && !(Number.isInteger(value) && (value as number) > 0)) return json({ error: "value must be a positive whole number" }, 400);
    await editKit(id, Number(exercise), field, value);
    after(() => runKit(id).catch((e) => console.error("[factory]", e)));
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
