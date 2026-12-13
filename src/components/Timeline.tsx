"use client";
import { AGENTS, type Kit } from "@/lib/client";

export default function Timeline({ kit }: { kit: Kit }) {
  const items = [...(kit.timeline ?? [])].reverse();
  return (
    <div className="clay" style={{ padding: 20 }}>
      <div className="eyebrow">Live on Vercel Board</div>
      <h3 style={{ margin: "4px 0 12px" }}>Who did what</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 420, overflow: "auto", paddingRight: 4 }}>
        {items.map((t: { who: string; text: string; at: string }, i: number) => {
          const a = AGENTS.find((x) => x.who === t.who);
          const bad = /FAILED|mistake/i.test(t.text);
          const good = /PASSED|Approved/i.test(t.text);
          return (
            <div key={`${t.at}-${i}`} className="fade-in" style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", borderRadius: 18, background: bad ? "#fde9e8" : good ? "#e7f7ef" : "#fff8f5" }}>
              <div style={{ width: 34, height: 34, flex: "0 0 34px", borderRadius: 12, display: "grid", placeItems: "center", background: a?.color ?? "var(--butter)", boxShadow: "var(--clay-sm)" }}>{a?.badge ?? "📝"}</div>
              <div style={{ fontSize: 14 }}>
                <b>{a?.name ?? t.who}</b>
                <div className="muted" style={{ whiteSpace: "pre-line" }}>{t.text.replace(/\*\*/g, "")}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
