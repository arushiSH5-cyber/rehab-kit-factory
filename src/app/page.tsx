"use client";
import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import GlassHero from "@/components/GlassHero";
import Icon from "@/components/Icon";
import FlowCanvas from "@/components/FlowCanvas";
import Timeline from "@/components/Timeline";
import CheckPanel from "@/components/CheckPanel";
import ExerciseCard from "@/components/ExerciseCard";
import BoardTrace from "@/components/BoardTrace";
import Proof from "@/components/Proof";
import Doodles from "@/components/Doodles";
import { tick } from "@/components/Delight";
import { exerciseDrawing } from "@/lib/drawings";
import { STATUS_COLOR, STATUS_LABEL, api, isBusy, type Kit, type Preset } from "@/lib/client";


const GRADS = ["linear-gradient(145deg,#22c3d3,#4f7cff)", "linear-gradient(145deg,#a28ff8,#6d5cf0)", "linear-gradient(145deg,#1fbf8f,#14b8c8)", "linear-gradient(145deg,#4f7cff,#8b7cf6)", "linear-gradient(145deg,#f59e8b,#e5484d)"];
const grad = (n: string) => GRADS[[...String(n)].reduce((a, c) => a + c.charCodeAt(0), 0) % GRADS.length];
const ago = (t: string) => { const m = Math.round((Date.now() - Date.parse(t)) / 60000); return m < 1 ? "just now" : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
const art = (name: string, i: number) => `data:image/svg+xml;utf8,${encodeURIComponent(exerciseDrawing(name, i))}`;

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

  // Deep link: /?kit=123 opens that kit (handy for judges and the demo video).
  useEffect(() => {
    const k = new URLSearchParams(location.search).get("kit");
    if (k) setKitId(k);
  }, []);
  const [local, setLocal] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [tab, setTab] = useState("factory");
  const [q, setQ] = useState("");

  useEffect(() => {
    api<Preset[]>("/api/presets").then(setPresets).catch(() => {});
    api("/api/health").then(setHealth).catch(() => {});
    const refresh = () => api<Kit[]>("/api/kits").then(setKits).catch(() => {});
    refresh();
    const t = setInterval(refresh, 4000);
    return () => clearInterval(t);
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

  const st = kit?.status as string | undefined;
  const [prevSt, setPrevSt] = useState<string | undefined>();
  useEffect(() => {
    if (st && prevSt && st !== prevSt && ["awaiting_approval", "published"].includes(st)) tick("ok");
    setPrevSt(st);
  }, [st]); // eslint-disable-line react-hooks/exhaustive-deps

  const shownId = kit?.id as string | undefined;
  useEffect(() => {
    if (!shownId) return setQr(null);
    QRCode.toDataURL(`${location.origin}/kit/${shownId}`, { margin: 1, width: 220, color: { dark: "#0b1220", light: "#ffffff" } }).then(setQr);
  }, [shownId]);

  async function start(body: object) {
    setErr(null);
    setBusy(true);
    try {
      const { id } = await api<{ id: string }>("/api/kits", body);
      setKit(null);
      setKitId(id);
      setDraft(null);
      setTab("factory");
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
  const open = (id: string | null) => {
    setKitId(id);
    setKit(null);
    setTab("factory");
    history.replaceState(null, "", id ? `/?kit=${id}` : "/");
  };
  const shown = kits.filter((k) => !q || `${k.patient} ${k.condition} ${k.therapist}`.toLowerCase().includes(q.toLowerCase()));
  const TABS: [string, string, string][] = [
    ["factory", "Factory", "plan"], ["kit", "Kit & edits", "design"], ["safety", "Safety check", "check"],
    ["board", "Board trace", "note"], ["activity", "Activity", "bolt"], ["patient", "Patient view", "phone"],
  ];

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* ---------------- Top bar ---------------- */}
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 22px", borderBottom: "1px solid var(--line)", background: "rgba(255,255,255,.55)", backdropFilter: "blur(14px)", position: "sticky", top: 0, zIndex: 20, gap: 12, flexWrap: "wrap" }}>
        <button onClick={() => open(null)} style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: 0, cursor: "pointer", padding: 0, color: "inherit", fontFamily: "inherit" }}>
          <div style={{ width: 30, height: 30, borderRadius: 10, background: "conic-gradient(from 200deg,#4f7cff,#14b8c8,#8b7cf6,#4f7cff)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.6), 0 6px 16px -8px rgba(79,124,255,.8)" }} />
          <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-.03em" }}>Rehab Kit Factory</span>
        </button>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className="chip mono"><span className="dot" style={{ background: "var(--ink)" }} />{health ? (health.board === "team" ? "Vercel Board · live" : "Local board") : "…"}</span>
          <span className="chip mono"><span className="dot" style={{ background: health?.planner === "library" ? "var(--amber)" : "var(--green)" }} />{!health ? "…" : health.planner === "droid" ? "Factory Droid · on" : health.planner === "gateway" ? "AI Gateway · on" : "Offline mode"}</span>
        </div>
      </header>

      <div className="g-app" style={{ flex: 1, display: "grid", gridTemplateColumns: "290px 1fr", minHeight: 0 }}>
        {/* ---------------- Sidebar: kits ---------------- */}
        <aside className="glass-side" style={{ borderRight: "1px solid rgba(255,255,255,.7)", padding: 16, display: "flex", flexDirection: "column", gap: 10, position: "sticky", top: 59, height: "calc(100vh - 59px)" }}>
          <button className="btn ink" style={{ justifyContent: "center" }} onClick={() => open(null)}>+ New kit</button>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patients" />
                    <div className="g-side" style={{ display: "flex", flexDirection: "column", gap: 2, overflowY: "auto", maxHeight: "calc(100vh - 200px)" }}>
            {([
              ["Waiting for you", shown.filter((k) => k.status === "awaiting_approval")],
              ["In the factory", shown.filter((k) => isBusy(k.status) || k.status === "needs_fix")],
              ["Published", shown.filter((k) => k.status === "published")],
            ] as [string, Kit[]][]).map(([h, list]) => list.length > 0 && (
              <div key={h} style={{ display: "contents" }}>
                <div className="eyebrow" style={{ margin: "10px 6px 4px", display: "flex", justifyContent: "space-between" }}><span>{h}</span><span>{list.length}</span></div>
                {list.map((k) => {
                  const active = k.id === kitId;
                  return (
                    <button key={k.id} className="kitrow" onClick={() => open(k.id)}
                      style={{ textAlign: "left", border: 0, cursor: "pointer", padding: "9px 10px", borderRadius: 14, fontFamily: "inherit", color: "inherit", display: "flex", gap: 10, alignItems: "center",
                        background: active ? "#fff" : "transparent", boxShadow: active ? "0 0 0 1px rgba(20,184,200,.45), 0 12px 26px -16px rgba(30,60,110,.55)" : undefined }}>
                      <span className="av" style={{ background: grad(k.patient) }}>{String(k.patient)[0]}</span>
                      <span style={{ minWidth: 0, flex: 1 }}>
                        <span style={{ display: "flex", justifyContent: "space-between", gap: 6 }}>
                          <span style={{ fontWeight: 600, fontSize: 14 }}>{k.patient}</span>
                          <span className="mono muted" style={{ fontSize: 10 }}>{ago(k.updatedAt)}</span>
                        </span>
                        <span className="muted" style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", overflow: "hidden" }}>
                          <span className="dot" style={{ background: STATUS_COLOR[k.status] ?? "var(--accent)", animation: isBusy(k.status) ? "glow 1.2s infinite" : undefined }} />
                          {k.condition} · {String(k.language).toUpperCase()}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
            {!shown.length && <div className="muted" style={{ fontSize: 13, padding: 8 }}>No kits yet. Start one.</div>}
          </div>
        </aside>

        {/* ---------------- Main ---------------- */}
        <main style={{ padding: "26px 28px 60px", minWidth: 0, position: "relative" }}>
          <Doodles />
          <div style={{ position: "relative", zIndex: 1 }}>
          {err && <div className="chip" style={{ marginBottom: 14, color: "var(--red)" }}>{err}</div>}

          {!kitId ? (
            /* ---------- New kit ---------- */
            <div className="fade-in">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
                <div>
                  <div className="eyebrow">Therapist dashboard · {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</div>
                  <h1 style={{ fontSize: 50, margin: "8px 0 6px" }}>Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}. <em className="iri">{kits.filter((k) => k.status === "awaiting_approval").length} kits</em> need you.</h1>
                  <p className="muted" style={{ margin: 0, fontSize: 15, maxWidth: 620 }}>Write a prescription and the agents build the kit. You only review and approve.</p>
                </div>
                <div className="g-hide" style={{ width: 240, height: 190, flexShrink: 0 }}><GlassHero height={190} /></div>
              </div>

              <div className="g-tiles" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginTop: 20 }}>
                {[
                  ["Waiting for you", kits.filter((k) => k.status === "awaiting_approval").length, "var(--violet)", "approve"],
                  ["In the factory", kits.filter((k) => isBusy(k.status) || k.status === "needs_fix").length, "var(--accent)", "plan"],
                  ["Published", kits.filter((k) => k.status === "published").length, "var(--green)", "phone"],
                  ["Languages", new Set(kits.map((k) => k.language)).size, "var(--accent-2)", "globe"],
                ].map(([t, n, c, ic]) => (
                  <div key={t as string} className="clay tilt" style={{ padding: "16px 18px", display: "flex", alignItems: "center", gap: 14 }}>
                    <span className="av" style={{ width: 42, height: 42, background: c as string }}><Icon name={ic as string} size={20} /></span>
                    <span>
                      <span className="serif" style={{ fontSize: 36, display: "block", lineHeight: 1 }}>{n as number}</span>
                      <span className="muted" style={{ fontSize: 12 }}>{t as string}</span>
                    </span>
                  </div>
                ))}
              </div>

              {kits.some((k) => k.status === "awaiting_approval") && (
                <>
                  <div className="eyebrow" style={{ margin: "24px 0 10px" }}>Ready for your review</div>
                  <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 6 }}>
                    {kits.filter((k) => k.status === "awaiting_approval").slice(0, 6).map((k) => (
                      <button key={k.id} className="clay tilt" onClick={() => open(k.id)}
                        style={{ border: 0, cursor: "pointer", textAlign: "left", padding: 16, minWidth: 220, fontFamily: "inherit", color: "inherit", display: "flex", flexDirection: "column", gap: 10 }}>
                        <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
                          <span className="av" style={{ background: grad(k.patient) }}>{String(k.patient)[0]}</span>
                          <span><b style={{ fontWeight: 600 }}>{k.patient}</b><br /><span className="muted" style={{ fontSize: 12 }}>{k.condition}</span></span>
                        </span>
                        <span className="mono muted" style={{ fontSize: 11 }}>{k.exercises} exercises · {String(k.language).toUpperCase()} · {ago(k.updatedAt)}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--violet)" }}>Review &amp; approve →</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              <div className="clay" style={{ marginTop: 24, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ fontWeight: 600, display: "flex", gap: 10, alignItems: "center", fontSize: 16 }}><span className="av" style={{ width: 32, height: 32, background: "var(--ink)" }}><Icon name="note" size={16} /></span> New prescription</div>
                  <button className="btn sm" onClick={() => setNote("Rosa 82 fall risk, sit to stand 2x8 daily, heel raises 2x10 daily, balance 3x10s daily, Tagalog")}>Use an example</button>
                </div>
                <textarea style={{ minHeight: 90, width: "100%" }} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g.  Rosa 82 fall risk, sit to stand 2x8 daily, heel raises 2x10 daily, balance 3x10s daily, Spanish" />
                <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                  <button className="btn ink" onClick={parse} disabled={busy || !note.trim()}>{busy && !draft ? "Reading…" : "Read note"} <Icon name="arrow" size={16} /></button>
                  {note && <button className="btn" onClick={() => { setNote(""); setDraft(null); }}>Clear</button>}
                </div>

                {draft && (
                  <div className="fade-in" style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
                    <div className="eyebrow">Check before the factory runs · edit anything</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1.2fr .6fr 1fr", gap: 8, margin: "10px 0 14px" }}>
                      <input placeholder="First name" value={draft.patient.firstName ?? ""} onChange={(v) => { const d = structuredClone(draft); d.patient.firstName = v.target.value; setDraft(d); }} />
                      <input type="number" placeholder="Age" value={draft.patient.age ?? ""} onChange={(v) => { const d = structuredClone(draft); d.patient.age = v.target.value ? Number(v.target.value) : null; setDraft(d); }} />
                      <select value={draft.patient.language} onChange={(v) => { const d = structuredClone(draft); d.patient.language = v.target.value; setDraft(d); }}>
                        {[["en", "English"], ["es", "Español"], ["zh", "中文"], ["vi", "Tiếng Việt"], ["hi", "हिन्दी"], ["tl", "Tagalog"]].map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                      </select>
                    </div>
                    <div className="eyebrow" style={{ display: "grid", gridTemplateColumns: "2fr repeat(3,1fr) 1.4fr", gap: 8 }}><span>exercise</span><span>sets</span><span>reps</span><span>hold (s)</span><span>how often</span></div>
                    {draft.exercises.map((e: Kit, i: number) => (
                      <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr repeat(3,1fr) 1.4fr", gap: 8, alignItems: "center", marginTop: 8 }}>
                        <input value={e.name} onChange={(v) => { const d = structuredClone(draft); d.exercises[i].name = v.target.value; setDraft(d); }} />
                        {(["sets", "reps", "holdSeconds"] as const).map((f) => (
                          <input key={f} type="number" min={1} placeholder="—" value={e[f] ?? ""}
                            onChange={(v) => { const d = structuredClone(draft); d.exercises[i][f] = v.target.value ? Number(v.target.value) : null; setDraft(d); }} />
                        ))}
                        <select value={e.frequency} onChange={(v) => { const d = structuredClone(draft); d.exercises[i].frequency = v.target.value; setDraft(d); }}>
                          {["daily", "twice daily", "3x per week", "every other day"].map((f) => <option key={f}>{f}</option>)}
                        </select>
                      </div>
                    ))}
                    <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                      <button className="btn ink" disabled={busy} onClick={() => start({ prescription: draft })}>Start the factory <Icon name="arrow" size={16} /></button>
                      <button className="btn" onClick={() => setDraft(null)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="eyebrow" style={{ margin: "26px 0 12px" }}>Or start from a patient · PT, OT and speech</div>
              <div className="g-tiles" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
                {presets.map((p, i) => (
                  <button key={p.id} onClick={() => start({ preset: p.id })} disabled={busy} className="clay tilt"
                    style={{ border: 0, cursor: "pointer", textAlign: "left", padding: 12, fontFamily: "inherit", color: "inherit", display: "flex", flexDirection: "column", gap: 10 }}>
                    <span style={{ position: "relative", display: "block" }}>
                      <img src={art(p.prescription.exercises[0].name, i)} alt="" style={{ width: "100%", aspectRatio: "16/10", objectFit: "cover", borderRadius: 14, display: "block" }} />
                      <span className="chip mono" style={{ position: "absolute", top: 8, right: 8, fontSize: 10, padding: "3px 8px" }}>{p.therapy}</span>
                    </span>
                    <span style={{ padding: "0 4px 4px" }}>
                      <span style={{ fontSize: 15, fontWeight: 600, display: "flex", gap: 7, alignItems: "center" }}><span style={{ color: ["#4f7cff", "#14b8c8", "#8b7cf6"][i % 3] }}><Icon name={p.id} size={16} /></span>{p.title}</span>
                      <span className="muted" style={{ fontSize: 12, display: "block", marginTop: 2 }}>{p.prescription.patient.firstName}, {p.prescription.patient.age} · {p.who}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : !kit ? (
            <div className="muted" style={{ padding: 40 }}>Opening kit…</div>
          ) : (
            /* ---------- Kit view ---------- */
            <div className="fade-in">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
                <div>
                  <div className="eyebrow">{kit.prescription.patient.condition} · {kit.languageName} · {kit.prescription.therapist.name}</div>
                  <h1 style={{ fontSize: 46, margin: "6px 0 0" }}>{kit.prescription.patient.firstName}, {kit.prescription.patient.age}</h1>
                </div>
                <span className="g-hide" style={{ width: 150, height: 110, marginTop: -16 }}><GlassHero height={110} /></span>
                <span className="chip" style={{ fontSize: 14, padding: "9px 16px" }}>
                  <span className="dot" style={{ background: STATUS_COLOR[status!] ?? "var(--accent)", animation: isBusy(status) ? "glow 1.2s infinite" : undefined }} />
                  {STATUS_LABEL[status!] ?? status}
                </span>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "16px 0" }}>
                <button className="btn ink" disabled={busy || status !== "awaiting_approval"} onClick={() => act("approve", { by: kit.prescription.therapist.name })}>
                  <Icon name="approve" size={16} /> {status === "published" ? "Published" : "Approve & publish"}
                </button>
                <button className="btn pink" disabled={busy || isBusy(status)} onClick={() => { setTab("factory"); act("simulate-mistake"); }} title="Slip a wrong number into the plan and watch the checker catch it">
                  <Icon name="bolt" size={16} /> Simulate a mistake
                </button>
                <a className="btn" href={kit.icsUrl}><Icon name="calendar" size={16} /> Reminders (.ics)</a>
                <a className="btn" href={`/kit/${kit.id}`} target="_blank" rel="noreferrer"><Icon name="phone" size={16} /> Open patient page</a>
              </div>

              <Proof kit={kit} />

              <div className="clay" style={{ display: "flex", gap: 4, padding: 5, borderRadius: 999, marginBottom: 16, overflowX: "auto" }}>
                {TABS.map(([id, t, icon]) => (
                  <button key={id} onClick={() => setTab(id)}
                    style={{ display: "inline-flex", alignItems: "center", gap: 7, whiteSpace: "nowrap", border: 0, cursor: "pointer", padding: "9px 16px", borderRadius: 999, fontFamily: "inherit", fontSize: 13, fontWeight: 500,
                      background: tab === id ? "var(--ink)" : "transparent", color: tab === id ? "#fff" : "var(--ink-2)" }}>
                    <Icon name={icon} size={15} /> {t}
                    {id === "safety" && kit.check && <span style={{ fontSize: 11, opacity: .8 }}>{kit.check.rows.filter((r: Kit) => r.pass).length}/{kit.check.rows.length}</span>}
                  </button>
                ))}
              </div>

              {tab === "factory" && <FlowCanvas kit={kit} busy={busy} qr={qr} onApprove={() => act("approve", { by: kit.prescription.therapist.name })} />}

              {tab === "kit" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 860 }}>
                  <div className="clay" style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                    <div>
                      <div className="serif" style={{ fontSize: 26, lineHeight: 1.15 }}>{local && kit.greetingLocal ? kit.greetingLocal : kit.greeting}</div>
                      <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>Press − / + on a dose. Only the numbers re-run through the planner, designer and safety check. Pictures are kept.</div>
                    </div>
                    {kit.exercises.some((e: Kit) => e.local) && (
                      <button className="btn" onClick={() => setLocal(!local)}><Icon name="globe" size={16} /> {local ? "English" : kit.languageName}</button>
                    )}
                  </div>
                  {kit.exercises.map((ex: Kit, i: number) => (
                    <ExerciseCard key={ex.id} ex={ex} i={i} local={local} busy={busy || isBusy(status)} onBump={(d) => bump(i, d)} />
                  ))}
                  {!kit.exercises.length && <div className="muted">The planner is still writing the plan…</div>}
                </div>
              )}

              {tab === "safety" && <div style={{ maxWidth: 820 }}><CheckPanel kit={kit} /></div>}
              {tab === "board" && <BoardTrace kit={kit} />}
              {tab === "activity" && <div style={{ maxWidth: 820 }}><Timeline kit={kit} /></div>}

              {tab === "patient" && (
                <div className="g-review" style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 20, alignItems: "start" }}>
                  <div className="clay" style={{ padding: 22 }}>
                    <div className="eyebrow">What {kit.prescription.patient.firstName} sees</div>
                    <div className="serif" style={{ fontSize: 30, margin: "8px 0 12px" }}>{status === "published" ? <>Live. <em>Scan to open.</em></> : <>Preview. <em>Not published yet.</em></>}</div>
                    {qr && <img src={qr} alt="QR code to the patient's kit" width={180} height={180} style={{ borderRadius: 14, boxShadow: "var(--clay-sm)" }} />}
                    <ul className="muted" style={{ fontSize: 14, lineHeight: 1.8, paddingLeft: 18 }}>
                      <li>Steps read aloud in {kit.languageName}</li>
                      <li>&quot;Done today&quot; ticks become check-ins</li>
                      <li>Calendar reminders on the right days</li>
                    </ul>
                  </div>
                  <iframe key={`${kit.id}-${status}`} src={`/kit/${kit.id}`} title="Patient phone page"
                    style={{ width: 390, height: 760, border: 0, borderRadius: 36, background: "#fff", boxShadow: "0 0 0 10px #0b1220, 0 40px 80px -30px rgba(11,18,32,.6)", margin: "10px auto" }} />
                </div>
              )}
            </div>
          )}
          </div>
        </main>
      </div>
    </div>
  );
}
