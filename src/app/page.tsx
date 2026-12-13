"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import GlassHero from "@/components/GlassHero";
import Icon from "@/components/Icon";
import FlowCanvas from "@/components/FlowCanvas";
import Timeline from "@/components/Timeline";
import CheckPanel from "@/components/CheckPanel";
import ExerciseCard from "@/components/ExerciseCard";
import BoardTrace from "@/components/BoardTrace";
import Proof from "@/components/Proof";
import { STATUS_COLOR, STATUS_LABEL, api, isBusy, type Kit, type Preset } from "@/lib/client";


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
      <nav className="wrap" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 11, background: "conic-gradient(from 200deg,#4f7cff,#14b8c8,#8b7cf6,#4f7cff)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.6), 0 6px 16px -8px rgba(79,124,255,.8)" }} />
          <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-.03em" }}>Rehab Kit Factory</span>
        </div>
        <div className="clay" style={{ display: "flex", gap: 2, padding: 4, borderRadius: 999 }}>
          {[["#start", "Make a kit"], ["#how", "Factory"], ["#review", "Review"], ["/deck", "Deck"]].map(([h, t]) => (
            <a key={h} href={h} style={{ padding: "7px 14px", fontSize: 13, textDecoration: "none", borderRadius: 999, color: "var(--ink-2)" }}>{t}</a>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span className="chip mono"><span className="dot" style={{ background: "var(--ink)" }} />{health ? (health.board === "team" ? "Vercel Board · live" : "Local board") : "…"}</span>
          <span className="chip mono"><span className="dot" style={{ background: health?.planner === "library" ? "var(--amber)" : "var(--green)" }} />{!health ? "…" : health.planner === "droid" ? "Factory Droid · on" : health.planner === "gateway" ? "AI Gateway · on" : "Offline mode"}</span>
        </div>
      </nav>

      {/* ---------------- Hero ---------------- */}
      <section className="wrap g-hero" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "center", padding: "20px 28px 10px", minHeight: 560 }}>
        <div>
          <div className="eyebrow">Sleigh the Backlog · Month of Giving · 2026</div>
          <h1 style={{ fontSize: 92, margin: "18px 0 22px" }}>
            Prescriptions in.<br />
            <em className="iri">Home rehab kits</em> out.
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, maxWidth: 480, color: "var(--ink-2)", margin: 0 }}>
            A therapist writes one quick note. Five agents turn it into a picture-by-picture home exercise kit in the patient&apos;s own language, checked number by number and approved by a human.
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 30, flexWrap: "wrap" }}>
            <a className="btn ink" href="#start">Make a kit <Icon name="arrow" size={16} /></a>
            <a className="btn" href="#how">See the factory</a>
              <a className="btn" href="/deck">Pitch deck</a>
          </div>
        </div>
        <div style={{ position: "relative" }}>
          <GlassHero height={560} />
          <div className="clay" style={{ position: "absolute", left: 0, bottom: 40, padding: "12px 14px", maxWidth: 230 }}>
            <div className="eyebrow">therapist note</div>
            <code style={{ fontSize: 12, lineHeight: 1.5, display: "block", marginTop: 4 }}>Maria 64 stroke R hand, squeezes 3x10 daily, Spanish</code>
          </div>
          <div className="clay" style={{ position: "absolute", right: 0, top: 50, padding: "12px 14px", width: 190 }}>
            <div className="eyebrow">patient kit</div>
            <div className="serif" style={{ fontSize: 24, marginTop: 4 }}>¡Hola Maria!</div>
            <div style={{ fontSize: 13, marginTop: 2 }}>Apretar la mano · <b>3 × 10</b></div>
            <div style={{ fontSize: 12, marginTop: 6, color: "var(--green)", display: "flex", gap: 6, alignItems: "center" }}><Icon name="check" size={14} /> 10/10 checks passed</div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="wrap" style={{ padding: "10px 28px 60px" }}>
        <div className="clay" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", padding: "8px 0" }}>
          {[
            ["Up to 70%", "of patients don't do their prescribed home exercises", "Overview of systematic reviews, 2024"],
            ["2.4 billion", "people live with a condition that could benefit from rehab", "World Health Organization"],
            ["Every number", "checked by code against the prescription before a therapist approves", "Our safety checker"],
          ].map(([n, t, src], i) => (
            <div key={n} style={{ padding: "18px 26px", borderLeft: i ? "1px solid var(--line)" : undefined }}>
              <div className="serif" style={{ fontSize: 44 }}>{n}</div>
              <div style={{ fontSize: 14, color: "var(--ink-2)", marginTop: 6, lineHeight: 1.45 }}>{t}</div>
              <div className="eyebrow" style={{ marginTop: 8, fontSize: 10 }}>{src}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Intake ---------------- */}
      <section id="start" className="wrap" style={{ padding: "20px 28px 40px", scrollMarginTop: 20 }}>
        <div className="eyebrow">01 · Intake</div>
        <h2 style={{ fontSize: 56, margin: "10px 0 8px" }}>Pick a patient, <em>or paste a note.</em></h2>
        <p className="muted" style={{ margin: 0, fontSize: 16 }}>Physical, occupational and speech therapy. Eight real-world cases, one factory.</p>
        <div className="g-tiles" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginTop: 28 }}>
          {presets.map((p, i) => (
            <button key={p.id} onClick={() => start({ preset: p.id })} disabled={busy} className="clay"
              style={{ border: 0, cursor: "pointer", textAlign: "left", padding: 20, transition: "transform .2s, box-shadow .2s", fontFamily: "inherit", color: "inherit", minHeight: 176, display: "flex", flexDirection: "column" }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 0 0 1px rgba(20,184,200,.35), 0 24px 50px -24px rgba(30,60,110,.45)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = ""; }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, display: "grid", placeItems: "center", color: ["#4f7cff", "#14b8c8", "#8b7cf6"][i % 3], background: "linear-gradient(145deg,#fff,rgba(255,255,255,.4))", boxShadow: "var(--clay-sm)" }}>
                  <Icon name={p.id} size={24} />
                </div>
                <span className="mono muted" style={{ fontSize: 11 }}>{p.therapy}</span>
              </div>
              <div style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-.02em", marginTop: "auto", paddingTop: 18 }}>{p.title}</div>
              <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>{p.prescription.patient.firstName}, {p.prescription.patient.age} · {p.who}</div>
            </button>
          ))}
        </div>

        <div className="clay" style={{ marginTop: 14, padding: 20, display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 16, alignItems: "center" }}>
          <div style={{ width: 46, height: 46, borderRadius: 14, display: "grid", placeItems: "center", background: "var(--ink)", color: "#fff" }}><Icon name="note" size={22} /></div>
          <textarea style={{ minHeight: 52 }} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Paste a therapist's shorthand, e.g.  Rosa 82 fall risk, sit to stand 2x8 daily, heel raises 2x10 daily, balance 3x10s daily, Spanish" />
          <button className="btn ink" onClick={parse} disabled={busy || !note.trim()}>Read note</button>
        </div>

        {draft && (
          <div className="clay fade-in" style={{ marginTop: 14, padding: 22 }}>
            <div className="eyebrow">Confirm before the factory runs</div>
            <div className="serif" style={{ fontSize: 32, margin: "6px 0 14px" }}>{draft.patient.firstName} · <em>{draft.patient.condition}</em> · {draft.patient.language.toUpperCase()}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div className="eyebrow" style={{ display: "grid", gridTemplateColumns: "2fr repeat(3,1fr) 1.4fr", gap: 8 }}><span>exercise</span><span>sets</span><span>reps</span><span>hold (s)</span><span>how often</span></div>
              {draft.exercises.map((e: Kit, i: number) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr repeat(3,1fr) 1.4fr", gap: 8, alignItems: "center" }}>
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
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button className="btn ink" disabled={busy} onClick={() => start({ prescription: draft })}>Looks right, start the factory <Icon name="arrow" size={16} /></button>
              <button className="btn" onClick={() => setDraft(null)}>Cancel</button>
            </div>
          </div>
        )}
        {err && <div className="chip" style={{ marginTop: 14, color: "var(--red)" }}>{err}</div>}
      </section>

      {/* ---------------- Factory ---------------- */}
      <section ref={factoryRef} id="how" className="wrap" style={{ padding: "50px 28px 30px", scrollMarginTop: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div className="eyebrow">02 · The factory · Vercel Board</div>
            <h2 style={{ fontSize: 56, margin: "10px 0 8px" }}>{kit ? <>{kit.prescription.patient.firstName}&apos;s kit, <em>on the line.</em></> : <>Five agents. <em>One checked kit.</em></>}</h2>
            <p className="muted" style={{ margin: 0, fontSize: 16 }}>Every step is a Board task. Each agent claims it, does its one job, and hands off.</p>
          </div>
          {status && (
            <span className="chip" style={{ fontSize: 14, padding: "9px 16px" }}>
              <span className="dot" style={{ background: STATUS_COLOR[status] ?? "var(--accent)", animation: isBusy(status) ? "glow 1.2s infinite" : undefined }} />
              {STATUS_LABEL[status] ?? status}
            </span>
          )}
        </div>
        <div style={{ marginTop: 26 }}>
          <FlowCanvas kit={kit} busy={busy} qr={qr} onApprove={() => act("approve", { by: kit.prescription.therapist.name })} />
        </div>
      </section>

      {/* ---------------- Review ---------------- */}
      {kit?.exercises?.length > 0 && (
        <section id="review" className="wrap fade-in" style={{ padding: "40px 28px 60px", scrollMarginTop: 20 }}>
          <div className="eyebrow">03 · Review &amp; approve</div>
          <h2 style={{ fontSize: 56, margin: "10px 0 20px" }}>The therapist <em>decides.</em></h2>
          <Proof kit={kit} />

          <div className="clay" style={{ padding: 10, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 20, borderRadius: 999 }}>
            <button className="btn ink" disabled={busy || status !== "awaiting_approval"} onClick={() => act("approve", { by: kit.prescription.therapist.name })}>
              <Icon name="approve" size={16} /> {status === "published" ? "Published" : "Approve & publish"}
            </button>
            <button className="btn pink" disabled={busy || isBusy(status)} onClick={() => act("simulate-mistake")} title="Demo: slip a wrong number into the plan">
              <Icon name="bolt" size={16} /> Simulate a mistake
            </button>
            {kit.exercises.some((e: Kit) => e.local) && (
              <button className="btn" onClick={() => setLocal(!local)}><Icon name="globe" size={16} /> {local ? "English" : kit.languageName}</button>
            )}
            <a className="btn" href={kit.icsUrl}><Icon name="calendar" size={16} /> Reminders</a>
            <a className="btn" href={`/kit/${kit.id}`} target="_blank" rel="noreferrer"><Icon name="phone" size={16} /> Patient page</a>
            <span className="muted" style={{ fontSize: 12, padding: "0 8px" }}>Use − / + on a dose: only the numbers change, the pictures stay.</span>
          </div>

          <div className="g-review" style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: 20, alignItems: "start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="clay" style={{ padding: "18px 20px", display: "flex", gap: 18, alignItems: "center" }}>
                {qr && <img src={qr} alt="QR code to the patient's kit" width={88} height={88} style={{ borderRadius: 12, boxShadow: "var(--clay-sm)" }} />}
                <div>
                  <div className="eyebrow">For {kit.prescription.patient.firstName} · from {kit.prescription.therapist.name}</div>
                  <div className="serif" style={{ fontSize: 28, marginTop: 6, lineHeight: 1.1 }}>{local && kit.greetingLocal ? kit.greetingLocal : kit.greeting}</div>
                  <div className="muted mono" style={{ fontSize: 11, marginTop: 6 }}>{kit.prescription.weeks} weeks · {kit.languageName} · scan to open on a phone</div>
                </div>
              </div>
              {kit.exercises.map((ex: Kit, i: number) => (
                <ExerciseCard key={ex.id} ex={ex} i={i} local={local} busy={busy || isBusy(status)} onBump={(d) => bump(i, d)} />
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <CheckPanel kit={kit} />
              <Timeline kit={kit} />
            </div>
          </div>
          <div style={{ marginTop: 20 }}>
            <BoardTrace kit={kit} />
          </div>
        </section>
      )}

      {/* ---------------- Try it live + who did what ---------------- */}
      <section className="wrap" style={{ padding: "40px 28px 50px" }}>
        <div className="eyebrow">04 · Try it live</div>
        <h2 style={{ fontSize: 56, margin: "10px 0 24px" }}>Break it. <em>Watch it hold.</em></h2>
        <div className="g-tiles" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
          {[
            ["01", "Change one number", "Press + on any dose. Only the planner's numbers, the design and the safety check run again. The pictures are kept, and the therapist approves the new version."],
            ["02", "Inject a mistake", "Press Simulate a mistake. A wrong number slips into the plan. The code checker rejects it, sends the reasons back to the planner, and only a fixed plan reaches approval."],
            ["03", "Scan as the patient", "Approve, then scan the QR. The phone page reads each step aloud in the patient's language, tracks what's done today, and adds calendar reminders."],
          ].map(([n, t, d]) => (
            <div key={n} className="clay" style={{ padding: 22 }}>
              <div className="mono muted" style={{ fontSize: 12 }}>{n}</div>
              <div style={{ fontSize: 19, fontWeight: 500, letterSpacing: "-.02em", margin: "10px 0 6px" }}>{t}</div>
              <div className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>{d}</div>
            </div>
          ))}
        </div>

        <div className="g-review" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 14 }}>
          {[
            ["Factory did", [
              "A Factory Droid writes each plan as structured JSON (Droid SDK, JSON-schema output).",
              "When the checker rejects a plan, the Droid gets the exact reasons and fixes it (up to 2 tries).",
              "Validated by a separate code checker, never by the model that wrote it.",
            ]],
            ["Vercel did", [
              "Vercel Board: every step is a task linked with needs; each agent claims, posts and hands off; approval is a blocked task the therapist unblocks.",
              "AI Gateway: illustrations, note parsing and translation. Cron: a weekly progression proposal.",
              "Functions with after() run the factory in the background; pictures live as Board attachments.",
            ]],
          ].map(([h, items]) => (
            <div key={h as string} className="clay" style={{ padding: 22 }}>
              <div className="serif" style={{ fontSize: 30 }}><em>{h}</em></div>
              <ul style={{ margin: "12px 0 0", paddingLeft: 18, color: "var(--ink-2)", fontSize: 14, lineHeight: 1.65 }}>
                {(items as string[]).map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Recent ---------------- */}
      {kits.length > 0 && (
        <section className="wrap" style={{ padding: "10px 28px 60px" }}>
          <div className="eyebrow">Recent kits</div>
          <div style={{ display: "flex", gap: 10, overflowX: "auto", padding: "14px 4px 18px" }}>
            {kits
              // Live status for the kit on screen; one card per patient (the newest), so repeat runs don't clutter the row.
              .map((k: Kit) => (k.id === kit?.id ? { ...k, status: kit.status } : k))
              .filter((k: Kit, i: number, all: Kit[]) => all.findIndex((o: Kit) => o.patient === k.patient && o.condition === k.condition) === i)
              .slice(0, 12)
              .map((k: Kit) => (
              <button key={k.id} className="clay" onClick={() => { setKit(null); setKitId(k.id); factoryRef.current?.scrollIntoView({ behavior: "smooth" }); }}
                style={{ border: 0, cursor: "pointer", padding: "12px 16px", minWidth: 190, textAlign: "left", fontFamily: "inherit", color: "inherit", outline: k.id === kitId ? "1.5px solid var(--accent)" : undefined }}>
                <span style={{ fontWeight: 500 }}>{k.patient}</span> <span className="muted">· {k.condition}</span>
                <div style={{ fontSize: 12, marginTop: 6, display: "flex", alignItems: "center", gap: 6 }}><span className="dot" style={{ background: STATUS_COLOR[k.status] ?? "var(--accent)" }} />{STATUS_LABEL[k.status] ?? k.status}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      <footer className="wrap" style={{ padding: "30px 28px 50px", borderTop: "1px solid var(--line)", display: "flex", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}>
        <div className="serif" style={{ fontSize: 28 }}>Rehab Kit <em>Factory</em></div>
        <div className="muted" style={{ fontSize: 13, maxWidth: 560, lineHeight: 1.6 }}>
          A practice tool for therapists and patients. It never changes a prescription, and every kit is approved by a licensed therapist. Built with Vercel Board, Factory Droid and Vercel AI Gateway.
        </div>
      </footer>
    </main>
  );
}
