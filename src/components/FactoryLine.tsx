"use client";
import Robot from "./Robot";
import { AGENTS, type Kit } from "@/lib/client";

const STATUS_STEP: Record<string, string> = { planning: "plan", illustrating: "illustrate", designing: "design", checking: "check", needs_fix: "check", awaiting_approval: "approve" };

export function robotState(kit: Kit | null, step: string): string {
  if (!kit) return "idle";
  const t = kit.tasks?.filter((x: { step: string }) => x.step === step).pop();
  if (step === "approve" && kit.status === "published") return "done";
  if (t?.state === "failed") return "failed";
  if (t?.state === "blocked") return "waiting";
  if (t?.state === "claimed" || STATUS_STEP[kit.status] === step && t?.state !== "completed") return step === "approve" ? "waiting" : "working";
  if (t?.state === "completed") return "done";
  return "idle";
}

export default function FactoryLine({ kit }: { kit: Kit | null }) {
  const running = kit && !["awaiting_approval", "published", "needs_fix"].includes(kit.status);
  return (
    <div className="clay" style={{ padding: "28px 24px 22px", background: "linear-gradient(180deg,#fff 0%,#fff7f3 100%)" }}>
      <div className="g-line" style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 12, alignItems: "end" }}>
        {AGENTS.map((a) => {
          const st = robotState(kit, a.step);
          const t = kit?.tasks?.filter((x: { step: string }) => x.step === a.step).pop();
          return (
            <div key={a.step} style={{ textAlign: "center" }}>
              <Robot color={a.color} dark={a.dark} badge={a.badge} state={st} human={a.step === "approve"} size={0.9} />
              <div className="display" style={{ fontWeight: 700, fontSize: 17, marginTop: 10 }}>{a.name}</div>
              <div className="muted" style={{ fontSize: 13 }}>{a.job}</div>
              <div style={{ marginTop: 8, minHeight: 38 }}>
                <span className="chip" style={{ fontSize: 11, background: st === "done" ? "#e4f7ee" : st === "working" ? "#fff4d6" : st === "failed" ? "#fde4e3" : st === "waiting" ? "#efe8fb" : "#fff" }}>
                  {st === "done" ? "Done" : st === "working" ? "Working…" : st === "failed" ? "Failed" : st === "waiting" ? "Your turn" : "Waiting"}
                </span>
                {t?.result && st === "done" && <div style={{ fontSize: 11, marginTop: 6 }} className="muted">{String(t.result).slice(0, 60)}</div>}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "relative", marginTop: 6 }}>
        <div className={`belt ${running ? "" : "paused"}`} />
        {running && <div style={{ position: "absolute", top: -22, fontSize: 30, animation: "ride 3.2s linear infinite" }}>📄</div>}
      </div>
    </div>
  );
}
