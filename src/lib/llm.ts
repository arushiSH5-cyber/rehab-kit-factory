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
export const IMAGE_MODEL = process.env.IMAGE_MODEL || "google/imagen-4.0-fast-generate-001";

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
  const { run, OutputFormatType } = await import("@factory/droid-sdk/node");
  const result = await run(prompt, {
    outputFormat: { type: OutputFormatType.JsonSchema, schema: z.toJSONSchema(schema) as Record<string, unknown> },
  } as Parameters<typeof run>[1]);
  if (!result.success || !result.structuredOutput) {
    throw new Error(result.structuredOutputError?.message ?? result.error?.message ?? `Droid run failed (${result.subtype})`);
  }
  return schema.parse(result.structuredOutput);
}

/** One illustration, as PNG bytes. Throws when no image model is reachable. */
export async function illustrate(prompt: string): Promise<{ bytes: Uint8Array; model: string }> {
  const { image } = await generateImage({
    model: gateway.imageModel(IMAGE_MODEL),
    prompt,
    aspectRatio: "1:1",
  });
  return { bytes: image.uint8Array, model: IMAGE_MODEL };
}
