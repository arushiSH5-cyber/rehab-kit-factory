"use client";
// A frosted glass tile for one agent. state: idle | working | done | failed | waiting
import Icon from "./Icon";

const TONE: Record<string, { ring: string; fg: string; label: string }> = {
  idle: { ring: "rgba(11,18,32,.08)", fg: "#9aa3b2", label: "Idle" },
  working: { ring: "rgba(20,184,200,.55)", fg: "#0e9fae", label: "Working" },
  done: { ring: "rgba(22,163,122,.35)", fg: "#16a37a", label: "Done" },
  failed: { ring: "rgba(229,72,77,.45)", fg: "#e5484d", label: "Rejected" },
  waiting: { ring: "rgba(139,124,246,.55)", fg: "#7c6cf0", label: "Your turn" },
};

export default function AgentTile({ icon, name, job, state = "idle", note, index }: { icon: string; name: string; job: string; state?: string; note?: string | null; index: number }) {
  const t = TONE[state] ?? TONE.idle;
  const live = state === "working" || state === "waiting";
  return (
    <div style={{ textAlign: "left" }}>
      <div style={{ position: "relative", width: 76, height: 76 }}>
        {live && <div style={{ position: "absolute", inset: -6, borderRadius: 26, border: `1.5px solid ${t.ring}`, animation: "ring 1.4s ease-out infinite" }} />}
        <div
          style={{
            position: "absolute", inset: 0, borderRadius: 22, display: "grid", placeItems: "center", color: t.fg,
            background: state === "idle" ? "rgba(255,255,255,.55)" : "linear-gradient(145deg, rgba(255,255,255,.95), rgba(255,255,255,.55))",
            boxShadow: `0 0 0 1.5px ${t.ring}, 0 14px 30px -16px rgba(30,60,110,.45), inset 0 1px 0 #fff`,
            backdropFilter: "blur(14px)", transition: "all .35s ease",
            animation: state === "failed" ? "shake .4s ease 2" : undefined,
          }}
        >
          <Icon name={icon} size={30} width={1.5} />
        </div>
        {state === "done" && <Badge bg="#16a37a">✓</Badge>}
        {state === "failed" && <Badge bg="#e5484d">!</Badge>}
      </div>
      <div className="eyebrow" style={{ marginTop: 14 }}>0{index + 1}</div>
      <div style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-.02em", marginTop: 2 }}>{name}</div>
      <div className="muted" style={{ fontSize: 13 }}>{job}</div>
      <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: t.fg, fontWeight: 500 }}>
        <span className="dot" style={{ background: t.fg, opacity: state === "idle" ? 0.4 : 1, animation: live ? "glow 1.2s infinite" : undefined }} />
        {t.label}
      </div>
      {note && <div className="muted mono" style={{ fontSize: 11, marginTop: 4, lineHeight: 1.4 }}>{note}</div>}
    </div>
  );
}

function Badge({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <div className="pop-in" style={{ position: "absolute", right: -7, top: -7, width: 22, height: 22, borderRadius: "50%", background: bg, color: "#fff", fontSize: 12, fontWeight: 700, display: "grid", placeItems: "center", boxShadow: "0 4px 10px -4px rgba(0,0,0,.4), 0 0 0 2px #fff" }}>
      {children}
    </div>
  );
}
