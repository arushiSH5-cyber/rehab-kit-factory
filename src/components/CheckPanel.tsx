"use client";
import type { Kit } from "@/lib/client";
import Icon from "./Icon";

export default function CheckPanel({ kit }: { kit: Kit }) {
  const c = kit.check;
  const passed = c?.rows.filter((r: { pass: boolean }) => r.pass).length ?? 0;
  // Was a mistake caught on the way to this result? Look back to the last time the plan changed.
  const tl: { who: string; text: string; more?: string[] }[] = kit.timeline ?? [];
  const lastPlan = tl.map((t) => t.who === "planner" && !/fixed/i.test(t.text)).lastIndexOf(true);
  const caught = tl.slice(lastPlan + 1).filter((t) => /Safety check FAILED/.test(t.text)).pop();
  const caughtLines = (caught?.more ?? []).filter((l) => /^[✗❌]/.test(l)).map((l) => l.replace(/^[✗❌]\s*/, ""));
  return (
    <div className="clay" style={{ padding: 20, boxShadow: c ? `0 0 0 1.5px ${c.pass ? "rgba(22,163,122,.35)" : "rgba(229,72,77,.45)"}, var(--clay)` : undefined }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="eyebrow">Safety checker · code, not AI</div>
          <div className="serif" style={{ fontSize: 30, margin: "6px 0 0" }}>{!c ? "Not checked yet" : c.pass ? <>Every number <em>matches.</em></> : <>Mistake <em>caught.</em></>}</div>
        </div>
        {c && (
          <div className="pop-in" key={c.checkedAt} style={{ width: 56, height: 56, borderRadius: 18, display: "grid", placeItems: "center", color: "#fff", background: c.pass ? "linear-gradient(145deg,#1fbf8f,#16a37a)" : "linear-gradient(145deg,#f06a6e,#e5484d)", boxShadow: "0 12px 24px -12px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.4)" }}>
            <Icon name={c.pass ? "check" : "bolt"} size={28} />
          </div>
        )}
      </div>
      {caught && c?.pass && (
        <div className="pop-in" style={{ margin: "12px 0 4px", padding: "12px 14px", borderRadius: 18, background: "rgba(229,72,77,.06)", border: "1px solid rgba(229,72,77,.3)" }}>
          <b style={{ fontWeight: 600, color: "var(--red)" }}>Mistake caught, then fixed</b>
          <div style={{ fontSize: 13, marginTop: 4 }}>The checker rejected a plan that didn&apos;t match the prescription:</div>
          <ul style={{ margin: "6px 0 4px", paddingLeft: 18, fontSize: 13 }}>{caughtLines.map((l) => <li key={l}>{l}</li>)}</ul>
          <div style={{ fontSize: 13 }}>It sent the reasons back to the planner. The fixed plan passed every check. The wrong version never reached the patient.</div>
        </div>
      )}
      {c && <div className="muted" style={{ fontSize: 13, margin: "6px 0 10px" }}>{passed} of {c.rows.length} checks passed against {kit.prescription.therapist.name}&apos;s prescription</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {c?.rows.map((r: { id: string; pass: boolean; exercise: string; name: string; detail: string }) => (
          <div key={r.id} style={{ display: "flex", gap: 10, padding: "8px 10px", borderRadius: 14, background: r.pass ? "rgba(255,255,255,.55)" : "rgba(229,72,77,.07)", fontSize: 13 }}>
            <span style={{ fontWeight: 900, color: r.pass ? "var(--green)" : "var(--red)" }}>{r.pass ? "✓" : "✗"}</span>
            <div><span style={{ fontWeight: 500 }}>{r.exercise !== "—" ? `${r.exercise} · ` : ""}{r.name}</span><div className="muted">{r.detail}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
