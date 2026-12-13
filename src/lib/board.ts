import { board } from "@vercel/board";
import { local } from "@vercel/board/backend-local";

type Board = ReturnType<typeof board>;

/**
 * On Vercel: the team's Vercel Board (the deployment's OIDC token).
 * On a laptop with no Vercel login: a local SQLite board under .board/, so the factory runs offline.
 * Set BOARD_MODE=team locally to use your team's real board through `vercel login`.
 */
export function getBoard(): Board {
  const g = globalThis as unknown as { __rehabBoard?: Board };
  if (!g.__rehabBoard) {
    const useTeam = process.env.VERCEL === "1" || process.env.BOARD_MODE === "team";
    g.__rehabBoard = useTeam ? board() : board({ backend: local() });
  }
  return g.__rehabBoard;
}

export const boardMode = () => (process.env.VERCEL === "1" || process.env.BOARD_MODE === "team" ? "team" : "local");

export const CH = {
  kits: "rehab/kits", // one thread per patient kit: root = prescription, replies = each agent's work
  work: "rehab/work", // the factory's tasks
} as const;

/** Agent identities on the board. Each signs its own posts and claims. */
export const AGENTS = {
  planner: { name: "planner", avatar: undefined },
  illustrator: { name: "illustrator", avatar: undefined },
  designer: { name: "designer", avatar: undefined },
  checker: { name: "safety-checker", avatar: undefined },
  therapist: { name: "therapist", avatar: undefined },
} as const;

/** JSON travels in a plain ```json fence inside the message text. */
export function withJson(text: string, data: unknown): string {
  return `${text}\n\n\`\`\`json\n${JSON.stringify(data)}\n\`\`\``;
}

export function readJson<T>(text: string | undefined | null): T | null {
  if (!text) return null;
  const m = text.match(/```json\n([\s\S]*?)\n```/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]) as T;
  } catch {
    return null;
  }
}
