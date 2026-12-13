"use client";
import { AGENTS, type Kit } from "@/lib/client";
import Icon from "./Icon";

export default function Timeline({ kit }: { kit: Kit }) {
  const items = [...(kit.timeline ?? [])].reverse();
  return (
    <div className="clay" style={{ padding: 20 }}>
      <div className="eyebrow">Live on Vercel Board</div>
      <div className="serif" style={{ fontSize: 30, margin: "6px 0 14px" }}>Who did <em>what.</em></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 420, overflow: "auto", paddingRight: 4 }}>
        {items.map((t: { who: string; text: string; at: string }, i: number) => {
          const a = AGENTS.find((x) => x.who === t.who);
          const bad = /FAILED|mistake/i.test(t.text);
          const good = /PASSED|Approved/i.test(t.text);
          return (
            <div key={`${t.at}-${i}`} className="fade-in" style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", borderRadius: 18, background: bad ? "rgba(229,72,77,.07)" : good ? "rgba(22,163,122,.07)" : "rgba(255,255,255,.55)" }}>
              <div style={{ width: 32, height: 32, flex: "0 0 32px", borderRadius: 10, display: "grid", placeItems: "center", color: bad ? "var(--red)" : good ? "var(--green)" : "var(--ink-2)", background: "rgba(255,255,255,.9)", boxShadow: "var(--clay-sm)" }}><Icon name={a?.icon ?? "note"} size={17} /></div>
              <div style={{ fontSize: 14 }}>
                <span style={{ fontWeight: 500 }}>{a?.name ?? t.who}</span>
                <div className="muted" style={{ whiteSpace: "pre-line" }}>{t.text.replace(/\*\*/g, "")}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
