"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import Robot from "@/components/Robot";
import FactoryLine from "@/components/FactoryLine";
import Timeline from "@/components/Timeline";
import CheckPanel from "@/components/CheckPanel";
import ExerciseCard from "@/components/ExerciseCard";
import { AGENTS, STATUS_COLOR, STATUS_LABEL, api, isBusy, type Kit, type Preset } from "@/lib/client";

const TILE = ["var(--pink)", "var(--mint)", "var(--butter)", "var(--sky)", "var(--lilac)", "var(--peach)", "var(--sage)", "var(--pink)"];

export default function Home() {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [health, setHealth] = useState<Record<string, unknown> | null>(null);
  const [kits, setKits] = useState<Kit[]>([]);
  const [kitId, setKitId] = useState<string | null>(null);
  const [kit, setKit] = useState<Kit | null>(null);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState<Kit | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [local, setLocal] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const factoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<Preset[]>("/api/presets").then(setPresets).catch(() => {});
    api("/api/health").then(setHealth).catch(() => {});
    api<Kit[]>("/api/kits").then(setKits).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    if (!kitId) return;
    try {
      setKit(await api(`/api/kits/${kitId}`));
    } catch {}
  }, [kitId]);

  const fast = !kit || isBusy(kit?.status);
  useEffect(() => {
    load();
    const t = setInterval(load, fast ? 900 : 3000);
    return () => clearInterval(t);
  }, [load, fast]);

  const shownId = kit?.id as string | undefined;
  useEffect(() => {
    if (!shownId) return setQr(null);
    QRCode.toDataURL(`${location.origin}/kit/${shownId}`, { margin: 1, width: 220, color: { dark: "#2b2140", light: "#ffffff" } }).then(setQr);
  }, [shownId]);

  async function start(body: object) {
    setErr(null);
    setBusy(true);
    try {
      const { id } = await api<{ id: string }>("/api/kits", body);
      setKit(null);
      setKitId(id);
      setDraft(null);
      setTimeout(() => factoryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
      api<Kit[]>("/api/kits").then(setKits).catch(() => {});
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function parse() {
    if (!note.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      const { prescription } = await api("/api/parse", { text: note });
      setDraft(prescription);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function act(path: string, body?: object) {
    if (!kit) return;
    setBusy(true);
    setErr(null);
    try {
      await api(`/api/kits/${kit.id}/${path}`, body ?? {});
      await load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function bump(i: number, delta: number) {
    const ex = kit.exercises[i];
    const field = ex.reps != null ? "reps" : ex.holdSeconds != null ? "holdSeconds" : ex.minutes != null ? "minutes" : "sets";
    const value = Math.max(1, (ex[field] as number) + delta * (field === "holdSeconds" ? 5 : 1));
    act("edit", { exercise: i, field, value });
  }

  const status = kit?.status as string | undefined;

  return (
    <main>
      {/* ---------------- Nav ---------------- */}
      <nav className="wrap" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 42, height: 42, borderRadius: 14, background: "var(--butter)", display: "grid", placeItems: "center", fontSize: 22, boxShadow: "var(--clay-sm)" }}>🏭</div>
          <span className="display" style={{ fontSize: 22, fontWeight: 700 }}>Rehab Kit Factory</span>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <span className="chip"><span className="dot" style={{ background: "var(--ink)" }} />Vercel Board · {String(health?.board ?? "…")}</span>
          <span className="chip"><span className="dot" style={{ background: health?.factory ? "var(--green)" : "var(--butter-d)" }} />Planner · {health?.planner === "droid" ? "Factory Droid" : health?.planner === "gateway" ? "AI Gateway" : "offline library"}</span>
        </div>
      </nav>

      {/* ---------------- Hero ---------------- */}
      <section className="wrap g-hero" style={{ display: "grid", gridTemplateColumns: "1.05fr 1fr", gap: 40, alignItems: "center", padding: "30px 24px 50px" }}>
        <div>
          <div className="chip" style={{ background: "var(--pink)" }}>🎄 Sleigh the Backlog · Month of Giving</div>
          <h1 style={{ fontSize: 64, lineHeight: 1.02, margin: "18px 0 16px" }}>
            Prescriptions in.<br />
            <span style={{ background: "linear-gradient(90deg,#e98ea2,#b29be6)", WebkitBackgroundClip: "text", color: "transparent" }}>Home rehab kits</span> out.
          </h1>
          <p style={{ fontSize: 19, lineHeight: 1.55, maxWidth: 520 }} className="muted">
            A therapist types a quick note. A team of agents turns it into a picture-by-picture home exercise kit in the patient&apos;s own language, checked number by number, approved by a human.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
            <a className="btn ink" href="#start">Make a kit →</a>
            <a className="btn ghost" href="#how">How it works</a>
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 34, flexWrap: "wrap" }}>
            {[
              ["up to 70%", "of patients don't do their home exercises", "var(--pink)"],
              ["2.4 billion", "people could benefit from rehab (WHO)", "var(--mint)"],
              ["Every number", "checked by code before a human approves", "var(--butter)"],
            ].map(([n, t, c]) => (
              <div key={n} className="clay" style={{ padding: "14px 16px", flex: "1 1 150px", background: `linear-gradient(160deg,#fff 30%,${c})` }}>
                <div className="display" style={{ fontSize: 24, fontWeight: 700 }}>{n}</div>
                <div className="muted" style={{ fontSize: 13 }}>{t}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Mini factory illustration */}
        <div className="clay" style={{ position: "relative", padding: "34px 22px 26px", background: "linear-gradient(160deg,#fff7fa 0%,#fde3ea 55%,#ece4fa 100%)", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 260, height: 260, borderRadius: "50%", background: "rgba(255,255,255,.5)", top: -80, right: -60 }} />
          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", position: "relative" }}>
            {AGENTS.slice(0, 4).map((a, i) => (
              <div key={a.step} style={{ animation: `bob ${1.6 + i * 0.2}s ease-in-out ${i * 0.15}s infinite` }}>
                <Robot color={a.color} dark={a.dark} badge={a.badge} state="working" size={0.72} />
              </div>
            ))}
          </div>
          <div style={{ position: "relative", marginTop: 4 }}>
            <div className="belt" />
            <div style={{ position: "absolute", top: -26, fontSize: 32, animation: "ride 4s linear infinite" }}>📄</div>
            <div style={{ position: "absolute", top: -26, fontSize: 32, animation: "ride 4s linear 2s infinite" }}>📄</div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22 }}>
            <div className="clay" style={{ padding: "10px 14px", fontSize: 13, transform: "rotate(-3deg)", maxWidth: 190 }}>
              <div className="eyebrow" style={{ fontSize: 10 }}>Therapist note</div>
              <code style={{ fontSize: 12 }}>Maria 64 stroke R hand, squeezes 3x10 daily, Spanish</code>
            </div>
            <div style={{ fontSize: 34 }}>➜</div>
            <div className="clay" style={{ width: 120, padding: 10, borderRadius: 26, background: "#2b2140", transform: "rotate(3deg)" }}>
              <div style={{ background: "#fff8f5", borderRadius: 18, padding: 10, fontSize: 11 }}>
                <div style={{ fontWeight: 800 }}>¡Hola Maria!</div>
                <div style={{ height: 38, borderRadius: 10, background: "var(--pink)", margin: "6px 0" }} />
                <div style={{ fontWeight: 800, color: "#3a7f69" }}>3 × 10 reps</div>
                <div className="muted">Apretar la mano</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Intake ---------------- */}
      <section id="start" className="wrap" style={{ padding: "20px 24px 40px" }}>
        <div className="eyebrow">Step 1</div>
        <h2 style={{ fontSize: 38, margin: "4px 0 6px" }}>Pick a patient, or paste a note</h2>
        <p className="muted" style={{ marginTop: 0 }}>Physical, occupational and speech therapy. Eight real-world cases, one factory.</p>
        <div className="g-tiles" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginTop: 20 }}>
          {presets.map((p, i) => (
            <button key={p.id} onClick={() => start({ preset: p.id })} disabled={busy} className="clay"
              style={{ border: 0, cursor: "pointer", textAlign: "left", padding: 18, background: `linear-gradient(165deg,#fff 35%,${TILE[i]})`, transition: "transform .2s", fontFamily: "inherit", color: "inherit" }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-4px) rotate(-.5deg)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "none")}>
              <div style={{ width: 58, height: 58, borderRadius: 20, background: TILE[i], display: "grid", placeItems: "center", fontSize: 30, boxShadow: "var(--clay-sm)" }}>{p.emoji}</div>
              <div className="display" style={{ fontSize: 19, fontWeight: 700, marginTop: 12 }}>{p.title}</div>
              <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>{p.who}</div>
              <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
                <span className="chip" style={{ fontSize: 11 }}>{p.therapy}</span>
                <span className="chip" style={{ fontSize: 11 }}>{p.prescription.patient.firstName}, {p.prescription.patient.age}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="clay" style={{ marginTop: 22, padding: 22, display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "end" }}>
          <div>
            <div className="display" style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>✍️ Or paste a therapist&apos;s shorthand</div>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Rosa 82 fall risk, sit to stand 2x8 daily, heel raises 2x10 daily, balance 3x10s daily, Spanish" />
          </div>
          <button className="btn ink" onClick={parse} disabled={busy || !note.trim()}>Read the note</button>
        </div>

        {draft && (
          <div className="clay fade-in" style={{ marginTop: 16, padding: 22 }}>
            <div className="eyebrow">Confirm before the factory runs</div>
            <h3 style={{ margin: "4px 0 12px" }}>{draft.patient.firstName} · {draft.patient.condition} · {draft.patient.language.toUpperCase()}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {draft.exercises.map((e: Kit, i: number) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr repeat(3,1fr) 1.4fr", gap: 8, alignItems: "center" }}>
                  <input value={e.name} onChange={(v) => { const d = structuredClone(draft); d.exercises[i].name = v.target.value; setDraft(d); }} />
                  {(["sets", "reps", "holdSeconds"] as const).map((f) => (
                    <input key={f} type="number" min={1} placeholder={f === "holdSeconds" ? "hold s" : f} value={e[f] ?? ""}
                      onChange={(v) => { const d = structuredClone(draft); d.exercises[i][f] = v.target.value ? Number(v.target.value) : null; setDraft(d); }} />
                  ))}
                  <select value={e.frequency} onChange={(v) => { const d = structuredClone(draft); d.exercises[i].frequency = v.target.value; setDraft(d); }}>
                    {["daily", "twice daily", "3x per week", "every other day"].map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
              <button className="btn ink" disabled={busy} onClick={() => start({ prescription: draft })}>Looks right → start the factory</button>
              <button className="btn ghost" onClick={() => setDraft(null)}>Cancel</button>
            </div>
          </div>
        )}
        {err && <div className="chip" style={{ marginTop: 14, background: "#fde4e3" }}>⚠️ {err}</div>}
      </section>

      {/* ---------------- Factory ---------------- */}
      <section ref={factoryRef} id="how" className="wrap" style={{ padding: "30px 24px 40px", scrollMarginTop: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div className="eyebrow">Step 2 · the factory</div>
            <h2 style={{ fontSize: 38, margin: "4px 0 0" }}>{kit ? `${kit.prescription.patient.firstName}'s kit is on the line` : "Five agents, one checked kit"}</h2>
            <p className="muted" style={{ margin: "6px 0 0" }}>Every step is a Vercel Board task. Each agent claims it, does its job, and hands off.</p>
          </div>
          {status && (
            <span className="chip" style={{ fontSize: 15, padding: "10px 16px" }}>
              <span className="dot" style={{ background: STATUS_COLOR[status] ?? "var(--butter-d)", animation: isBusy(status) ? "glow 1.2s infinite" : undefined }} />
              {STATUS_LABEL[status] ?? status}
            </span>
          )}
        </div>
        <div style={{ marginTop: 20 }}>
          <FactoryLine kit={kit} />
        </div>
      </section>

      {/* ---------------- Review ---------------- */}
      {kit?.exercises?.length > 0 && (
        <section className="wrap fade-in" style={{ padding: "10px 24px 50px" }}>
          <div className="eyebrow">Step 3 · review &amp; approve</div>
          <h2 style={{ fontSize: 38, margin: "4px 0 16px" }}>The therapist decides</h2>

          <div className="clay" style={{ padding: 14, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 20 }}>
            <button className="btn mint" disabled={busy || status !== "awaiting_approval"} onClick={() => act("approve", { by: kit.prescription.therapist.name })}>
              ✅ Approve &amp; publish
            </button>
            <button className="btn pink" disabled={busy || isBusy(status)} onClick={() => act("simulate-mistake")} title="Demo: slip a wrong number into the plan">
              💥 Simulate a mistake
            </button>
            {kit.exercises.some((e: Kit) => e.local) && (
              <button className="btn lilac" onClick={() => setLocal(!local)}>🌐 {local ? "English" : kit.languageName}</button>
            )}
            <a className="btn sky" href={kit.icsUrl}>📅 Reminders</a>
            <a className="btn ghost" href={`/kit/${kit.id}`} target="_blank" rel="noreferrer">📱 Open patient page</a>
            <span className="muted" style={{ fontSize: 13 }}>Tip: use − / + on a dose. Only the numbers change; the pictures stay.</span>
          </div>

          <div className="g-review" style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: 22, alignItems: "start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="clay" style={{ padding: "16px 20px", display: "flex", gap: 16, alignItems: "center", background: "linear-gradient(120deg,#fff 50%,var(--peach))" }}>
                {qr && <img src={qr} alt="QR code to the patient's kit" width={92} height={92} style={{ borderRadius: 16 }} />}
                <div>
                  <div className="eyebrow">For {kit.prescription.patient.firstName}, from {kit.prescription.therapist.name}</div>
                  <div className="display" style={{ fontSize: 21, fontWeight: 600, marginTop: 4 }}>{local && kit.greetingLocal ? kit.greetingLocal : kit.greeting}</div>
                  <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{kit.prescription.weeks} weeks · {kit.languageName} · scan to open on a phone</div>
                </div>
              </div>
              {kit.exercises.map((ex: Kit, i: number) => (
                <ExerciseCard key={ex.id} ex={ex} i={i} local={local} busy={busy || isBusy(status)} onBump={(d) => bump(i, d)} />
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <CheckPanel kit={kit} />
              <Timeline kit={kit} />
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Recent ---------------- */}
      {kits.length > 0 && (
        <section className="wrap" style={{ padding: "10px 24px 70px" }}>
          <div className="eyebrow">Recent kits</div>
          <div style={{ display: "flex", gap: 12, overflowX: "auto", padding: "12px 4px 18px" }}>
            {kits.slice(0, 12).map((k: Kit) => (
              <button key={k.id} className="clay" onClick={() => { setKit(null); setKitId(k.id); factoryRef.current?.scrollIntoView({ behavior: "smooth" }); }}
                style={{ border: 0, cursor: "pointer", padding: "12px 16px", minWidth: 180, textAlign: "left", fontFamily: "inherit", color: "inherit", outline: k.id === kitId ? "3px solid var(--lilac-d)" : undefined }}>
                <b>{k.patient}</b> <span className="muted">· {k.condition}</span>
                <div style={{ fontSize: 12, marginTop: 4 }}><span className="dot" style={{ background: STATUS_COLOR[k.status] ?? "var(--butter-d)", marginRight: 6 }} />{STATUS_LABEL[k.status] ?? k.status}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      <footer className="wrap muted" style={{ padding: "0 24px 40px", fontSize: 13 }}>
        A practice tool for therapists and patients. It never changes a prescription, and every kit is approved by a licensed therapist. Built with Vercel Board, Factory Droid and Vercel AI Gateway.
      </footer>
    </main>
  );
}
