"use client";
// How the owner inspects the work: every Board task for this kit, who claimed it, and how it ended.
import { AGENTS, type Kit } from "@/lib/client";
import Icon from "./Icon";

const STATE: Record<string, { c: string; t: string }> = {
  completed: { c: "var(--green)", t: "completed" },
  failed: { c: "var(--red)", t: "failed" },
  blocked: { c: "var(--violet)", t: "awaiting approval" },
  claimed: { c: "var(--accent)", t: "claimed" },
  ready: { c: "var(--accent-2)", t: "ready" },
  waiting: { c: "#9aa3b2", t: "waiting on needs" },
  canceled: { c: "#9aa3b2", t: "replaced" },
};

export default function BoardTrace({ kit }: { kit: Kit }) {
  const tasks = [...(kit.tasks ?? [])].sort((a: Kit, b: Kit) => Number(a.id) - Number(b.id));
  const rounds = [...new Set(tasks.map((t: Kit) => t.round))];
  return (
    <div className="clay" style={{ padding: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 10, flexWrap: "wrap" }}>
        <div>
          <div className="eyebrow">Vercel Board · channel rehab/work · thread rehab/kits #{kit.id}</div>
          <div className="serif" style={{ fontSize: 30, marginTop: 6 }}>Board <em>trace.</em></div>
        </div>
        <span className="mono muted" style={{ fontSize: 12 }}>{tasks.length} tasks · {rounds.length} round{rounds.length === 1 ? "" : "s"}</span>
      </div>
      <div style={{ marginTop: 14, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr className="eyebrow" style={{ textAlign: "left" }}>
              {["task", "round", "step", "claimed by", "state", "result"].map((h) => <th key={h} style={{ padding: "8px 10px", fontWeight: 400 }}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {tasks.map((t: Kit) => {
              const a = AGENTS.find((x) => x.step === t.step);
              const s = STATE[t.state] ?? { c: "#9aa3b2", t: t.state };
              return (
                <tr key={t.id} style={{ borderTop: "1px solid var(--line)" }}>
                  <td className="mono" style={{ padding: "9px 10px" }}>#{t.id}</td>
                  <td className="mono muted" style={{ padding: "9px 10px" }}>{rounds.indexOf(t.round) + 1}</td>
                  <td style={{ padding: "9px 10px" }}><span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><Icon name={a?.icon ?? "plan"} size={15} />{t.step}</span></td>
                  <td style={{ padding: "9px 10px" }}>{["completed", "failed", "claimed"].includes(t.state) || t.step === "approve" ? a?.name : "—"}</td>
                  <td style={{ padding: "9px 10px" }}><span style={{ display: "inline-flex", gap: 6, alignItems: "center", color: s.c, fontWeight: 500 }}><span className="dot" style={{ background: s.c }} />{s.t}</span></td>
                  <td className="muted" style={{ padding: "9px 10px", maxWidth: 320 }}>{t.result ?? t.reason ?? ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
