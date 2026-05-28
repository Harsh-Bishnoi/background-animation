"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const N    = 7000;
const BG_N = 180;

const COLORS = [0xf5c518, 0xffa500, 0x9b5de5, 0x00d4ff, 0xffffff, 0x4ade80];
const SECTION_X = [1.3, -1.3, 0.0, 0.0, 0.0];

// ── BRAIN ─────────────────────────────────────────────────────────────────────
function genBrain(): Float32Array {
  const pos = new Float32Array(N * 3);

  // More accurate brain SDF — wider, two-lobe shape
  function brainSDF(x: number, y: number): number {
    // Right lobe
    const r1x = x - 0.55, r1y = y - 0.10;
    const d1 = Math.sqrt((r1x / 1.05) ** 2 + (r1y / 0.92) ** 2);
    // Left lobe
    const r2x = x + 0.55, r2y = y - 0.10;
    const d2 = Math.sqrt((r2x / 1.05) ** 2 + (r2y / 0.92) ** 2);
    // Bottom stem / brainstem
    const stemD = Math.sqrt((x / 0.28) ** 2 + ((y + 1.0) / 0.22) ** 2);
    // Union of lobes + slight bottom flatten
    const lobes = Math.min(d1, d2);
    // Flatten bottom slightly
    const flatBottom = y < -0.55 ? (lobes + (y + 0.55) * 0.6) : lobes;
    return 1.0 - Math.min(flatBottom, stemD > 1 ? 999 : stemD);
  }

  // Gyri folds on the surface
  function gyri(x: number, y: number): number {
    return (
      Math.sin(x * 5.2 + y * 3.8) * 0.09 +
      Math.sin(y * 7.1 + x * 2.4) * 0.07 +
      Math.sin((x - y) * 9.5)      * 0.04 +
      Math.sin(x * 12.3 + y * 6.1) * 0.025
    );
  }

  // Midline fissure — sparse strip down centre
  function inFissure(x: number, y: number): boolean {
    return Math.abs(x) < 0.09 && y > -0.3;
  }

  let filled = 0, attempts = 0;
  while (filled < N && attempts < N * 120) {
    attempts++;
    const x = (Math.random() - 0.5) * 3.6;
    const y = (Math.random() - 0.5) * 2.8;

    const d = brainSDF(x, y);
    if (d < 0) continue;
    if (inFissure(x, y) && Math.random() > 0.12) continue;

    const g = gyri(x, y);
    const onEdge  = d < 0.10;
    const onGyri  = Math.abs(g) > 0.048;
    const midBand = d >= 0.10 && d < 0.36;

    let accept: boolean;
    if (onEdge)       accept = true;
    else if (onGyri)  accept = Math.random() < 0.72;
    else if (midBand) accept = Math.random() < 0.40;
    else              accept = Math.random() < 0.14;

    if (!accept) continue;

    pos[filled * 3]     = x + g * 0.10;
    pos[filled * 3 + 1] = y + g * 0.07;
    pos[filled * 3 + 2] = (Math.random() - 0.5) * 0.45 + g * 0.25;
    filled++;
  }

  for (let i = filled; i < N; i++) {
    pos[i * 3]     = pos[(filled - 1) * 3];
    pos[i * 3 + 1] = pos[(filled - 1) * 3 + 1];
    pos[i * 3 + 2] = pos[(filled - 1) * 3 + 2];
  }
  return pos;
}

// ── TORUS ─────────────────────────────────────────────────────────────────────
function genTorus(): Float32Array {
  const pos = new Float32Array(N * 3);
  const R = 1.6, r = 0.55;
  for (let i = 0; i < N; i++) {
    const u = (i / N) * Math.PI * 2;
    const v = (i * 2.39996) % (Math.PI * 2);
    pos[i * 3]     = (R + r * Math.cos(v)) * Math.cos(u);
    pos[i * 3 + 1] = r * Math.sin(v);
    pos[i * 3 + 2] = (R + r * Math.cos(v)) * Math.sin(u);
  }
  return pos;
}

// ── BULB ──────────────────────────────────────────────────────────────────────
function genBulb(): Float32Array {
  const pos = new Float32Array(N * 3);

  // Scale everything down so it fits on screen
  const SCALE = 0.72;

  let filled = 0, attempts = 0;
  while (filled < N && attempts < N * 120) {
    attempts++;
    const x = (Math.random() - 0.5) * 2.8;
    const y = (Math.random() - 0.5) * 4.2;

    // Scaled helpers
    const xs = x / SCALE, ys = y / SCALE;

    // Glass bulb — large rounded top sphere
    const inGlass = (): boolean => {
      const cy = 0.72, rg = 1.18;
      return Math.sqrt(xs * xs + (ys - cy) * (ys - cy)) < rg && ys > -0.05;
    };

    // Neck — slightly tapered tube
    const inNeck = (): boolean => {
      const w = 0.30 + (ys + 0.28) * 0.10;
      return Math.abs(xs) < w && ys >= -0.42 && ys <= -0.05;
    };

    // Base — threaded screw (wider)
    const inBase = (): boolean => {
      const w = 0.46;
      const thread = Math.sin(ys * 16) * 0.045;
      return Math.abs(xs - thread) < w && ys >= -1.48 && ys < -0.42;
    };

    // Filament coil inside glass
    const inFilament = (): boolean => {
      if (ys < 0.15 || ys > 1.10) return false;
      const coil = Math.sin(ys * 14) * 0.20;
      return Math.abs(xs - coil) < 0.065;
    };

    if (!inGlass() && !inNeck() && !inBase() && !inFilament()) continue;

    // Keep glass mostly hollow (edge dense)
    if (inGlass()) {
      const distFromCenter = Math.sqrt(xs * xs + (ys - 0.72) * (ys - 0.72));
      if (distFromCenter < 0.85 && !inFilament() && Math.random() > 0.22) continue;
    }

    pos[filled * 3]     = (x + (Math.random() - 0.5) * 0.035) * SCALE;
    pos[filled * 3 + 1] = (y + (Math.random() - 0.5) * 0.035) * SCALE;
    pos[filled * 3 + 2] = (Math.random() - 0.5) * 0.30 * SCALE;
    filled++;
  }

  for (let i = filled; i < N; i++) {
    pos[i * 3]     = pos[(filled - 1) * 3];
    pos[i * 3 + 1] = pos[(filled - 1) * 3 + 1];
    pos[i * 3 + 2] = pos[(filled - 1) * 3 + 2];
  }
  return pos;
}

// ── SPREAD ────────────────────────────────────────────────────────────────────
function genSpread(): Float32Array {
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3]     = (Math.random() - 0.5) * 12;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 3;
  }
  return pos;
}

// ── LOGO D ────────────────────────────────────────────────────────────────────
function genD(): Float32Array {
  const pos = new Float32Array(N * 3);
  const barW = 0.38, barH = 2.8;
  const arcR = 1.32, arcInner = arcR - 0.40;
  const cx = barW;
  let filled = 0, attempts = 0;
  while (filled < N && attempts < N * 50) {
    attempts++;
    const x = (Math.random() - 0.1) * (arcR + barW + 0.2) * 1.1;
    const y = (Math.random() - 0.5) * (barH + 0.2);
    const inBar = x >= -barW * 0.5 && x <= barW && Math.abs(y) <= barH / 2;
    const dx = x - cx;
    const r2 = dx * dx + y * y;
    const inArc = dx >= 0 && r2 <= arcR * arcR && r2 >= arcInner * arcInner
      && Math.abs(y) <= barH / 2 * 0.96;
    if (inBar || inArc) {
      pos[filled * 3]     = x + (Math.random() - 0.5) * 0.04;
      pos[filled * 3 + 1] = y + (Math.random() - 0.5) * 0.04;
      pos[filled * 3 + 2] = (Math.random() - 0.5) * 0.18;
      filled++;
    }
  }
  for (let i = filled; i < N; i++) {
    pos[i * 3]     = pos[(filled - 1) * 3];
    pos[i * 3 + 1] = pos[(filled - 1) * 3 + 1];
    pos[i * 3 + 2] = pos[(filled - 1) * 3 + 2];
  }
  return pos;
}

// ── BRAIN COLORS — yellow edge, mixed interior (matching image 2) ─────────────
function makeBrainColors(pos: Float32Array): Float32Array {
  const buf = new Float32Array(N * 3);
  // Find per-point radius from centre
  let maxR = 0;
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt(pos[i * 3] ** 2 + pos[i * 3 + 1] ** 2);
    if (r > maxR) maxR = r;
  }
  for (let i = 0; i < N; i++) {
    const r   = Math.sqrt(pos[i * 3] ** 2 + pos[i * 3 + 1] ** 2) / maxR;
    const rnd = Math.random();
    let hex: number;
    // Outer ring — heavy yellow/orange (matches image: bright yellow border)
    if (r > 0.80) {
      hex = rnd < 0.70 ? 0xf5c518 : rnd < 0.88 ? 0xffa500 : 0xffffff;
    } else if (r > 0.55) {
      // Mid ring — yellow mix with purple/cyan/white
      hex = rnd < 0.35 ? 0xf5c518
          : rnd < 0.52 ? 0x9b5de5
          : rnd < 0.68 ? 0x00d4ff
          : rnd < 0.84 ? 0xffffff
          : 0xffa500;
    } else {
      // Inner core — cyan/purple/white dominant, sparse yellow
      hex = rnd < 0.30 ? 0x9b5de5
          : rnd < 0.55 ? 0x00d4ff
          : rnd < 0.72 ? 0xffffff
          : rnd < 0.86 ? 0xf5c518
          : 0x4ade80;
    }
    const c = new THREE.Color(hex);
    buf[i * 3] = c.r; buf[i * 3 + 1] = c.g; buf[i * 3 + 2] = c.b;
  }
  return buf;
}

// ── BULB COLORS — yellow top, purple/cyan/green bottom (matching image 1) ────
function makeBulbColors(pos: Float32Array): Float32Array {
  const buf = new Float32Array(N * 3);
  // Find y range
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < N; i++) {
    const y = pos[i * 3 + 1];
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const rangeY = maxY - minY;
  for (let i = 0; i < N; i++) {
    const t   = (pos[i * 3 + 1] - minY) / rangeY; // 0=bottom, 1=top
    const rnd = Math.random();
    let hex: number;
    if (t > 0.72) {
      // Top — yellow/orange/white (glass top)
      hex = rnd < 0.62 ? 0xf5c518 : rnd < 0.82 ? 0xffa500 : 0xffffff;
    } else if (t > 0.42) {
      // Mid glass — white/light yellow fading
      hex = rnd < 0.50 ? 0xffffff : rnd < 0.72 ? 0xf5c518 : rnd < 0.88 ? 0xffa500 : 0xdddddd;
    } else if (t > 0.18) {
      // Lower glass / neck — purple bleeding in
      hex = rnd < 0.42 ? 0x9b5de5 : rnd < 0.65 ? 0xffffff : rnd < 0.80 ? 0x00d4ff : 0xf5c518;
    } else {
      // Base / bottom — purple, cyan, green mix
      hex = rnd < 0.34 ? 0x9b5de5
          : rnd < 0.55 ? 0x00d4ff
          : rnd < 0.72 ? 0x4ade80
          : rnd < 0.86 ? 0xffa500
          : 0xffffff;
    }
    const c = new THREE.Color(hex);
    buf[i * 3] = c.r; buf[i * 3 + 1] = c.g; buf[i * 3 + 2] = c.b;
  }
  return buf;
}

// ── Background triangle ───────────────────────────────────────────────────────
function makeTriangle(size: number, color: THREE.ColorRepresentation): THREE.LineLoop {
  const h = (Math.sqrt(3) / 2) * size;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(
    [0, h * 0.667, 0, -size / 2, -h * 0.333, 0, size / 2, -h * 0.333, 0], 3
  ));
  return new THREE.LineLoop(geo, new THREE.LineBasicMaterial({
    color, transparent: true, opacity: 0.65,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
}

// ── COMPONENT ─────────────────────────────────────────────────────────────────
export default function ParticleBrain() {
  const mountRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(0);
  const mouseNDC  = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const W = window.innerWidth, H = window.innerHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    container.appendChild(renderer.domElement);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 1000);
    camera.position.set(0, 0, 3.5);

    const brainPos  = genBrain();
    const torusPos  = genTorus();
    const bulbPos   = genBulb();
    const spreadPos = genSpread();
    const logoPos   = genD();
    const shapes    = [brainPos, torusPos, bulbPos, spreadPos, logoPos];
    const NS        = shapes.length;

    const workPos       = new Float32Array(brainPos);
    const phases        = new Float32Array(N).map(() => Math.random() * Math.PI * 2);
    const brainColors   = makeBrainColors(brainPos);
    const bulbColors    = makeBulbColors(bulbPos);

    // Generic colors for torus/spread/logo
    const genericColors = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const c = new THREE.Color(COLORS[Math.floor(Math.random() * COLORS.length)]);
      genericColors[i * 3] = c.r; genericColors[i * 3 + 1] = c.g; genericColors[i * 3 + 2] = c.b;
    }
    const colorBuf = new Float32Array(brainColors);

    // Triangle sprite texture
    const tc = document.createElement("canvas");
    tc.width = tc.height = 32;
    const ctx2 = tc.getContext("2d")!;
    ctx2.strokeStyle = "#fff"; ctx2.lineWidth = 2.2;
    ctx2.beginPath(); ctx2.moveTo(16, 2); ctx2.lineTo(2, 30); ctx2.lineTo(30, 30);
    ctx2.closePath(); ctx2.stroke();
    const tex = new THREE.CanvasTexture(tc);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(workPos, 3));
    geo.setAttribute("color",    new THREE.BufferAttribute(colorBuf, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.065, map: tex, vertexColors: true,
      transparent: true, opacity: 0.97,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
    });

    const pts = new THREE.Points(geo, mat);
    pts.position.x = SECTION_X[0];
    scene.add(pts);

    type BgTri = { mesh: THREE.LineLoop; vx: number; vy: number; rs: number; fo: number };
    const bgTris: BgTri[] = [];
    for (let i = 0; i < BG_N; i++) {
      const sz  = 0.08 + Math.random() * 0.38;
      const tri = makeTriangle(sz, COLORS[Math.floor(Math.random() * COLORS.length)]);
      tri.position.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 11,
        -0.5 - Math.random() * 3.5
      );
      tri.rotation.z = Math.random() * Math.PI * 2;
      bgTris.push({
        mesh: tri,
        vx: (Math.random() - 0.5) * 0.005,
        vy: (Math.random() - 0.5) * 0.004,
        rs: (Math.random() - 0.5) * 0.009,
        fo: Math.random() * Math.PI * 2,
      });
      scene.add(tri);
    }

    const onMouse = (e: MouseEvent) => {
      mouseNDC.current.x =  (e.clientX / window.innerWidth)  * 2 - 1;
      mouseNDC.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onScroll = () => {
      const total = document.body.scrollHeight - window.innerHeight;
      scrollRef.current = total > 0 ? (window.scrollY / total) * (NS - 1) : 0;
    };
    const onResize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    window.addEventListener("mousemove", onMouse);
    window.addEventListener("scroll",    onScroll, { passive: true });
    window.addEventListener("resize",    onResize);

    const mouseWorld = new THREE.Vector3();
    const raycaster  = new THREE.Raycaster();
    const mousePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    function updateMouseWorld() {
      raycaster.setFromCamera(mouseNDC.current as THREE.Vector2, camera);
      raycaster.ray.intersectPlane(mousePlane, mouseWorld);
      mouseWorld.x -= pts.position.x;
    }

    let frame = 0, rafId: number;
    let lerpP = 0, lerpX = SECTION_X[0];
    const MOUSE_R = 0.9, MOUSE_STR = 0.32;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      frame++;
      const t = frame * 0.005;

      lerpP += (scrollRef.current - lerpP) * 0.035;
      const fi    = Math.min(Math.floor(lerpP), NS - 1);
      const ti    = Math.min(fi + 1, NS - 1);
      const alpha = lerpP - fi;
      const from  = shapes[fi], to = shapes[ti];

      const xFi     = Math.min(Math.floor(lerpP), NS - 1);
      const xTi     = Math.min(xFi + 1, NS - 1);
      const xA      = lerpP - xFi;
      const targetX = SECTION_X[xFi] * (1 - xA) + SECTION_X[xTi] * xA;
      lerpX += (targetX - lerpX) * 0.04;
      pts.position.x = lerpX;

      // Color blending: brain→generic for shapes 0→1, bulb colors for shape 2
      const colAttr = geo.attributes.color as THREE.BufferAttribute;

      // Determine which color palette to blend between
      // lerpP 0=brain, 1=torus, 2=bulb, 3=spread, 4=logo
      const brainBlend = Math.max(0, 1 - lerpP);            // 1 at brain, 0 at torus+
      const bulbBlend  = Math.max(0, 1 - Math.abs(lerpP - 2)); // 1 at bulb, 0 elsewhere

      for (let i = 0; i < N; i++) {
        let r, g, b;
        if (brainBlend > 0.01 || bulbBlend > 0.01) {
          // Blend: brain → generic → bulb → generic
          const genW = Math.max(0, 1 - brainBlend - bulbBlend);
          r = brainColors[i*3]   * brainBlend + bulbColors[i*3]   * bulbBlend + genericColors[i*3]   * genW;
          g = brainColors[i*3+1] * brainBlend + bulbColors[i*3+1] * bulbBlend + genericColors[i*3+1] * genW;
          b = brainColors[i*3+2] * brainBlend + bulbColors[i*3+2] * bulbBlend + genericColors[i*3+2] * genW;
          colAttr.setXYZ(i, r, g, b);
        }
      }
      colAttr.needsUpdate = true;

      updateMouseWorld();
      const mx = mouseWorld.x, my = mouseWorld.y, mz = mouseWorld.z;

      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < N; i++) {
        const pulse = 1 + Math.sin(t * 1.5 + phases[i]) * 0.007;
        let px = (from[i * 3]     * (1 - alpha) + to[i * 3]     * alpha) * pulse;
        let py = (from[i * 3 + 1] * (1 - alpha) + to[i * 3 + 1] * alpha) * pulse;
        let pz = (from[i * 3 + 2] * (1 - alpha) + to[i * 3 + 2] * alpha) * pulse;

        const dx = px - mx, dy = py - my, dz = pz - mz;
        const dist2 = dx * dx + dy * dy + dz * dz;
        if (dist2 < MOUSE_R * MOUSE_R && dist2 > 0.0001) {
          const dist  = Math.sqrt(dist2);
          const force = (1 - dist / MOUSE_R) * MOUSE_STR;
          px += (dx / dist) * force;
          py += (dy / dist) * force;
          pz += (dz / dist) * force;
        }
        posAttr.setXYZ(i, px, py, pz);
      }
      posAttr.needsUpdate = true;

      const BX = 9.5, BY = 6.0;
      for (const bg of bgTris) {
        const m = bg.mesh;
        m.position.x += bg.vx;
        m.position.y += bg.vy;
        m.rotation.z  += bg.rs;
        if (m.position.x >  BX) m.position.x = -BX;
        if (m.position.x < -BX) m.position.x =  BX;
        if (m.position.y >  BY) m.position.y = -BY;
        if (m.position.y < -BY) m.position.y =  BY;
        (m.material as THREE.LineBasicMaterial).opacity =
          0.30 + Math.sin(t * 0.7 + bg.fo) * 0.28;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll",    onScroll);
      window.removeEventListener("resize",    onResize);
      renderer.dispose();
      if (container.contains(renderer.domElement))
        container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: "fixed", inset: 0,
        width: "100vw", height: "100vh",
        pointerEvents: "none", zIndex: 0,
      }}
    />
  );
}
