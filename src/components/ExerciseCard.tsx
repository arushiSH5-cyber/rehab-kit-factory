"use client";
import type { Kit } from "@/lib/client";
import Icon from "./Icon";

type Props = { ex: Kit; local?: boolean; big?: boolean; onBump?: (delta: number) => void; busy?: boolean; done?: boolean; onDone?: () => void; onSpeak?: () => void; i?: number };
const TINTS = ["#e8f0ff", "#e4f6f6", "#efecff", "#eaf3fb", "#e9f7f2", "#f0f2f7"];

export default function ExerciseCard({ ex, local, big, onBump, busy, done, onDone, onSpeak, i = 0 }: Props) {
  const L = local && ex.local ? ex.local : ex;
  const bumpField = ex.reps != null ? "reps" : ex.holdSeconds != null ? "hold" : ex.minutes != null ? "minutes" : "sets";
  return (
    <div className="clay fade-in" style={{ padding: big ? 18 : 14, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-start",  }}>
      <div style={{ flex: `0 0 ${big ? 120 : 96}px`, height: big ? 120 : 96, borderRadius: 18, overflow: "hidden", background: TINTS[i % TINTS.length], boxShadow: "var(--clay-sm)" }}>
        {ex.artUrl && <img src={ex.artUrl} alt={`Picture of ${ex.plainName}`} width={big ? 120 : 96} height={big ? 120 : 96} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
      <div style={{ flex: "1 1 240px", minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
          <h3 style={{ margin: 0, fontSize: big ? 22 : 18 }}>{L.plainName}</h3>
          {onSpeak && <button className="btn sm" onClick={onSpeak} aria-label="Read aloud"><Icon name="speaker" size={16} /></button>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0 8px", flexWrap: "wrap" }}>
          <span className="serif" style={{ fontSize: big ? 34 : 28, color: "var(--ink)" }}>{ex.dose.split(" · ")[0]}</span>
          <span className="chip" style={{ fontSize: 12 }}>{ex.frequency}</span>
          {ex.side && <span className="chip" style={{ fontSize: 12 }}>{ex.side} side</span>}
          {onBump && (
            <span style={{ display: "inline-flex", gap: 4, marginLeft: 4 }} title={`Change ${bumpField}`}>
              <button className="btn sm" disabled={busy} onClick={() => onBump(-1)}>−</button>
              <button className="btn sm" disabled={busy} onClick={() => onBump(1)}>+</button>
            </span>
          )}
        </div>
        {ex.words && <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>{ex.words.map((w: string) => <span key={w} className="chip mono">{w}</span>)}</div>}
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: big ? 18 : 15, lineHeight: 1.55, color: "var(--ink-2)" }}>
          {L.steps.map((s: string) => <li key={s}>{s}</li>)}
        </ol>
        <div style={{ marginTop: 10, fontSize: big ? 15 : 13, color: "var(--amber)", fontWeight: 500, display: "flex", gap: 6, alignItems: "center" }}><Icon name="check" size={15} /> {L.safety}</div>
        {onDone && (
          <button className={`btn ${done ? "" : "ink"}`} style={{ marginTop: 14, color: done ? "var(--green)" : undefined }} onClick={onDone} disabled={done}>
            {done ? "✓ Done today" : "Mark done today"}
          </button>
        )}
      </div>
    </div>
  );
}
