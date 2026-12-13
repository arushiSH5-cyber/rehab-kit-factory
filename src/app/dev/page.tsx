"use client";
// Bare backend test page. Not the real UI: the frontend replaces this.
import { useCallback, useEffect, useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
const post = (u: string, b?: unknown) => fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b ?? {}) }).then((r) => r.json());
const AG: Record<string, string> = { planner: "🧠", illustrator: "🎨", designer: "📐", "safety-checker": "🛡️", therapist: "🧑‍⚕️" };
const STEPS = ["plan", "illustrate", "design", "check", "approve"];

export default function Dev() {
  const [presets, setPresets] = useState<any[]>([]);
  const [health, setHealth] = useState<any>(null);
  const [id, setId] = useState<string | null>(null);
  const [kit, setKit] = useState<any>(null);
  const [local, setLocal] = useState(false);

  useEffect(() => {
    fetch("/api/presets").then((r) => r.json()).then(setPresets);
    fetch("/api/health").then((r) => r.json()).then(setHealth);
  }, []);
  const load = useCallback(async () => id && setKit(await fetch(`/api/kits/${id}`).then((r) => r.json())), [id]);
  useEffect(() => {
    load();
    const t = setInterval(load, 1200);
    return () => clearInterval(t);
  }, [load]);

  const latest = (step: string) => kit?.tasks?.filter((t: any) => t.step === step).pop();
  const S: Record<string, string> = { completed: "#22c55e", claimed: "#f59e0b", ready: "#60a5fa", blocked: "#a855f7", failed: "#ef4444", waiting: "#cbd5e1", canceled: "#94a3b8" };

  return (
    <main style={{ fontFamily: "system-ui", maxWidth: 1100, margin: "0 auto", padding: 24, color: "#1e293b" }}>
      <h1 style={{ margin: 0 }}>🏭 Rehab Kit Factory · backend test page</h1>
      <p style={{ color: "#64748b", marginTop: 4 }}>
        Board: <b>{health?.board}</b> · Planner: <b>{health?.planner}</b> · AI Gateway: <b>{String(health?.gateway)}</b> · Factory key: <b>{String(health?.factory)}</b>
      </p>

      <h3>1 · Pick a use case</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
        {presets.map((p) => (
          <button key={p.id} onClick={async () => { setKit(null); setId((await post("/api/kits", { preset: p.id })).id); }}
            style={{ padding: 14, borderRadius: 16, border: "1px solid #e2e8f0", background: "#fff", textAlign: "left", cursor: "pointer" }}>
            <div style={{ fontSize: 28 }}>{p.emoji}</div><b>{p.title}</b><div style={{ fontSize: 12, color: "#64748b" }}>{p.messy}</div>
          </button>
        ))}
      </div>

      {kit && !kit.error && (
        <>
          <h3>2 · The factory on Vercel Board <span style={{ fontWeight: 400, color: "#64748b" }}>· kit #{kit.id} · status <b>{kit.status}</b></span></h3>
          <div style={{ display: "flex", gap: 8 }}>
            {STEPS.map((s) => { const t = latest(s); return (
              <div key={s} style={{ flex: 1, padding: 12, borderRadius: 14, background: "#f8fafc", borderTop: `5px solid ${S[t?.state] ?? "#e2e8f0"}` }}>
                <b>{s}</b><div style={{ fontSize: 12 }}>{t?.state ?? "—"}</div><div style={{ fontSize: 11, color: "#64748b" }}>{t?.result ?? t?.reason ?? ""}</div>
              </div>); })}
          </div>

          <div style={{ display: "flex", gap: 8, margin: "14px 0" }}>
            <button onClick={() => post(`/api/kits/${id}/approve`, { by: kit.prescription.therapist.name })} disabled={kit.status !== "awaiting_approval"}>✅ Therapist approves</button>
            <button onClick={() => post(`/api/kits/${id}/edit`, { exercise: 0, field: kit.exercises[0]?.reps != null ? "reps" : "sets", value: (kit.exercises[0]?.reps ?? kit.exercises[0]?.sets) + 2 })}>✏️ Change a number (+2)</button>
            <button onClick={() => post(`/api/kits/${id}/simulate-mistake`)}>💥 Simulate a mistake</button>
            <button onClick={() => setLocal(!local)}>🌐 {local ? "English" : kit.languageName}</button>
            <a href={kit.icsUrl}>📅 Calendar file</a>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 20 }}>
            <div>
              <h3>3 · Patient kit</h3>
              <p><i>{local && kit.greetingLocal ? kit.greetingLocal : kit.greeting}</i></p>
              {kit.exercises.map((e: any) => (
                <div key={e.id} style={{ display: "flex", gap: 14, padding: 12, border: "1px solid #e2e8f0", borderRadius: 16, marginBottom: 10 }}>
                  {e.artUrl && <img src={e.artUrl} width={110} height={110} style={{ borderRadius: 20 }} alt="" />}
                  <div>
                    <b>{local && e.local ? e.local.plainName : e.plainName}</b>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#0f766e" }}>{e.dose}</div>
                    {e.words && <div>Words: {e.words.join(", ")}</div>}
                    <ol style={{ margin: "6px 0", paddingLeft: 18 }}>{(local && e.local ? e.local.steps : e.steps).map((s: string) => <li key={s}>{s}</li>)}</ol>
                    <div style={{ fontSize: 13, color: "#b45309" }}>⚠️ {local && e.local ? e.local.safety : e.safety}</div>
                  </div>
                </div>
              ))}
            </div>
            <div>
              <h3>4 · Safety check {kit.check ? (kit.check.pass ? "✅ PASS" : "❌ FAIL") : ""}</h3>
              {kit.check?.rows.map((r: any) => (
                <div key={r.id} style={{ fontSize: 13, padding: "4px 0", borderBottom: "1px solid #f1f5f9" }}>{r.pass ? "✅" : "❌"} <b>{r.exercise}</b> · {r.name}<div style={{ color: "#64748b" }}>{r.detail}</div></div>
              ))}
              <h3>5 · Board timeline</h3>
              {kit.timeline.map((t: any, i: number) => (
                <div key={i} style={{ fontSize: 13, padding: "3px 0" }}>{AG[t.who] ?? "📝"} <b>{t.who}</b> · {t.text}</div>
              ))}
            </div>
          </div>
        </>
      )}
    </main>
  );
}
