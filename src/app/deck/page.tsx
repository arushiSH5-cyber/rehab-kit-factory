"use client";
// Pitch deck in the browser. ← → / space / click to move, F for fullscreen. One live 3D glass object
// travels across the slides.
import { useCallback, useEffect, useState } from "react";
import GlassHero from "@/components/GlassHero";
import Icon from "@/components/Icon";

type Slide = { glass: "hero" | "corner" | "side" | "hidden"; body: React.ReactNode };

const AGENTS = [
  ["note", "Prescription", "therapist's note"],
  ["plan", "Planner", "Factory Droid"],
  ["illustrate", "Illustrator", "AI Gateway"],
  ["design", "Designer", "print · phone · calendar"],
  ["check", "Safety Checker", "code, not AI"],
  ["approve", "Therapist", "human approval"],
  ["phone", "Patient kit", "QR · read-aloud"],
];
const CASES = [
  ["stroke", "Stroke", "hand & arm"], ["knee", "Knee replacement", "after surgery"], ["sports", "Sprained ankle", "athletes"], ["back", "Back & neck pain", "desk workers"],
  ["falls", "Fall prevention", "older adults"], ["parkinsons", "Parkinson's", "big steps"], ["kids", "Cerebral palsy", "games for parents"], ["speech", "Speech after stroke", "word practice"],
];

const Eyebrow = ({ children }: { children: React.ReactNode }) => <div className="eyebrow" style={{ fontSize: 13 }}>{children}</div>;
const H = ({ children, size = 84 }: { children: React.ReactNode; size?: number }) => <h2 style={{ fontSize: size, margin: "18px 0 22px", maxWidth: 900 }}>{children}</h2>;
const P = ({ children }: { children: React.ReactNode }) => <p style={{ fontSize: 22, lineHeight: 1.55, color: "var(--ink-2)", maxWidth: 720, margin: 0 }}>{children}</p>;

const SLIDES: Slide[] = [
  {
    glass: "hero",
    body: (
      <>
        <Eyebrow>Sleigh the Backlog · Vercel × Factory · Dec 13, 2026</Eyebrow>
        <h1 style={{ fontSize: 120, margin: "22px 0 26px" }}>Rehab Kit<br /><em className="iri">Factory.</em></h1>
        <P>Prescriptions in. Home rehab kits out. Checked number by number, approved by a human.</P>
      </>
    ),
  },
  {
    glass: "corner",
    body: (
      <>
        <Eyebrow>01 · The problem</Eyebrow>
        <H>Rehab only works <em>if patients do it at home.</em></H>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18, marginTop: 34, maxWidth: 1050 }}>
          {[
            ["Up to 70%", "of patients don't do their prescribed home exercises.", "Overview of systematic reviews, 2024"],
            ["2.4 billion", "people live with a condition that could benefit from rehab.", "World Health Organization"],
            ["One sheet", "of stick figures, often only in English, is what most patients go home with.", "The backlog we're clearing"],
          ].map(([n, t, s]) => (
            <div key={n} className="clay" style={{ padding: 26 }}>
              <div className="serif" style={{ fontSize: 56 }}>{n}</div>
              <div style={{ fontSize: 17, marginTop: 8, lineHeight: 1.5 }}>{t}</div>
              <div className="eyebrow" style={{ marginTop: 12 }}>{s}</div>
            </div>
          ))}
        </div>
      </>
    ),
  },
  {
    glass: "side",
    body: (
      <>
        <Eyebrow>02 · Before → after</Eyebrow>
        <H>One note. <em>One checked kit.</em></H>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, maxWidth: 820 }}>
          <div className="clay" style={{ padding: 26 }}>
            <div className="eyebrow">Before</div>
            <ul style={{ fontSize: 18, lineHeight: 1.8, paddingLeft: 20, color: "var(--ink-2)" }}>
              <li>Therapist builds each sheet by hand</li>
              <li>Generic pictures, one language</li>
              <li>No reminders, no check-ins</li>
              <li>A typo in a dose can go home unnoticed</li>
            </ul>
          </div>
          <div className="clay" style={{ padding: 26, boxShadow: "0 0 0 1.5px rgba(20,184,200,.45), var(--clay)" }}>
            <div className="eyebrow">After</div>
            <ul style={{ fontSize: 18, lineHeight: 1.8, paddingLeft: 20 }}>
              <li>One shorthand note, e.g. <code>squeezes 3x10 daily</code></li>
              <li>Pictures + steps in the patient&apos;s language</li>
              <li>Phone page, read-aloud, calendar, QR</li>
              <li>Every number checked before approval</li>
            </ul>
          </div>
        </div>
      </>
    ),
  },
  {
    glass: "hidden",
    body: (
      <>
        <Eyebrow>03 · How it works · Vercel Board</Eyebrow>
        <H>Five agents. <em>Every handoff on the Board.</em></H>
        <div style={{ display: "flex", alignItems: "center", gap: 0, marginTop: 40, flexWrap: "nowrap" }}>
          {AGENTS.map(([icon, name, job], i) => (
            <div key={name} style={{ display: "flex", alignItems: "center" }}>
              <div className="clay" style={{ padding: "18px 16px", width: 150, textAlign: "left", animation: `slide .5s ease ${i * 0.12}s both` }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, display: "grid", placeItems: "center", color: "#fff", background: i === 4 ? "linear-gradient(145deg,#1fbf8f,#16a37a)" : i === 5 ? "linear-gradient(145deg,#a28ff8,#8b7cf6)" : "linear-gradient(145deg,#22c3d3,#4f7cff)" }}>
                  <Icon name={icon} size={20} />
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, marginTop: 12 }}>{name}</div>
                <div className="mono muted" style={{ fontSize: 11 }}>{job}</div>
              </div>
              {i < AGENTS.length - 1 && (
                <div style={{ width: 28, height: 2, background: "linear-gradient(90deg,#14b8c8,#4f7cff)", position: "relative", overflow: "visible" }}>
                  <div style={{ position: "absolute", top: -3, width: 8, height: 8, borderRadius: 8, background: "#14b8c8", boxShadow: "0 0 10px #14b8c8", animation: `pulse-run 1.6s linear ${i * 0.2}s infinite` }} />
                </div>
              )}
            </div>
          ))}
        </div>
        <P><br />Each step is a Board task linked with <code>needs</code>. Each agent claims its task as its own profile, posts its work in the kit&apos;s thread, and completes it, which makes the next one ready. Approval is a task blocked until the therapist unblocks it.</P>
      </>
    ),
  },
  {
    glass: "corner",
    body: (
      <>
        <Eyebrow>04 · Safety</Eyebrow>
        <H>The model <em>never grades itself.</em></H>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, maxWidth: 1050 }}>
          <div className="clay" style={{ padding: 24 }}>
            <div className="eyebrow">Code checker, against the prescription</div>
            {["Every prescribed exercise is in the kit", "Sets, reps, hold, minutes, frequency, side match exactly", "No numbers in the steps that weren't prescribed", "Translated for the patient's language", "Nothing added that wasn't prescribed"].map((x) => (
              <div key={x} style={{ display: "flex", gap: 10, fontSize: 17, marginTop: 12 }}><span style={{ color: "var(--green)" }}>✓</span>{x}</div>
            ))}
          </div>
          <div className="clay" style={{ padding: 24, boxShadow: "0 0 0 1.5px rgba(229,72,77,.35), var(--clay)" }}>
            <div className="eyebrow" style={{ color: "var(--red)" }}>Live demo · inject a mistake</div>
            <div className="mono" style={{ fontSize: 14, marginTop: 14, lineHeight: 1.8 }}>
              <div style={{ color: "var(--red)" }}>✗ Heel slide: reps 15 (prescribed 10)</div>
              <div style={{ color: "var(--red)" }}>✗ Steps mention 20, not prescribed</div>
              <div className="muted">→ reasons sent back to the planner</div>
              <div className="muted">→ plan fixed, checked again</div>
              <div style={{ color: "var(--green)" }}>✓ 7/7 checks passed</div>
            </div>
            <div style={{ fontSize: 16, marginTop: 14 }}>The wrong version never reaches approval, let alone the patient.</div>
          </div>
        </div>
      </>
    ),
  },
  {
    glass: "side",
    body: (
      <>
        <Eyebrow>05 · What each tool did</Eyebrow>
        <H size={72}>Factory writes. <em>Vercel runs, traces and ships.</em></H>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, maxWidth: 860 }}>
          {[
            ["Factory", ["Droid SDK writes each plan as JSON-schema output", "Gets the checker's exact reasons and fixes the plan", "Validated by separate code, never by itself"]],
            ["Vercel", ["Board: tasks, claims, handoffs, blocked approval, attachments", "AI Gateway: pictures, note parsing, translation", "Functions + after() for background runs; Cron for weekly progression"]],
          ].map(([h, items]) => (
            <div key={h as string} className="clay" style={{ padding: 24 }}>
              <div className="serif" style={{ fontSize: 40 }}><em>{h}</em></div>
              <ul style={{ fontSize: 17, lineHeight: 1.7, paddingLeft: 20, color: "var(--ink-2)" }}>{(items as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </>
    ),
  },
  {
    glass: "hidden",
    body: (
      <>
        <Eyebrow>06 · One factory, eight kinds of rehab</Eyebrow>
        <H>PT, OT <em>and speech therapy.</em></H>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, maxWidth: 1050 }}>
          {CASES.map(([icon, t, s], i) => (
            <div key={t} className="clay" style={{ padding: 20, animation: `slide .5s ease ${i * 0.06}s both` }}>
              <div style={{ color: ["#4f7cff", "#14b8c8", "#8b7cf6"][i % 3] }}><Icon name={icon} size={28} /></div>
              <div style={{ fontSize: 18, fontWeight: 500, marginTop: 14 }}>{t}</div>
              <div className="muted" style={{ fontSize: 14 }}>{s}</div>
            </div>
          ))}
        </div>
        <P><br />English, Español, 中文, Tiếng Việt, हिन्दी and Tagalog.</P>
      </>
    ),
  },
  {
    glass: "corner",
    body: (
      <>
        <Eyebrow>07 · For the patient</Eyebrow>
        <H>Scan the QR. <em>Start moving.</em></H>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, maxWidth: 1000 }}>
          {[
            ["speaker", "Read aloud", "Every step, in the patient's language"],
            ["globe", "Language toggle", "Patient's language or English, for family"],
            ["check", "Done today", "Ticks become check-ins for the therapist"],
            ["calendar", "Reminders", "One calendar file, right times, right days"],
            ["print", "Print", "Large type for the fridge"],
            ["approve", "Weekly progression", "Cron proposes; the therapist decides"],
          ].map(([i, t, d]) => (
            <div key={t} className="clay" style={{ padding: 20 }}>
              <Icon name={i} size={24} />
              <div style={{ fontSize: 18, fontWeight: 500, marginTop: 12 }}>{t}</div>
              <div className="muted" style={{ fontSize: 14, marginTop: 2 }}>{d}</div>
            </div>
          ))}
        </div>
      </>
    ),
  },
  {
    glass: "hero",
    body: (
      <>
        <Eyebrow>08 · What&apos;s next</Eyebrow>
        <H>A person <em>still decides.</em></H>
        <ul style={{ fontSize: 22, lineHeight: 1.8, paddingLeft: 24, color: "var(--ink-2)", maxWidth: 640 }}>
          <li>Pilot with one clinic&apos;s therapists</li>
          <li>Import prescriptions from the clinic&apos;s records</li>
          <li>Progress charts from check-ins</li>
          <li>More languages, video demonstrations</li>
        </ul>
        <div style={{ display: "flex", gap: 10, marginTop: 30 }}>
          <a className="btn ink" href="/">Try the factory <Icon name="arrow" size={16} /></a>
          <a className="btn" href="https://github.com/arushiSH5-cyber/rehab-kit-factory" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </>
    ),
  },
];

const GLASS: Record<Slide["glass"], React.CSSProperties> = {
  hero: { right: "-2vw", top: "8vh", width: "52vw", height: "84vh", opacity: 1 },
  side: { right: "-6vw", top: "18vh", width: "36vw", height: "64vh", opacity: 0.9 },
  corner: { right: "-4vw", top: "-6vh", width: "26vw", height: "40vh", opacity: 0.85 },
  hidden: { right: "-20vw", top: "-30vh", width: "20vw", height: "30vh", opacity: 0 },
};

export default function Deck() {
  const [i, setI] = useState(0);
  const go = useCallback((d: number) => setI((x) => Math.max(0, Math.min(SLIDES.length - 1, x + d))), []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(1); }
      if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
      if (e.key === "f" || e.key === "F") (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
      if (e.key === "Home") setI(0);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go]);

  const s = SLIDES[i];
  return (
    <main style={{ position: "fixed", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", transition: "all .9s cubic-bezier(.6,0,.2,1)", pointerEvents: s.glass === "hidden" ? "none" : "auto", ...GLASS[s.glass] }}>
        <GlassHero height="100%" />
      </div>

      <div key={i} onClick={(e) => { if ((e.target as HTMLElement).closest("a,button")) return; go(e.clientX > innerWidth / 2 ? 1 : -1); }}
        style={{ position: "absolute", inset: 0, padding: "9vh 7vw", display: "flex", flexDirection: "column", justifyContent: "center", animation: "slide .6s ease both", cursor: "pointer" }}>
        {s.body}
      </div>

      <div style={{ position: "absolute", left: "7vw", right: "7vw", bottom: 28, display: "flex", justifyContent: "space-between", alignItems: "center", pointerEvents: "none" }}>
        <span className="mono muted" style={{ fontSize: 12 }}>Rehab Kit Factory</span>
        <div style={{ display: "flex", gap: 6, pointerEvents: "auto" }}>
          {SLIDES.map((_, n) => (
            <button key={n} aria-label={`Slide ${n + 1}`} onClick={() => setI(n)} style={{ width: n === i ? 26 : 8, height: 8, borderRadius: 8, border: 0, cursor: "pointer", transition: "all .3s", background: n === i ? "var(--ink)" : "rgba(11,18,32,.18)" }} />
          ))}
        </div>
        <span className="mono muted" style={{ fontSize: 12 }}>{String(i + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")} · ← → · F</span>
      </div>
    </main>
  );
}
