import { runKit } from "@/lib/factory";
import { listKits } from "@/lib/store";
import { fail, json } from "@/lib/http";

export const maxDuration = 300;

/** Runs every kit that has work ready. */
export async function POST() {
  try {
    const kits = await listKits();
    const out: Record<string, string[]> = {};
    for (const k of kits) if (k && !["published", "awaiting_approval"].includes(k.status)) out[k.id] = await runKit(k.id);
    return json({ ran: out });
  } catch (e) {
    return fail(e);
  }
}
