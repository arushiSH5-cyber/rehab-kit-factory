"use client";
import AgentTile from "./AgentTile";
import { AGENTS, type Kit } from "@/lib/client";

const STATUS_STEP: Record<string, string> = { planning: "plan", illustrating: "illustrate", designing: "design", checking: "check", needs_fix: "check", awaiting_approval: "approve" };

export function robotState(kit: Kit | null, step: string): string {
  if (!kit) return "idle";
  const t = kit.tasks?.filter((x: { step: string }) => x.step === step).pop();
  if (step === "approve" && kit.status === "published") return "done";
  if (t?.state === "failed") return "failed";
  if (t?.state === "blocked") return "waiting";
  if (t?.state === "claimed" || (STATUS_STEP[kit.status] === step && t?.state !== "completed")) return step === "approve" ? "waiting" : "working";
  if (t?.state === "completed") return "done";
  return "idle";
}

export default function FactoryLine({ kit }: { kit: Kit | null }) {
  const running = kit && !["awaiting_approval", "published", "needs_fix"].includes(kit.status);
  return (
    <div className="clay" style={{ padding: "30px 30px 26px" }}>
      <div className="g-line" style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 18, alignItems: "start" }}>
        {AGENTS.map((a, i) => {
          const st = robotState(kit, a.step);
          const t = kit?.tasks?.filter((x: { step: string }) => x.step === a.step).pop();
          return <AgentTile key={a.step} index={i} icon={a.icon} name={a.name} job={a.job} state={st} note={st === "done" || st === "failed" ? String(t?.result ?? t?.reason ?? "").slice(0, 70) : null} />;
        })}
      </div>
      <div style={{ marginTop: 26 }}>
        <div className={`belt ${running ? "" : "paused"}`} />
        <div className="mono muted" style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginTop: 8 }}>
          <span>rehab/work · Vercel Board tasks linked with needs</span>
          <span>{kit ? `kit #${kit.id}` : "waiting for a prescription"}</span>
        </div>
      </div>
    </div>
  );
}
