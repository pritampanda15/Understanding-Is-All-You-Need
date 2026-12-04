import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { AnimatedSceneSpec, IngestedPaper } from '../utils/paperIngest';
import { C, MONO, SANS } from './stage';

export interface PaperCanvasHandle {
  getCanvas: () => HTMLCanvasElement | null;
}

interface PaperAnimatorCanvasProps {
  paper: IngestedPaper;
  scene: AnimatedSceneSpec;
  sceneIndex: number;
  totalScenes: number;
  paused: boolean;
  progress: number; // 0..1 within current scene
  height?: number;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawEngine(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  scene: AnimatedSceneSpec,
  paper: IngestedPaper
) {
  const accent = scene.accentHex;
  const cx = w / 2;
  const cy = h / 2 + 6;
  const nodes = scene.keyNodes.length ? scene.keyNodes : ['Input', 'Method', 'Signal', 'Output'];

  // Subtle backdrop grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  const step = 36;
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 42);
    ctx.lineTo(x, h - 52);
    ctx.stroke();
  }
  for (let y = 52; y < h - 52; y += step) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(w - 20, y);
    ctx.stroke();
  }
  ctx.restore();

  const engine = scene.visualEngine;

  // 1. WAVE INTERFERENCE / CHIRP (Physics, Gravitational Waves, Quantum)
  if (engine === 'wave-interference') {
    const leftX = w * 0.22;
    const rightStart = w * 0.42;
    const rightW = w * 0.52;

    // Dual orbiting sources on left (e.g. binary merger / quantum interference)
    const orbitR = Math.min(48, h * 0.17) * (0.62 + 0.38 * Math.cos(t * 0.75));
    const ang = t * 2.6;

    for (let ring = 1; ring <= 4; ring++) {
      const rr = ((t * 36 + ring * 26) % 108) + 14;
      const alpha = Math.max(0, 1 - rr / 122) * 0.38;
      ctx.strokeStyle = accent;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(leftX, cy, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const p1x = leftX + Math.cos(ang) * orbitR;
    const p1y = cy + Math.sin(ang) * orbitR;
    const p2x = leftX - Math.cos(ang) * orbitR;
    const p2y = cy - Math.sin(ang) * orbitR;

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.stroke();

    [
      [p1x, p1y, accent, 10],
      [p2x, p2y, C.cyan, 8],
    ].forEach(([px, py, col, rad]) => {
      const grad = ctx.createRadialGradient(px as number, py as number, 1, px as number, py as number, (rad as number) * 2.4);
      grad.addColorStop(0, col as string);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px as number, py as number, (rad as number) * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px as number, py as number, (rad as number) * 0.55, 0, Math.PI * 2);
      ctx.fill();
    });

    // Live sweeping chirp / interference waveform on right
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rightStart, cy);
    ctx.lineTo(rightStart + rightW, cy);
    ctx.stroke();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const samples = 140;
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const x = rightStart + u * rightW;
      const env = Math.exp(-Math.pow((u - 0.68) / 0.34, 2));
      const freq = 5 + u * u * 26;
      const y = cy - Math.sin(u * freq * Math.PI - t * 6.5) * (h * 0.22) * (0.25 + 0.85 * env);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Secondary phase wave
    ctx.strokeStyle = 'rgba(100,210,255,0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const x = rightStart + u * rightW;
      const y = cy - Math.cos(u * 14 * Math.PI - t * 4.2) * (h * 0.11);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = C.dim;
    ctx.font = `600 10.5px ${MONO}`;
    ctx.textAlign = 'left';
    ctx.fillText(`FIELD WAVEFORM · ${nodes[0].toUpperCase()}`, rightStart, cy - h * 0.25);
    return;
  }

  // 2. MOLECULAR FOLDING / DOUBLE HELIX (Biology, Proteins, CRISPR)
  if (engine === 'molecular-fold') {
    const fold = 0.5 + 0.5 * Math.sin(t * 0.9 - 0.8); // 0 = unfolded chain, 1 = folded 3D structure
    const count = 26;
    const pts: Array<{ x: number; y: number; z: number; idx: number }> = [];

    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      // Unfolded ribbon
      const ux = (u - 0.5) * w * 0.68;
      const uy = Math.sin(u * Math.PI * 3 + t * 1.4) * 26;
      const uz = Math.cos(u * Math.PI * 3 + t * 1.4) * 18;

      // Folded 3D alpha-helix / globular knot
      const theta = u * Math.PI * 5.2 + t * 0.8;
      const r = 46 + 22 * Math.sin(u * Math.PI * 2);
      const fx = Math.cos(theta) * r * 1.35 + (u - 0.5) * 90;
      const fy = Math.sin(theta) * r * 0.72;
      const fz = Math.sin(theta * 1.5) * 45;

      const x = cx + ux * (1 - fold) + fx * fold;
      const y = cy + uy * (1 - fold) + fy * fold;
      const z = uz * (1 - fold) + fz * fold;
      pts.push({ x, y, z, idx: i });
    }

    // Hydrogen bonds when folded
    if (fold > 0.35) {
      ctx.strokeStyle = 'rgba(100,210,255,0.35)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      for (let i = 0; i < count - 5; i += 3) {
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 5].x, pts[i + 5].y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Backbone ribbon
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    // Depth-sorted residue spheres
    [...pts]
      .sort((a, b) => a.z - b.z)
      .forEach((p) => {
        const depthScale = 0.7 + ((p.z + 60) / 120) * 0.65;
        const rad = 6.2 * depthScale;
        ctx.fillStyle = p.idx % 4 === 0 ? C.cyan : p.idx % 7 === 0 ? C.orange : accent;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.arc(p.x - rad * 0.3, p.y - rad * 0.3, rad * 0.3, 0, Math.PI * 2);
        ctx.fill();
      });

    ctx.fillStyle = C.text;
    ctx.font = `600 11px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText(
      `CONFORMATION: ${Math.round(fold * 100)}% FOLDED`,
      w - 28,
      62
    );
    return;
  }

  // 3. PIPELINE FLOW (Method / Mechanism Architecture)
  if (engine === 'pipeline-flow') {
    const stageNodes = nodes.slice(0, 4);
    const n = stageNodes.length;
    const padX = 52;
    const boxW = Math.min(148, (w - padX * 2 - (n - 1) * 34) / n);
    const boxH = 68;
    const totalW = n * boxW + (n - 1) * 34;
    const startX = (w - totalW) / 2;

    // Connecting glowing wires + traveling packets
    for (let i = 0; i < n - 1; i++) {
      const x1 = startX + i * (boxW + 34) + boxW;
      const x2 = x1 + 34;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, cy);
      ctx.lineTo(x2, cy);
      ctx.stroke();

      const prog = (t * 0.85 - i * 0.25 + 4) % 1;
      const px = x1 + prog * 34;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(px, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Residual / feedback top arc
    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(startX + boxW * 0.5, cy - boxH / 2 - 4);
    ctx.quadraticCurveTo(cx, cy - boxH - 36, startX + totalW - boxW * 0.5, cy - boxH / 2 - 4);
    ctx.stroke();
    ctx.setLineDash([]);

    // Stage cards
    stageNodes.forEach((label, i) => {
      const bx = startX + i * (boxW + 34);
      const by = cy - boxH / 2;
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 - i * 0.9);

      roundRectPath(ctx, bx, by, boxW, boxH, 14);
      ctx.fillStyle = `rgba(255,255,255,${0.05 + pulse * 0.05})`;
      ctx.fill();
      ctx.strokeStyle = pulse > 0.65 ? accent : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = pulse > 0.65 ? 2 : 1.2;
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = `600 9.5px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText(`STAGE 0${i + 1}`, bx + boxW / 2, by + 23);

      ctx.fillStyle = C.text;
      ctx.font = `600 12px ${SANS}`;
      const short = label.length > 15 ? `${label.slice(0, 14)}…` : label;
      ctx.fillText(short, bx + boxW / 2, by + 44);
    });
    return;
  }

  // 4. METRIC RACE (Quantitative Breakthrough Bars)
  if (engine === 'metric-race') {
    const metrics = scene.metrics.slice(0, 4);
    const maxVal = Math.max(...metrics.map((m) => m.value), 1);
    const barLeft = w * 0.27;
    const barMaxW = w * 0.56;
    const rowGap = Math.min(42, (h - 125) / Math.max(metrics.length, 1));
    const startY = cy - ((metrics.length - 1) * rowGap) / 2;
    const ease = Math.min(1, 0.2 + 0.8 * (1 - Math.exp(-t * 1.4)));

    metrics.forEach((m, i) => {
      const y = startY + i * rowGap;
      const ratio = Math.max(0.14, m.value / maxVal) * ease;
      const bw = barMaxW * ratio;

      ctx.fillStyle = C.text;
      ctx.font = `500 11.5px ${SANS}`;
      ctx.textAlign = 'right';
      const lbl = m.label.length > 20 ? `${m.label.slice(0, 19)}…` : m.label;
      ctx.fillText(lbl, barLeft - 14, y + 4);

      roundRectPath(ctx, barLeft, y - 10, barMaxW, 20, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fill();

      roundRectPath(ctx, barLeft, y - 10, bw, 20, 10);
      ctx.fillStyle = m.isProposed ? accent : 'rgba(255,255,255,0.34)';
      ctx.fill();

      ctx.fillStyle = m.isProposed ? '#ffffff' : C.dim;
      ctx.font = `700 11.5px ${MONO}`;
      ctx.textAlign = 'left';
      ctx.fillText(
        `${m.value}${m.unit ? ' ' + m.unit : ''}`,
        barLeft + bw + 10,
        y + 4
      );
    });
    return;
  }

  // 5. NETWORK GRAPH (Force / Concept Constellation)
  if (engine === 'network-graph') {
    const graphNodes = nodes.slice(0, 6);
    const n = graphNodes.length;
    const radX = Math.min(w * 0.3, 185);
    const radY = Math.min(h * 0.27, 74);

    const coords = graphNodes.map((label, i) => {
      const a = (i / n) * Math.PI * 2 + t * 0.16;
      return {
        label,
        x: cx + Math.cos(a) * radX,
        y: cy + Math.sin(a) * radY,
      };
    });

    // Weighted edges + animated pulses
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(coords[i].x, coords[i].y);
        ctx.lineTo(coords[j].x, coords[j].y);
        ctx.stroke();

        if ((i + j) % 2 === 0) {
          const u = (t * 0.45 + (i * 0.23 + j * 0.17)) % 1;
          const px = coords[i].x + (coords[j].x - coords[i].x) * u;
          const py = coords[i].y + (coords[j].y - coords[i].y) * u;
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Center hub
    ctx.fillStyle = `${accent}30`;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 10px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(paper.year), cx, cy + 3.5);

    // Outer concept pills
    coords.forEach((pt, idx) => {
      const pillW = Math.min(116, Math.max(70, pt.label.length * 7.2 + 18));
      roundRectPath(ctx, pt.x - pillW / 2, pt.y - 14, pillW, 28, 14);
      ctx.fillStyle = idx === 0 ? accent : '#16161F';
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? '#ffffff' : `${accent}88`;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = `600 10.5px ${SANS}`;
      ctx.textAlign = 'center';
      const short = pt.label.length > 13 ? `${pt.label.slice(0, 12)}…` : pt.label;
      ctx.fillText(short, pt.x, pt.y + 4);
    });
    return;
  }

  // 6. DIFFUSION FIELD (Noise → Ordered Structure / Entropy Reduction)
  if (engine === 'diffusion-field') {
    const order = 0.5 + 0.5 * Math.sin(t * 0.95 - 0.6); // 0 = noise, 1 = structured manifold
    const num = 120;
    const radius = Math.min(w, h) * 0.25;

    for (let i = 0; i < num; i++) {
      // Deterministic pseudo-random Gaussian scatter
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const rx = ((s1 - Math.floor(s1)) - 0.5) * w * 0.72;
      const ry = ((s2 - Math.floor(s2)) - 0.5) * h * 0.56;

      // Structured spiral/manifold target
      const theta = (i / num) * Math.PI * 2 + t * 0.35;
      const ring = i % 2 === 0 ? radius : radius * 0.54;
      const tx = Math.cos(theta) * ring * 1.45;
      const ty = Math.sin(theta) * ring * 0.82;

      const x = cx + rx * (1 - order) + tx * order;
      const y = cy + ry * (1 - order) + ty * order;

      ctx.fillStyle = i % 3 === 0 ? C.cyan : i % 5 === 0 ? C.orange : accent;
      ctx.globalAlpha = 0.35 + 0.65 * order;
      ctx.beginPath();
      ctx.arc(x, y, 2.4 + order * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = C.text;
    ctx.font = `600 11px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      `NOISE → SIGNAL CONVERGENCE: ${Math.round(order * 100)}%`,
      cx,
      cy + h * 0.31
    );
    return;
  }

  // 7. ATTENTION / COUPLING MATRIX
  if (engine === 'attention-matrix') {
    const labels = nodes.slice(0, 5);
    const n = labels.length;
    const cell = Math.min(30, (h - 125) / n);
    const gridSize = n * cell;
    const gx = cx - gridSize / 2 + 24;
    const gy = cy - gridSize / 2;
    const activeRow = Math.floor(t * 1.1) % n;

    for (let r = 0; r < n; r++) {
      ctx.fillStyle = r === activeRow ? accent : C.dim;
      ctx.font = `600 10px ${MONO}`;
      ctx.textAlign = 'right';
      const lbl = labels[r].slice(0, 10);
      ctx.fillText(lbl, gx - 8, gy + r * cell + cell * 0.65);

      for (let c = 0; c < n; c++) {
        const val =
          r === c
            ? 0.92
            : 0.15 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(r * 2.1 + c * 1.7 + t * 1.2), 2);
        roundRectPath(ctx, gx + c * cell + 2, gy + r * cell + 2, cell - 4, cell - 4, 5);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.12 + val * 0.82;
        ctx.fill();
        if (r === activeRow) {
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    return;
  }

  // 8. IMPACT CONSTELLATION (Default & Scene 5)
  const satellites = nodes.slice(0, 5);
  for (let ring = 1; ring <= 3; ring++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, ring * 68, ring * 30, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Core glowing emblem
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 52);
  glow.addColorStop(0, accent);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#111118';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 11px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(paper.domain.toUpperCase().slice(0, 7), cx, cy + 4);

  satellites.forEach((sat, i) => {
    const a = (i / satellites.length) * Math.PI * 2 + t * 0.42;
    const sx = cx + Math.cos(a) * Math.min(w * 0.34, 195);
    const sy = cy + Math.sin(a) * Math.min(h * 0.26, 72);

    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    const pw = Math.min(118, Math.max(72, sat.length * 6.8 + 18));
    roundRectPath(ctx, sx - pw / 2, sy - 13, pw, 26, 13);
    ctx.fillStyle = '#14141D';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = `600 10px ${SANS}`;
    ctx.fillText(sat.length > 14 ? `${sat.slice(0, 13)}…` : sat, sx, sy + 3.5);
  });
}

export const PaperAnimatorCanvas = forwardRef<PaperCanvasHandle, PaperAnimatorCanvasProps>(
  function PaperAnimatorCanvas(
    { paper, scene, sceneIndex, totalScenes, paused, progress, height = 340 },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stateRef = useRef({ paper, scene, sceneIndex, totalScenes, paused, progress });
    stateRef.current = { paper, scene, sceneIndex, totalScenes, paused, progress };

    useImperativeHandle(ref, () => ({
      getCanvas: () => canvasRef.current,
    }));

    useEffect(() => {
      const c = canvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;

      let w = 0;
      let h = 0;
      let raf = 0;
      let last = performance.now();
      let t = 0;

      const resize = () => {
        const rect = c.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        w = rect.width || 720;
        h = rect.height || height;
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const ro = new ResizeObserver(resize);
      ro.observe(c);
      resize();

      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const st = stateRef.current;
        if (!st.paused) t += dt;

        // Studio dark keynote backdrop (drawn explicitly so WebM video export captures full background!)
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0B0B10');
        bg.addColorStop(1, '#14141D');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Soft ambient top glow
        const rad = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.45, w * 0.55);
        rad.addColorStop(0, `${st.scene.accentHex}28`);
        rad.addColorStop(1, 'transparent');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);

        // Top HUD header (burned cleanly into video recordings too)
        ctx.fillStyle = st.scene.accentHex;
        ctx.beginPath();
        ctx.arc(24, 24, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.font = `600 10.5px ${MONO}`;
        ctx.textAlign = 'left';
        ctx.fillText(
          `SCENE 0${st.sceneIndex + 1} / 0${st.totalScenes} · ${st.scene.title.toUpperCase()}`,
          36,
          28
        );

        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.textAlign = 'right';
        ctx.fillText(st.paper.sourceLabel, w - 22, 28);

        // Draw active parametric visual engine
        drawEngine(ctx, w, h, t, st.scene, st.paper);

        // Bottom Subtitle + Progress Bar (burned cleanly into video)
        ctx.fillStyle = 'rgba(8,8,12,0.72)';
        ctx.fillRect(0, h - 46, w, 46);

        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.font = `500 12.5px ${SANS}`;
        ctx.textAlign = 'left';
        const sub =
          st.scene.subtitle.length > 84 ? `${st.scene.subtitle.slice(0, 83)}…` : st.scene.subtitle;
        ctx.fillText(sub, 22, h - 22);

        // Sleek bottom progress bar
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(0, h - 4, w, 4);
        ctx.fillStyle = st.scene.accentHex;
        ctx.fillRect(0, h - 4, w * Math.max(0, Math.min(1, st.progress)), 4);

        raf = requestAnimationFrame(loop);
      };

      raf = requestAnimationFrame(loop);
      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
      };
    }, [height]);

    return (
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${paper.title} — ${scene.title}`}
        className="block w-full"
        style={{ height }}
      />
    );
  }
);
