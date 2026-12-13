import { after } from "next/server";
import { runKit, startKit } from "@/lib/factory";
import { listKits } from "@/lib/store";
import { PRESETS } from "@/lib/presets";
import { Prescription } from "@/lib/types";
import { fail, json } from "@/lib/http";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET() {
  try {
    return json(await listKits());
  } catch (e) {
    return fail(e);
  }
}

/** Body: { prescription } or { preset: "stroke" }. Starts the factory in the background. */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { prescription?: unknown; preset?: string };
    const raw = body.preset ? PRESETS.find((p) => p.id === body.preset)?.prescription : body.prescription;
    if (!raw) return json({ error: "prescription or a valid preset is required" }, 400);
    const parsed = Prescription.safeParse(raw);
    if (!parsed.success) return json({ error: "invalid prescription", issues: parsed.error.issues }, 400);
    const id = await startKit(parsed.data);
    after(() => runKit(id).catch((e) => console.error("[factory]", e)));
    return json({ id }, 201);
  } catch (e) {
    return fail(e);
  }
}
