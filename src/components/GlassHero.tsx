"use client";
// Live 3D: an iridescent glass knot with orbiting glass capsules. three.js, no external assets.
import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function GlassHero({ height = 520 }: { height?: number | string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    // A tiny "light studio" for reflections: dark floor-to-sky gradient plus colored softboxes.
    // Contrast in the environment is what makes glass read as glass on a white page.
    const studio = new THREE.Scene();
    const gc = document.createElement("canvas");
    gc.width = 16; gc.height = 256;
    const gg = gc.getContext("2d")!;
    const sky = gg.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0, "#ffffff"); sky.addColorStop(0.45, "#cfdcf2"); sky.addColorStop(0.62, "#3a4a6b"); sky.addColorStop(1, "#0b1220");
    gg.fillStyle = sky; gg.fillRect(0, 0, 16, 256);
    const skyTex = new THREE.CanvasTexture(gc);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    studio.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 32), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })));
    const box = (color: string, intensity: number, pos: [number, number, number], w: number, h: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      studio.add(m);
    };
    box("#ffffff", 4, [0, 8, 4], 10, 4);
    box("#4f7cff", 3, [-9, 1, 2], 4, 8);
    box("#14b8c8", 3, [9, 0, 3], 4, 8);
    box("#a78bfa", 3, [0, -2, -9], 8, 4);
    box("#ffd6a8", 2, [4, 3, 9], 3, 3);
    scene.environment = pmrem.fromScene(studio, 0.02).texture;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 8);

    // Soft colored lights behind the glass so the refraction has color to bend.
    const back = new THREE.Group();
    // Soft glows: a radial-gradient sprite, so the backdrop reads as light, not as solid balls.
    const glowTex = (color: string) => {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const g = c.getContext("2d")!;
      const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0, color);
      grd.addColorStop(0.45, color + "aa");
      grd.addColorStop(1, color + "00");
      g.fillStyle = grd;
      g.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const blob = (color: string, x: number, y: number, z: number, r: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 3, r * 3), new THREE.MeshBasicMaterial({ map: glowTex(color), transparent: true, depthWrite: false }));
      m.position.set(x, y, z);
      back.add(m);
      return m;
    };
    const b1 = blob("#22c3d3", -1.2, 0.9, -3.2, 1.25);
    const b2 = blob("#7c6cf0", 1.5, -0.6, -3.6, 1.45);
    const b3 = blob("#4f7cff", 0.2, -1.6, -3.0, 0.9);
    scene.add(back);

    const glass = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      metalness: 0,
      roughness: 0.04,
      transmission: 1,
      thickness: 1.8,
      ior: 1.5,
      dispersion: 4,
      iridescence: 1,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [120, 520],
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.6,
      specularIntensity: 1,
      attenuationColor: new THREE.Color("#bcd3ff"),
      attenuationDistance: 1.7,
    });

    const group = new THREE.Group();
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.05, 0.34, 360, 64, 2, 3), glass);
    group.add(knot);

    // Glass capsules orbiting, like pills / steps of the plan.
    const caps: THREE.Mesh[] = [];
    const capGeo = new THREE.CapsuleGeometry(0.13, 0.32, 8, 24);
    for (let i = 0; i < 5; i++) {
      const c = new THREE.Mesh(capGeo, glass);
      caps.push(c);
      group.add(c);
    }
    scene.add(group);

    const key = new THREE.DirectionalLight("#ffffff", 1.4);
    key.position.set(3, 4, 5);
    scene.add(key, new THREE.AmbientLight("#ffffff", 0.35));

    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);

    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 0.6;
    };
    window.addEventListener("pointermove", onMove);

    // Drag to spin, with inertia.
    const spin = { vx: 0, vy: 0, dragging: false, lx: 0, ly: 0, rx: 0, ry: 0 };
    const cvs = renderer.domElement;
    cvs.style.cursor = "grab";
    cvs.style.touchAction = "none";
    const pd = (e: PointerEvent) => { spin.dragging = true; spin.lx = e.clientX; spin.ly = e.clientY; cvs.setPointerCapture(e.pointerId); cvs.style.cursor = "grabbing"; };
    const pm = (e: PointerEvent) => {
      if (!spin.dragging) return;
      spin.vy = (e.clientX - spin.lx) * 0.006; spin.vx = (e.clientY - spin.ly) * 0.006;
      spin.lx = e.clientX; spin.ly = e.clientY;
    };
    const pu = () => { spin.dragging = false; cvs.style.cursor = "grab"; };
    cvs.addEventListener("pointerdown", pd);
    cvs.addEventListener("pointermove", pm);
    cvs.addEventListener("pointerup", pu);
    cvs.addEventListener("pointercancel", pu);

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      const t = clock.getElapsedTime();
      const s = reduce ? 0 : 1;
      spin.rx += spin.vx; spin.ry += spin.vy;
      if (!spin.dragging) { spin.vx *= 0.95; spin.vy *= 0.95; }
      knot.rotation.x = 0.35 + t * 0.12 * s + spin.rx;
      knot.rotation.y = t * 0.18 * s + spin.ry;
      group.rotation.y += (target.x - group.rotation.y) * 0.04;
      group.rotation.x += (target.y - group.rotation.x) * 0.04;
      caps.forEach((c, i) => {
        const a = t * 0.35 * s + (i / caps.length) * Math.PI * 2;
        c.position.set(Math.cos(a) * 2.25, Math.sin(a * 1.3) * 0.55 + (i % 2 ? 0.25 : -0.25), Math.sin(a) * 1.1);
        c.rotation.set(a * 0.8, a, 0.6);
      });
      b1.position.y = 0.9 + Math.sin(t * 0.6) * 0.25 * s;
      b2.position.x = 1.5 + Math.cos(t * 0.5) * 0.3 * s;
      b3.position.x = 0.2 + Math.sin(t * 0.4) * 0.4 * s;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      renderer.dispose();
      pmrem.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={host} aria-hidden style={{ width: "100%", height, position: "relative" }} />;
}
