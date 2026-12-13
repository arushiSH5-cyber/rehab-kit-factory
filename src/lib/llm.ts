import { gateway, generateImage, generateText, Output } from "ai";
import { z } from "zod";

/**
 * Which engine writes the plan:
 *  - "droid":   Factory Droid SDK (needs FACTORY_API_KEY with SDK access)
 *  - "gateway": Vercel AI Gateway via the AI SDK (AI_GATEWAY_API_KEY locally, OIDC on Vercel)
 *  - "library": no model at all; the built-in exercise library (offline, for development)
 */
export type Engine = "droid" | "gateway" | "library";

export function plannerEngine(): Engine {
  const forced = process.env.PLANNER_ENGINE as Engine | undefined;
  if (forced) return forced;
  if (process.env.FACTORY_API_KEY) return "droid";
  if (hasGateway()) return "gateway";
  return "library";
}

export function hasGateway(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || process.env.VERCEL === "1");
}

export const TEXT_MODEL = process.env.TEXT_MODEL || "anthropic/claude-sonnet-4.5";
export const IMAGE_MODEL = process.env.IMAGE_MODEL || "bfl/flux-2-klein-9b";

/** Structured output through AI Gateway. */
export async function gatewayObject<T extends z.ZodTypeAny>(schema: T, system: string, prompt: string): Promise<z.infer<T>> {
  const { output } = await generateText({
    model: TEXT_MODEL,
    system,
    prompt,
    output: Output.object({ schema }),
  });
  return output as z.infer<T>;
}

/** Structured output from a Factory Droid. The Droid runs without tools: it only writes. */
export async function droidObject<T extends z.ZodTypeAny>(schema: T, prompt: string): Promise<z.infer<T>> {
  // On Vercel only /tmp is writable: the SDK downloads droid into $FACTORY_HOME_OVERRIDE/.factory, so point it there.
  if (process.env.VERCEL && !process.env.FACTORY_HOME_OVERRIDE) process.env.FACTORY_HOME_OVERRIDE = "/tmp";
  if (process.env.VERCEL && process.env.HOME !== "/tmp") process.env.HOME = "/tmp";
  const { run, OutputFormatType } = await import("@factory/droid-sdk/node");
  let cwd: string | undefined;
  if (process.env.VERCEL) {
    // The app folder on Vercel is read-only and tiny; droid needs a writable working directory.
    cwd = "/tmp/droid-work";
    (await import("node:fs")).mkdirSync(cwd, { recursive: true });
  }
  const result = await run(prompt, {
    ...(cwd ? { cwd } : {}),
    outputFormat: { type: OutputFormatType.JsonSchema, schema: droidSchema(schema) },
  } as Parameters<typeof run>[1]);
  if (!result.success || !result.structuredOutput) {
    throw new Error(result.structuredOutputError?.message ?? result.error?.message ?? `Droid run failed (${result.subtype})`);
  }
  return schema.parse(result.structuredOutput);
}

/** One illustration, as PNG bytes. Throws when no image model is reachable. */
export async function illustrate(prompt: string): Promise<{ bytes: Uint8Array; model: string; type: string; ext: string }> {
  const { image } = await generateImage({
    model: gateway.imageModel(IMAGE_MODEL),
    prompt,
    aspectRatio: "1:1",
  });
  const bytes = image.uint8Array;
  // Models differ (PNG, JPEG, WebP): name the file by its real bytes, or the Board rejects the upload.
  const sniff =
    bytes[0] === 0x89 && bytes[1] === 0x50 ? { type: "image/png", ext: "png" }
    : bytes[0] === 0xff && bytes[1] === 0xd8 ? { type: "image/jpeg", ext: "jpg" }
    : bytes[8] === 0x57 && bytes[9] === 0x45 ? { type: "image/webp", ext: "webp" }
    : null;
  return { bytes, model: IMAGE_MODEL, ...(sniff ?? { type: image.mediaType, ext: image.mediaType.split("/")[1] ?? "png" }) };
}

/** Zod's JSON Schema, cleaned for the Droid: no `$schema` line, no ±2^53 integer bounds. */
function droidSchema(schema: z.ZodType): Record<string, unknown> {
  const clean = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(clean);
    if (!v || typeof v !== "object") return v;
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) {
      if (k === "$schema") continue;
      if ((k === "minimum" || k === "maximum") && Math.abs(val as number) >= Number.MAX_SAFE_INTEGER) continue;
      out[k] = clean(val);
    }
    return out;
  };
  return clean(z.toJSONSchema(schema)) as Record<string, unknown>;
}
