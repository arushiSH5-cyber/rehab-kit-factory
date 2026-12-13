import { NextResponse } from "next/server";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

export function fail(e: unknown) {
  const msg = (e as Error)?.message ?? String(e);
  const known: Record<string, number> = { not_found: 404, no_such_exercise: 400, not_checked: 409, not_awaiting_approval: 409 };
  console.error("[api]", msg);
  return json({ error: msg }, known[msg] ?? 500);
}
