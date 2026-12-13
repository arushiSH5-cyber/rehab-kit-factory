import { parseLoose } from "@/lib/library";
import { gatewayObject, hasGateway } from "@/lib/llm";
import { Prescription } from "@/lib/types";
import { fail, json } from "@/lib/http";

/** Messy therapist note → structured prescription, for the therapist to confirm before the factory runs. */
export async function POST(req: Request) {
  try {
    const { text } = (await req.json()) as { text?: string };
    if (!text?.trim()) return json({ error: "text is required" }, 400);
    if (hasGateway()) {
      try {
        const rx = await gatewayObject(
          Prescription,
          "You turn a physical, occupational or speech therapist's shorthand note into structured data. Copy every number exactly. Use null for anything not stated. Never invent an exercise. language is an ISO code from: en, es, zh, vi, hi, tl (default en). Therapist name: 'Your therapist' unless given. weeks: 4 unless given.",
          text,
        );
        return json({ prescription: rx, parser: "ai" });
      } catch (e) {
        console.error("[parse] AI parse failed, using the rule parser:", (e as Error).message);
      }
    }
    return json({ prescription: Prescription.parse(parseLoose(text)), parser: "rules" });
  } catch (e) {
    return fail(e);
  }
}
