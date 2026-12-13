import { after } from "next/server";
import { runKit, simulateMistake } from "@/lib/factory";
import { fail, json } from "@/lib/http";

export const maxDuration = 300;

/** DEMO ONLY: inject a wrong number so the safety checker can be seen catching it. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await simulateMistake(id);
    after(() => runKit(id).catch((e) => console.error("[factory]", e)));
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
