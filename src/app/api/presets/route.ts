import { PRESETS } from "@/lib/presets";
import { json } from "@/lib/http";

export async function GET() {
  return json(PRESETS);
}
