import { proposeProgression } from "@/lib/factory";
import { listKits } from "@/lib/store";
import { fail, json } from "@/lib/http";

export const maxDuration = 300;

/** Vercel Cron, Mondays: propose next week's dose for every published kit. The therapist decides. */
export async function GET(req: Request) {
  if (process.env.CRON_SECRET && req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return json({ error: "unauthorized" }, 401);
  }
  try {
    const kits = await listKits();
    const proposals = [];
    for (const k of kits) if (k?.status === "published") proposals.push(await proposeProgression(k.id));
    return json({ proposals: proposals.filter(Boolean) });
  } catch (e) {
    return fail(e);
  }
}
