"use client";
import type { Kit } from "@/lib/client";

export default function CheckPanel({ kit }: { kit: Kit }) {
  const c = kit.check;
  const passed = c?.rows.filter((r: { pass: boolean }) => r.pass).length ?? 0;
  // Was a mistake caught on the way to this result? Look back to the last time the plan changed.
  const tl: { who: string; text: string; more?: string[] }[] = kit.timeline ?? [];
  const lastPlan = tl.map((t) => t.who === "planner" && !/fixed/i.test(t.text)).lastIndexOf(true);
  const caught = tl.slice(lastPlan + 1).filter((t) => /Safety check FAILED/.test(t.text)).pop();
  const caughtLines = (caught?.more ?? []).filter((l) => l.startsWith("❌")).map((l) => l.replace(/^❌\s*/, ""));
  return (
    <div className="clay" style={{ padding: 20, outline: c ? `3px solid ${c.pass ? "#bfe8d3" : "#f6c4c2"}` : undefined }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="eyebrow">Safety checker · code, not AI</div>
          <h3 style={{ margin: "4px 0 0" }}>{!c ? "Not checked yet" : c.pass ? "Every number matches" : "Mistake caught"}</h3>
        </div>
        {c && (
          <div className="pop-in" key={c.checkedAt} style={{ width: 64, height: 64, borderRadius: 22, display: "grid", placeItems: "center", fontSize: 30, background: c.pass ? "var(--mint)" : "#f9c9c6", boxShadow: "var(--clay-sm)" }}>
            {c.pass ? "🛡️" : "🚨"}
          </div>
        )}
      </div>
      {caught && c?.pass && (
        <div className="pop-in" style={{ margin: "12px 0 4px", padding: "12px 14px", borderRadius: 18, background: "#fdeceb", border: "2px dashed #f2a8a5" }}>
          <b>🚨 Mistake caught, then fixed</b>
          <div style={{ fontSize: 13, marginTop: 4 }}>The checker rejected a plan that didn&apos;t match the prescription:</div>
          <ul style={{ margin: "6px 0 4px", paddingLeft: 18, fontSize: 13 }}>{caughtLines.map((l) => <li key={l}>{l}</li>)}</ul>
          <div style={{ fontSize: 13 }}>It sent the reasons back to the planner. The fixed plan passed every check. The wrong version never reached the patient.</div>
        </div>
      )}
      {c && <div className="muted" style={{ fontSize: 13, margin: "6px 0 10px" }}>{passed} of {c.rows.length} checks passed against {kit.prescription.therapist.name}&apos;s prescription</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {c?.rows.map((r: { id: string; pass: boolean; exercise: string; name: string; detail: string }) => (
          <div key={r.id} style={{ display: "flex", gap: 10, padding: "8px 10px", borderRadius: 14, background: r.pass ? "#f3fbf7" : "#fdeceb", fontSize: 13 }}>
            <span style={{ fontWeight: 900, color: r.pass ? "var(--green)" : "var(--red)" }}>{r.pass ? "✓" : "✗"}</span>
            <div><b>{r.exercise !== "—" ? `${r.exercise} · ` : ""}{r.name}</b><div className="muted">{r.detail}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
