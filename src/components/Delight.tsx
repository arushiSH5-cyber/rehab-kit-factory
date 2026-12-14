"use client";
// The interactive layer on every page: a glowing pointer trail, a soft glass "tick" on every press,
// a ripple where you touch, and 3D tilt on any element with the class "tilt".
import { useEffect, useRef } from "react";

let ctx: AudioContext | null = null;
let muted = false;
export function setMuted(m: boolean) { muted = m; }
export function tick(kind: "tap" | "ok" = "tap") {
  if (muted || typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    const now = ctx.currentTime;
    const notes = kind === "ok" ? [880, 1175, 1568] : [1320];
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, now + i * 0.07);
      o.frequency.exponentialRampToValueAtTime(f * 1.5, now + i * 0.07 + 0.08);
      g.gain.setValueAtTime(0.0001, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(kind === "ok" ? 0.07 : 0.05, now + i * 0.07 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.22);
      o.connect(g).connect(ctx!.destination);
      o.start(now + i * 0.07);
      o.stop(now + i * 0.07 + 0.25);
    });
  } catch {}
}

export default function Delight() {
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = cv.current!;
    const g = c.getContext("2d")!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const fit = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; };
    fit();
    addEventListener("resize", fit);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    type P = { x: number; y: number; life: number; hue: number; r: number };
    const pts: P[] = [];
    let hue = 185;
    const move = (e: PointerEvent) => {
      if (reduce) return;
      hue = 185 + ((hue - 185 + 0.8) % 75);
      pts.push({ x: e.clientX, y: e.clientY, life: 1, hue, r: e.pointerType === "touch" ? 9 : 6 });
      if (pts.length > 70) pts.shift();
      // 3D tilt
      const t = (e.target as HTMLElement)?.closest?.(".tilt") as HTMLElement | null;
      document.querySelectorAll<HTMLElement>(".tilt[data-tilting]").forEach((el) => { if (el !== t) { el.style.transform = ""; delete el.dataset.tilting; } });
      if (t) {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        t.dataset.tilting = "1";
        t.style.transform = `perspective(700px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg) translateY(-3px)`;
        t.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
        t.style.setProperty("--my", `${(py + 0.5) * 100}%`);
      }
    };
    const down = (e: PointerEvent) => {
      const el = (e.target as HTMLElement)?.closest?.("button, a, .tilt, [role=button]");
      if (!el || (el as HTMLButtonElement).disabled) return;
      tick();
      const r = document.createElement("div");
      r.className = "touch-ripple";
      r.style.left = e.clientX + "px";
      r.style.top = e.clientY + "px";
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 650);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        pts.push({ x: e.clientX + Math.cos(a) * 4, y: e.clientY + Math.sin(a) * 4, life: 1, hue: 190 + i * 8, r: 4 });
      }
    };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down, { passive: true });

    let raf = 0;
    const loop = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.globalCompositeOperation = "lighter";
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        p.life -= 0.035;
        if (p.life <= 0) { pts.splice(i, 1); continue; }
        const rad = p.r * (0.4 + p.life);
        const grad = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 2.4);
        grad.addColorStop(0, `hsla(${p.hue}, 90%, 62%, ${0.5 * p.life})`);
        grad.addColorStop(1, `hsla(${p.hue}, 90%, 62%, 0)`);
        g.fillStyle = grad;
        g.beginPath();
        g.arc(p.x, p.y, rad * 2.4, 0, Math.PI * 2);
        g.fill();
      }
      g.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", fit);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
    };
  }, []);

  return <canvas ref={cv} aria-hidden style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", pointerEvents: "none", zIndex: 9999 }} />;
}
