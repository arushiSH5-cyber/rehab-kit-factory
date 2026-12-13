// Frontend helpers: API calls and shared types. Browser-safe (no server imports).
/* eslint-disable @typescript-eslint/no-explicit-any */
export type Kit = any;
export type Preset = { id: string; title: string; emoji: string; who: string; therapy: string; messy: string; prescription: any };

export async function api<T = any>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`);
  return data as T;
}

export const AGENTS = [
  { step: "plan", who: "planner", name: "Planner", job: "Writes the plan", color: "var(--sage)", dark: "var(--sage-d)", badge: "🧠", icon: "plan" },
  { step: "illustrate", who: "illustrator", name: "Illustrator", job: "Draws each move", color: "var(--pink)", dark: "var(--pink-d)", badge: "🎨", icon: "illustrate" },
  { step: "design", who: "designer", name: "Designer", job: "Builds the kit", color: "var(--sky)", dark: "var(--sky-d)", badge: "📐", icon: "design" },
  { step: "check", who: "safety-checker", name: "Safety Checker", job: "Checks every number", color: "var(--lilac)", dark: "var(--lilac-d)", badge: "🛡️", icon: "check" },
  { step: "approve", who: "therapist", name: "Therapist", job: "Approves it", color: "var(--peach)", dark: "var(--peach-d)", badge: "🩺", icon: "approve" },
] as const;

export const STATUS_LABEL: Record<string, string> = {
  queued: "In the queue",
  planning: "Planning",
  illustrating: "Illustrating",
  designing: "Designing",
  checking: "Safety check",
  awaiting_approval: "Waiting for therapist",
  published: "Published",
  needs_fix: "Needs a fix",
};

export const STATUS_COLOR: Record<string, string> = {
  published: "var(--green)",
  awaiting_approval: "var(--violet)",
  needs_fix: "var(--red)",
};

export const SPEECH_LANG: Record<string, string> = { en: "en-US", es: "es-ES", zh: "zh-CN", vi: "vi-VN", hi: "hi-IN", tl: "fil-PH" };
export const isBusy = (s?: string) => !!s && !["awaiting_approval", "published", "needs_fix"].includes(s);
