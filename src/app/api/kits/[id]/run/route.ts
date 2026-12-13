import { runKit } from "@/lib/factory";
import { fail, json } from "@/lib/http";

export const maxDuration = 300;

/** Runs whatever is ready for this kit, and waits for it. Useful when a background run was cut off. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return json({ ran: await runKit(id) });
  } catch (e) {
    return fail(e);
  }
}
