import { boardMode } from "@/lib/board";
import { hasGateway, IMAGE_MODEL, plannerEngine, TEXT_MODEL } from "@/lib/llm";
import { json } from "@/lib/http";
import { lastPlannerError } from "@/lib/agents";

export const dynamic = "force-dynamic";

/** What's connected, so the frontend can show "Factory Droid ✓ / AI Gateway ✓ / Board: team". No secrets. */
export async function GET() {
  return json({
    board: boardMode(),
    planner: plannerEngine(),
    gateway: hasGateway(),
    factory: Boolean(process.env.FACTORY_API_KEY),
    textModel: TEXT_MODEL,
    imageModel: IMAGE_MODEL,
    lastPlannerError,
  });
}
