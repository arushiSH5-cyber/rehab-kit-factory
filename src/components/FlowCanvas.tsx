"use client";
// n8n-style canvas: draggable agent nodes, bezier wires with flowing packets, a retry loop when the
// checker rejects a plan, pan by dragging the background, and an inspector for each node's real output.
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { robotState } from "./FactoryLine";
import { type Kit } from "@/lib/client";

type NodeDef = { id: string; icon: string; name: string; job: string };
const NODES: NodeDef[] = [
  { id: "intake", icon: "note", name: "Prescription", job: "Therapist's note" },
  { id: "plan", icon: "plan", name: "Planner", job: "Factory Droid" },
  { id: "illustrate", icon: "illustrate", name: "Illustrator", job: "AI Gateway image" },
  { id: "design", icon: "design", name: "Designer", job: "Print · phone · calendar" },
  { id: "check", icon: "check", name: "Safety Checker", job: "Code, not AI" },
  { id: "approve", icon: "approve", name: "Therapist", job: "Human approval" },
  { id: "patient", icon: "phone", name: "Patient kit", job: "Phone · QR · reminders" },
];
const W = 168, H = 104, CANVAS_W = 1250, CANVAS_H = 430;
const DEFAULT: Record<string, { x: number; y: number }> = {
  intake: { x: 10, y: 170 },
  plan: { x: 190, y: 50 },
  illustrate: { x: 360, y: 230 },
  design: { x: 530, y: 50 },
  check: { x: 700, y: 230 },
  approve: { x: 870, y: 50 },
  patient: { x: 1040, y: 230 },
};
const TONE: Record<string, string> = { idle: "#a3acba", working: "#14b8c8", done: "#16a37a", failed: "#e5484d", waiting: "#8b7cf6" };

function nodeState(kit: Kit | null, id: string) {
  if (!kit) return "idle";
  if (id === "intake") return "done";
  if (id === "patient") return kit.status === "published" ? "done" : "idle";
  return robotState(kit, id);
}

function summary(kit: Kit | null, id: string): string {
  if (!kit) return id === "intake" ? "Pick a patient below" : "—";
  const n = kit.exercises?.length ?? 0;
  switch (id) {
    case "intake": return `${kit.prescription.patient.firstName} · ${kit.prescription.exercises.length} exercises`;
    case "plan": return n ? `${n} exercises planned` : "…";
    case "illustrate": return `${kit.exercises.filter((e: Kit) => e.artUrl).length} pictures`;
    case "design": return kit.design ? `kit v${kit.design.version}` : "…";
    case "check": return kit.check ? `${kit.check.rows.filter((r: Kit) => r.pass).length}/${kit.check.rows.length} checks` : "…";
    case "approve": return kit.approval ? `by ${kit.approval.by}` : kit.status === "awaiting_approval" ? "click to approve" : "…";
    case "patient": return kit.status === "published" ? "live · scan QR" : "not published";
  }
  return "";
}

const wire = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2;
  const dx = Math.max(60, Math.abs(x2 - x1) * 0.5);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
};
const loop = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  // from the checker's bottom back to the planner's bottom
  const x1 = a.x + W / 2, y1 = a.y + H, x2 = b.x + W / 2, y2 = b.y + H;
  const low = Math.max(y1, y2) + 120;
  return `M ${x1} ${y1} C ${x1} ${low}, ${x2} ${low}, ${x2} ${y2}`;
};

export default function FlowCanvas({ kit, onApprove, busy, qr }: { kit: Kit | null; onApprove: () => void; busy: boolean; qr: string | null }) {
  const [pos, setPos] = useState(DEFAULT);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [sel, setSel] = useState<string | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const drag = useRef<{ kind: "node" | "pan"; id?: string; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("rkf-layout");
      if (saved) setPos({ ...DEFAULT, ...JSON.parse(saved) });
    } catch {}
  }, []);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, (el.clientWidth - 40) / CANVAS_W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const states = useMemo(() => Object.fromEntries(NODES.map((n) => [n.id, nodeState(kit, n.id)])), [kit]);
  const caught = (kit?.timeline ?? []).some((t: Kit) => /Safety check FAILED/.test(t.text));

  const down = (e: React.PointerEvent, id?: string) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = id
      ? { kind: "node", id, sx: e.clientX, sy: e.clientY, ox: pos[id].x, oy: pos[id].y, moved: false }
      : { kind: "pan", sx: e.clientX, sy: e.clientY, ox: pan.x, oy: pan.y, moved: false };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.sx) / scale, dy = (e.clientY - d.sy) / scale;
    if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
    if (d.kind === "node" && d.id) setPos((p) => ({ ...p, [d.id!]: { x: d.ox + dx, y: d.oy + dy } }));
    else setPan({ x: d.ox + dx, y: d.oy + dy });
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.kind === "node" && d.id) {
      if (!d.moved) setSel((s) => (s === d.id ? null : d.id!));
      else localStorage.setItem("rkf-layout", JSON.stringify(pos));
    } else if (!d.moved) setSel(null);
  };

  const edges = NODES.slice(0, -1).map((n, i) => ({ from: n.id, to: NODES[i + 1].id }));

  return (
    <div style={{ position: "relative" }}>
      <div
        ref={host}
        className="clay"
        onPointerDown={(e) => down(e)}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        style={{
          position: "relative", height: CANVAS_H * scale + 40, overflow: "hidden", cursor: drag.current?.kind === "pan" ? "grabbing" : "grab", touchAction: "none", userSelect: "none",
          backgroundImage: "radial-gradient(rgba(11,18,32,.13) 1px, transparent 1.2px)",
          backgroundSize: `${22 * scale}px ${22 * scale}px`, backgroundPosition: `${pan.x * scale}px ${pan.y * scale}px`,
        }}
      >
        <div style={{ position: "absolute", left: 20, top: 20, transform: `translate(${pan.x * scale}px, ${pan.y * scale}px) scale(${scale})`, transformOrigin: "0 0", width: CANVAS_W, height: CANVAS_H }}>
          <svg width={CANVAS_W} height={CANVAS_H + 160} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
            <defs>
              <linearGradient id="wire" x1="0" x2="1"><stop offset="0" stopColor="#14b8c8" /><stop offset="1" stopColor="#4f7cff" /></linearGradient>
            </defs>
            {edges.map(({ from, to }) => {
              const d = wire(pos[from], pos[to]);
              const lit = states[from] === "done";
              const flowing = states[to] === "working" || (states[to] === "waiting" && states[from] === "done");
              return (
                <g key={from}>
                  <path d={d} fill="none" stroke={lit ? "url(#wire)" : "rgba(11,18,32,.18)"} strokeWidth={lit ? 2.4 : 1.6} strokeDasharray={lit ? undefined : "5 6"} />
                  {flowing && [0, 0.5].map((b) => (
                    <circle key={b} r={5} fill="#14b8c8" style={{ filter: "drop-shadow(0 0 6px #14b8c8)" }}>
                      <animateMotion dur="1.4s" begin={`${b * 1.4}s`} repeatCount="indefinite" path={d} />
                    </circle>
                  ))}
                  <text x={(pos[from].x + W + pos[to].x) / 2} y={(pos[from].y + pos[to].y) / 2 + H / 2 - 8} textAnchor="middle" fontSize="10" fill="#8a94a6" fontFamily="var(--font-mono)">needs</text>
                </g>
              );
            })}
            {caught && (
              <g>
                <path d={loop(pos.check, pos.plan)} fill="none" stroke="#e5484d" strokeWidth={2} strokeDasharray="6 6">
                  <animate attributeName="stroke-dashoffset" from="24" to="0" dur="1s" repeatCount="indefinite" />
                </path>
                <text x={(pos.check.x + pos.plan.x) / 2 + W / 2} y={Math.max(pos.check.y, pos.plan.y) + H + 56} textAnchor="middle" fontSize="11" fill="#e5484d" stroke="#f7f8fc" strokeWidth={4} paintOrder="stroke" fontFamily="var(--font-mono)">rejected → reasons sent back → fixed</text>
              </g>
            )}
          </svg>

          {NODES.map((n) => {
            const st = states[n.id];
            const c = TONE[st];
            const live = st === "working" || st === "waiting";
            return (
              <div
                key={n.id}
                onPointerDown={(e) => down(e, n.id)}
                style={{
                  position: "absolute", left: pos[n.id].x, top: pos[n.id].y, width: W, height: H, borderRadius: 18, padding: "12px 14px",
                  background: "rgba(255,255,255,.88)", backdropFilter: "blur(12px)", cursor: "pointer",
                  boxShadow: `0 0 0 ${sel === n.id ? 2 : 1.2}px ${sel === n.id ? "#0b1220" : c + (st === "idle" ? "55" : "aa")}, 0 18px 36px -20px rgba(30,60,110,.55)`,
                  transition: drag.current?.id === n.id ? "none" : "box-shadow .25s",
                }}
              >
                {live && <div style={{ position: "absolute", inset: -5, borderRadius: 22, border: `1.5px solid ${c}`, animation: "ring 1.4s ease-out infinite", pointerEvents: "none" }} />}
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 11, display: "grid", placeItems: "center", color: st === "idle" ? "#8a94a6" : "#fff", background: st === "idle" ? "rgba(11,18,32,.05)" : `linear-gradient(145deg, ${c}, ${c}cc)`, transition: "all .3s" }}>
                    <Icon name={n.icon} size={18} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-.02em", whiteSpace: "nowrap" }}>{n.name}</div>
                    <div className="mono" style={{ fontSize: 10, color: "#8a94a6", whiteSpace: "nowrap" }}>{n.job}</div>
                  </div>
                </div>
                <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: st === "idle" ? "#8a94a6" : "var(--ink-2)" }}>
                  <span className="dot" style={{ background: c }} />
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{summary(kit, n.id)}</span>
                </div>
                {/* ports */}
                {n.id !== "intake" && <div style={{ position: "absolute", left: -6, top: H / 2 - 6, width: 12, height: 12, borderRadius: "50%", background: "#fff", boxShadow: `0 0 0 2px ${c}` }} />}
                {n.id !== "patient" && <div style={{ position: "absolute", right: -6, top: H / 2 - 6, width: 12, height: 12, borderRadius: "50%", background: c, boxShadow: "0 0 0 2px #fff" }} />}
              </div>
            );
          })}
        </div>

        <div style={{ position: "absolute", left: 16, bottom: 12, display: "flex", gap: 8, alignItems: "center" }} onPointerDown={(e) => e.stopPropagation()}>
          <button className="btn sm" onClick={() => { setPos(DEFAULT); setPan({ x: 0, y: 0 }); localStorage.removeItem("rkf-layout"); }}>Reset layout</button>
          <span className="mono muted" style={{ fontSize: 11 }}>drag nodes · drag canvas to pan · click a node to inspect</span>
        </div>
      </div>

      {sel && (
        <div style={{ position: "absolute", right: 12, top: 12, bottom: 12, width: 340, zIndex: 5, display: "flex" }}>
          <Inspector id={sel} kit={kit} onClose={() => setSel(null)} onApprove={onApprove} busy={busy} qr={qr} />
        </div>
      )}
    </div>
  );
}

function Inspector({ id, kit, onClose, onApprove, busy, qr }: { id: string; kit: Kit | null; onClose: () => void; onApprove: () => void; busy: boolean; qr: string | null }) {
  const n = NODES.find((x) => x.id === id)!;
  const tasks = (kit?.tasks ?? []).filter((t: Kit) => t.step === id);
  const posts = (kit?.timeline ?? []).filter((t: Kit) => (id === "intake" ? t.kind === "rx" : id === "approve" ? t.who === "therapist" : t.who === ({ plan: "planner", illustrate: "illustrator", design: "designer", check: "safety-checker" } as Record<string, string>)[id]));
  return (
    <div className="clay fade-in" style={{ padding: 20, overflow: "auto", width: "100%", background: "rgba(255,255,255,.86)", boxShadow: "0 0 0 1px rgba(11,18,32,.08), 0 30px 60px -24px rgba(30,60,110,.5)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div className="eyebrow">{n.job}</div>
          <div className="serif" style={{ fontSize: 30, marginTop: 4 }}>{n.name}</div>
        </div>
        <button className="btn sm" onClick={onClose} aria-label="Close">✕</button>
      </div>
      {!kit && <p className="muted">Start a kit to see this agent&apos;s output.</p>}
      {kit && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12, fontSize: 13 }}>
          {id === "intake" && kit.prescription.exercises.map((e: Kit) => (
            <Row key={e.name} a={e.name} b={`${e.sets} × ${e.reps ?? (e.holdSeconds ? e.holdSeconds + "s" : e.minutes ? e.minutes + " min" : e.words?.length + " words")} · ${e.frequency}${e.side ? " · " + e.side : ""}`} />
          ))}
          {id === "plan" && kit.exercises.map((e: Kit) => (
            <div key={e.id} style={{ padding: 10, borderRadius: 12, background: "rgba(255,255,255,.6)" }}>
              <b style={{ fontWeight: 600 }}>{e.plainName}</b> <span className="muted">· {e.dose}</span>
              <ol style={{ margin: "6px 0 0", paddingLeft: 18, color: "var(--ink-2)" }}>{e.steps.map((s: string) => <li key={s}>{s}</li>)}</ol>
              {e.local && <div className="muted" style={{ marginTop: 6, display: "flex", gap: 6 }}><Icon name="globe" size={14} /> {e.local.plainName}: {e.local.steps.join(" ")}</div>}
            </div>
          ))}
          {id === "illustrate" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {kit.exercises.map((e: Kit) => e.artUrl && (
                <div key={e.id}><img src={e.artUrl} alt={e.plainName} style={{ width: "100%", borderRadius: 12 }} /><div className="muted" style={{ fontSize: 11, marginTop: 4 }}>{e.plainName} · {e.artKind}</div></div>
              ))}
            </div>
          )}
          {id === "design" && kit.design && (
            <>
              <div className="mono muted" style={{ fontSize: 11 }}>{kit.design.pages.join(" · ")} · v{kit.design.version}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4 }}>
                {kit.design.schedule.map((d: Kit) => (
                  <div key={d.day} style={{ textAlign: "center", padding: "8px 2px", borderRadius: 10, background: "rgba(255,255,255,.7)" }}>
                    <div className="mono" style={{ fontSize: 10 }}>{d.day}</div>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{d.exerciseIds.length}</div>
                  </div>
                ))}
              </div>
              <a className="btn sm" href={kit.icsUrl}><Icon name="calendar" size={14} /> Calendar file</a>
            </>
          )}
          {id === "check" && kit.check?.rows.map((r: Kit) => (
            <Row key={r.id} a={`${r.pass ? "✓" : "✗"} ${r.exercise !== "—" ? r.exercise + " · " : ""}${r.name}`} b={r.detail} bad={!r.pass} />
          ))}
          {id === "approve" && (
            <>
              <p style={{ margin: 0, color: "var(--ink-2)" }}>{kit.approval ? `Approved by ${kit.approval.by}.` : kit.status === "awaiting_approval" ? "Every check passed. The Board task is blocked until you approve." : "Waits for the safety check to pass."}</p>
              <button className="btn ink" disabled={busy || kit.status !== "awaiting_approval"} onClick={onApprove}><Icon name="approve" size={15} /> Approve &amp; publish</button>
            </>
          )}
          {id === "patient" && (
            <>
              {qr && <img src={qr} alt="QR code to the patient's kit" style={{ width: 160, borderRadius: 12 }} />}
              <a className="btn sm" href={`/kit/${kit.id}`} target="_blank" rel="noreferrer"><Icon name="phone" size={14} /> Open patient page</a>
            </>
          )}
          {tasks.length > 0 && (
            <div style={{ marginTop: 6 }}>
              <div className="eyebrow">Board tasks</div>
              {tasks.map((t: Kit) => <Row key={t.id} a={`#${t.id} · ${t.state}`} b={t.result ?? t.reason ?? ""} bad={t.state === "failed"} />)}
            </div>
          )}
          {posts.length > 0 && (
            <div>
              <div className="eyebrow">Posts in the kit thread</div>
              {posts.slice(-4).map((p: Kit, i: number) => <Row key={i} a={p.text} b={new Date(p.at).toLocaleTimeString()} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Row({ a, b, bad }: { a: string; b: string; bad?: boolean }) {
  return (
    <div style={{ padding: "8px 10px", borderRadius: 12, background: bad ? "rgba(229,72,77,.07)" : "rgba(255,255,255,.6)", marginTop: 4 }}>
      <div style={{ fontWeight: 500, color: bad ? "var(--red)" : undefined }}>{a}</div>
      {b && <div className="muted" style={{ fontSize: 12 }}>{b}</div>}
    </div>
  );
}
