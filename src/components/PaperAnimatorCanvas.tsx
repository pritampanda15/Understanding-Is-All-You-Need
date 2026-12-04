import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { AnimatedSceneSpec, IngestedPaper } from '../utils/paperIngest';
import { C, MONO, SANS, approach, clamp, ease, gauss, lerp, rgba, rng } from './stage';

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

/** Per-canvas animation memory: integrated phases and smoothed values that must not jump between frames. */
interface Anim {
  key: string;
  p: number;
  fade: number;
  phase: number;
  row: number;
  bars: number[];
}

type Ctx = CanvasRenderingContext2D;

// ── small helpers ────────────────────────────────────────────────────────────
/** Eased 0→1 while p moves from a to b: the storyboard primitive every engine is built from. */
const seg = (p: number, a: number, b: number) => ease((p - a) / (b - a));
/** Ease-out with a little overshoot, for things that "land". */
const back = (x: number) => {
  const u = clamp(x, 0, 1) - 1;
  return 1 + 2.4 * u * u * u + 1.4 * u * u;
};

function font(ctx: Ctx, size: number, weight = 600, mono = false) {
  ctx.font = `${weight} ${size}px ${mono ? MONO : SANS}`;
}

/** Truncate to a pixel width (not a character count) so labels never spill. */
function fit(ctx: Ctx, s: string, maxW: number) {
  if (ctx.measureText(s).width <= maxW) return s;
  let t = s;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

/** Up to two lines, word-wrapped to maxW. */
function wrap2(ctx: Ctx, s: string, maxW: number): string[] {
  const words = s.split(/\s+/);
  let line = '';
  let i = 0;
  for (; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(next).width > maxW && line) break;
    line = next;
  }
  const rest = words.slice(i).join(' ');
  return rest ? [fit(ctx, line, maxW), fit(ctx, rest, maxW)] : [fit(ctx, line, maxW)];
}

function txt(ctx: Ctx, s: string, x: number, y: number, col: string, align: CanvasTextAlign = 'left') {
  ctx.fillStyle = col;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function glow(ctx: Ctx, x: number, y: number, r: number, col: string, a = 1) {
  if (a <= 0.01 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, 0.85 * a));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ball(ctx: Ctx, x: number, y: number, r: number, col: string, a = 1) {
  ctx.globalAlpha = a;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Draw only the first fraction k of a straight line — lines "grow" instead of popping in. */
function partialLine(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, k: number) {
  if (k <= 0) return;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(lerp(x1, x2, k), lerp(y1, y2, k));
  ctx.stroke();
}

/** Rounded label chip; returns its width. */
function chip(ctx: Ctx, label: string, x: number, y: number, maxW: number, size: number, accent: string, filled: boolean, a = 1) {
  font(ctx, size, 600);
  const s = fit(ctx, label, maxW - 20);
  const cw = Math.min(maxW, ctx.measureText(s).width + 22);
  const chH = size + 15;
  ctx.globalAlpha = a;
  ctx.beginPath();
  ctx.roundRect(x - cw / 2, y - chH / 2, cw, chH, chH / 2);
  ctx.fillStyle = filled ? accent : '#15151E';
  ctx.fill();
  ctx.strokeStyle = filled ? 'rgba(255,255,255,0.9)' : rgba(accent, 0.75);
  ctx.lineWidth = 1.3;
  ctx.stroke();
  txt(ctx, s, x, y + size * 0.36, '#fff', 'center');
  ctx.globalAlpha = 1;
  return cw;
}

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
}

function fmt(v: number, like: number) {
  const dec = Number.isInteger(like) ? 0 : Math.min(2, (String(like).split('.')[1] ?? '').length);
  return v.toFixed(dec);
}

// ── engines ──────────────────────────────────────────────────────────────────
/**
 * Every engine is a storyboard over p (0→1 scene progress): things build in, the key event happens,
 * then the result holds. t only adds ambient life; dt is 0 while paused.
 */
function drawEngine(ctx: Ctx, w: number, h: number, t: number, p: number, dt: number, scene: AnimatedSceneSpec, paper: IngestedPaper, an: Anim) {
  const accent = scene.accentHex;
  const top = 48;
  const bot = h - 54;
  const cy = (top + bot) / 2;
  const cx = w / 2;
  const S = clamp(w / 720, 0.6, 1.15);
  const narrow = w < 560;
  const nodes = scene.keyNodes.length ? scene.keyNodes : ['Input', 'Method', 'Signal', 'Output'];

  // Faint grid that fades in with the scene.
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${0.035 * seg(p, 0, 0.15)})`;
  ctx.lineWidth = 1;
  for (let x = 36; x < w; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, top - 6);
    ctx.lineTo(x, bot + 4);
    ctx.stroke();
  }
  for (let y = top; y < bot; y += 36) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(w - 16, y);
    ctx.stroke();
  }
  ctx.restore();

  switch (scene.visualEngine) {
    // 1 · Inspiral → merger → ringdown. The orbit and the recorded strain are the same signal.
    case 'wave-interference': {
      const MERGE = 0.74;
      const pre = clamp(p / MERGE, 0, 1);
      const merged = p >= MERGE;
      const lx = narrow ? w * 0.5 : w * 0.21;
      const ly = narrow ? top + (bot - top) * 0.3 : cy;
      const maxR = Math.min(52 * S, (bot - top) * (narrow ? 0.14 : 0.24));
      const orbitR = maxR * (1 - 0.86 * Math.pow(pre, 1.8));
      an.phase += (1.6 + 11 * Math.pow(pre, 3)) * dt; // orbital speed rises as they spiral in

      // Gravitational ripples, stronger as the binary tightens; a burst at merger.
      const burst = seg(p, MERGE, MERGE + 0.02) * (1 - seg(p, MERGE + 0.02, MERGE + 0.2));
      for (let k = 0; k < 6; k++) {
        const rr = ((t * (40 + 70 * pre) + k * 26) % 156) + 8;
        const a = Math.max(0, 1 - rr / 160) * (0.12 + 0.35 * pre + 0.5 * burst) * (merged ? 1 - seg(p, MERGE + 0.1, 1) * 0.7 : 1);
        ctx.strokeStyle = rgba(accent, a);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(lx, ly, rr, rr * 0.9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (!merged) {
        const ax = Math.cos(an.phase) * orbitR;
        const ay = Math.sin(an.phase) * orbitR * 0.55;
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.ellipse(lx, ly, orbitR, orbitR * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        glow(ctx, lx + ax, ly + ay, 22 * S, accent);
        glow(ctx, lx - ax, ly - ay, 18 * S, C.cyan);
        ball(ctx, lx + ax, ly + ay, 6.5 * S, '#fff');
        ball(ctx, lx - ax, ly - ay, 5.5 * S, '#fff');
      } else {
        glow(ctx, lx, ly, (30 + 90 * burst) * S, '#ffffff', 0.4 + burst);
        glow(ctx, lx, ly, 26 * S, accent);
        ball(ctx, lx, ly, 8 * S, '#fff');
      }

      // Strain trace being "recorded" left → right in sync with p.
      const x0 = narrow ? 22 : w * 0.4;
      const x1 = w - 26;
      const my = narrow ? top + (bot - top) * 0.74 : cy;
      const amp = narrow ? (bot - top) * 0.17 : (bot - top) * 0.34;
      const strain = (u: number) => {
        if (u < MERGE) {
          const v = u / MERGE;
          return (0.12 + 0.88 * v ** 2.2) * Math.sin(70 * (1 - Math.pow(1 - v, 0.62)));
        }
        const d = u - MERGE;
        return Math.exp(-d * 28) * Math.sin(70 + d * 260);
      };
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, my);
      ctx.lineTo(x1, my);
      ctx.stroke();
      const N = 260;
      const upto = Math.floor(N * p);
      ctx.save();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 8;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i <= upto; i++) {
        const u = i / N;
        const y = my - strain(u) * amp;
        if (i === 0) ctx.moveTo(x0, y);
        else ctx.lineTo(lerp(x0, x1, u), y);
      }
      ctx.stroke();
      ctx.restore();
      const hx = lerp(x0, x1, p);
      const hy = my - strain(p) * amp;
      glow(ctx, hx, hy, 14, accent);
      ball(ctx, hx, hy, 3.5, '#fff');

      font(ctx, 10 * Math.max(S, 0.95), 600, true);
      txt(ctx, `STRAIN h(t) · ${fit(ctx, nodes[0].toUpperCase(), (x1 - x0) * 0.5)}`, x0, my - amp - 10, C.dim);
      const stage = p < MERGE - 0.04 ? 'INSPIRAL' : p < MERGE + 0.08 ? 'MERGER' : 'RINGDOWN';
      txt(ctx, stage, x1, my - amp - 10, accent, 'right');
      txt(ctx, 'time →', x1, my + amp + 18, C.dim, 'right');
      return;
    }

    // 2 · A chain folds into a compact 3D structure; contacts are computed from real 3D distances.
    case 'molecular-fold': {
      const fold = seg(p, 0.1, 0.68);
      const n = 40;
      const R = Math.min(w * 0.17, (bot - top) * 0.34);
      const tilt = 0.75 * fold; // look down onto the globule once folded
      const rot = t * 0.45 * fold + 0.6 * fold;
      const pts: Array<{ x: number; y: number; z: number; i: number; s: number }> = [];
      const raw: Array<[number, number, number]> = [];
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        // Unfolded: a stretched, gently waving strand.
        const ux = (u - 0.5) * w * (narrow ? 0.82 : 0.7);
        const uy = Math.sin(u * Math.PI * 4 + t * 1.2) * 10;
        // Folded: a helix wound around a ring (a compact globule).
        const a = u * Math.PI * 1.7 - Math.PI * 0.85;
        const th = u * Math.PI * 16;
        const r = R * 0.36;
        const fx = Math.cos(a) * (R + r * Math.cos(th));
        const fy = r * Math.sin(th);
        const fz = Math.sin(a) * (R + r * Math.cos(th));
        const x = lerp(ux, fx, fold);
        const y = lerp(uy, fy, fold);
        const z = lerp(0, fz, fold);
        raw.push([x, y, z]);
        const xr = x * Math.cos(rot) - z * Math.sin(rot);
        const zr = x * Math.sin(rot) + z * Math.cos(rot);
        const yt = y * Math.cos(tilt) - zr * Math.sin(tilt);
        const zt = y * Math.sin(tilt) + zr * Math.cos(tilt);
        const persp = 420 / (420 + zt);
        pts.push({ x: cx + xr * persp, y: cy + yt * persp, z: zt, i, s: persp });
      }
      // Contacts: non-neighbours that end up close in 3D.
      let contacts = 0;
      if (fold > 0.55) {
        ctx.strokeStyle = rgba(C.cyan, 0.45 * seg(p, 0.6, 0.78));
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 1.1;
        for (let i = 0; i < n; i++)
          for (let j = i + 4; j < n; j++) {
            const d = Math.hypot(raw[i][0] - raw[j][0], raw[i][1] - raw[j][1], raw[i][2] - raw[j][2]);
            if (d < R * 0.62) {
              contacts++;
              ctx.beginPath();
              ctx.moveTo(pts[i].x, pts[i].y);
              ctx.lineTo(pts[j].x, pts[j].y);
              ctx.stroke();
            }
          }
        ctx.setLineDash([]);
      }
      // Backbone with depth-faded segments.
      ctx.lineCap = 'round';
      for (let i = 1; i < n; i++) {
        const z = (pts[i].z + pts[i - 1].z) / 2;
        ctx.strokeStyle = rgba(accent, clamp(0.55 - z / (R * 3), 0.25, 0.95));
        ctx.lineWidth = 3.4 * pts[i].s;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
      const appear = (i: number) => seg(p, i * 0.004, 0.06 + i * 0.004);
      [...pts]
        .sort((a, b) => b.z - a.z)
        .forEach((q) => {
          const col = q.i % 5 === 0 ? C.cyan : q.i % 7 === 3 ? C.orange : accent;
          ball(ctx, q.x, q.y, 5 * q.s * S * appear(q.i), col, clamp(0.5 + 0.5 * q.s, 0.4, 1));
        });

      font(ctx, 10.5, 600, true);
      txt(ctx, `${Math.round(fold * 100)}% FOLDED`, w - 24, top + 8, C.text, 'right');
      if (fold > 0.55) txt(ctx, `${contacts} CONTACTS`, w - 24, top + 24, rgba(C.cyan, seg(p, 0.6, 0.75)), 'right');
      font(ctx, 10, 600, true);
      txt(ctx, fold < 0.5 ? 'UNFOLDED CHAIN' : 'NATIVE STRUCTURE', 24, top + 8, C.dim);
      return;
    }

    // 3 · Stages build in one by one, then a signal travels through them, lighting each as it passes.
    case 'pipeline-flow': {
      const stages = nodes.slice(0, narrow ? 3 : 4);
      const n = Math.max(stages.length, 1);
      const gap = 30 * S;
      const pad = 22;
      const boxW = Math.min(176, (w - pad * 2 - (n - 1) * gap) / n);
      const boxH = Math.min(84, (bot - top) * 0.42);
      const totalW = n * boxW + (n - 1) * gap;
      const sx = (w - totalW) / 2;
      const by = cy - boxH / 2 + 8;
      const reveal = (i: number) => seg(p, 0.04 + i * 0.1, 0.2 + i * 0.1);
      const flowOn = seg(p, 0.48, 0.56);
      const pkt = flowOn > 0 ? (t * 0.32) % 1.15 : -1; // travels past the end, then restarts
      const pktX = lerp(sx - 10, sx + totalW + 10, clamp(pkt, 0, 1));

      // Feedback arc (residual / loop) draws itself in, then its dashes flow.
      const arcK = seg(p, 0.62, 0.78);
      if (arcK > 0 && n > 1) {
        ctx.strokeStyle = rgba(accent, 0.55);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -t * 24;
        ctx.beginPath();
        const ax0 = sx + totalW - boxW / 2;
        const ax1 = sx + boxW / 2;
        const peak = by - Math.min(56, (by - top) * 0.85);
        const steps = 40;
        for (let i = 0; i <= steps * arcK; i++) {
          const u = i / steps;
          const x = (1 - u) ** 2 * ax0 + 2 * (1 - u) * u * ((ax0 + ax1) / 2) + u * u * ax1;
          const y = (1 - u) ** 2 * (by - 4) + 2 * (1 - u) * u * peak + u * u * (by - 4);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;
        font(ctx, 9.5, 600, true);
        txt(ctx, 'FEEDBACK', cx, peak - 6, rgba(accent, arcK), 'center');
      }

      for (let i = 0; i < n - 1; i++) {
        const x1 = sx + i * (boxW + gap) + boxW;
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = 2;
        partialLine(ctx, x1 + 2, by + boxH / 2, x1 + gap - 2, by + boxH / 2, reveal(i + 1));
        const k = reveal(i + 1);
        if (k > 0.95) {
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath();
          ctx.moveTo(x1 + gap - 2, by + boxH / 2);
          ctx.lineTo(x1 + gap - 9, by + boxH / 2 - 4.5);
          ctx.lineTo(x1 + gap - 9, by + boxH / 2 + 4.5);
          ctx.fill();
        }
      }

      stages.forEach((label, i) => {
        const k = reveal(i);
        if (k <= 0) return;
        const bx = sx + i * (boxW + gap);
        const lit = flowOn > 0 && pktX > bx - 6 && pktX < bx + boxW + 6 ? flowOn : 0;
        const y = by + (1 - back(k)) * 16;
        ctx.globalAlpha = k;
        if (lit) glow(ctx, bx + boxW / 2, y + boxH / 2, boxW * 0.75, accent, 0.35 * lit);
        ctx.beginPath();
        ctx.roundRect(bx, y, boxW, boxH, 14);
        ctx.fillStyle = lit ? rgba(accent, 0.22) : 'rgba(255,255,255,0.055)';
        ctx.fill();
        ctx.strokeStyle = lit ? accent : 'rgba(255,255,255,0.18)';
        ctx.lineWidth = lit ? 2 : 1.2;
        ctx.stroke();
        font(ctx, 9.5, 600, true);
        txt(ctx, `0${i + 1}`, bx + 12, y + 18, accent);
        font(ctx, 12.5 * Math.min(S, 1), 600);
        const lines = wrap2(ctx, label, boxW - 20);
        const ly0 = y + boxH / 2 + (lines.length === 1 ? 9 : 2);
        lines.forEach((ln, j) => txt(ctx, ln, bx + boxW / 2, ly0 + j * 15, C.text, 'center'));
        ctx.globalAlpha = 1;
      });

      if (flowOn > 0 && pkt <= 1) {
        const py = by + boxH / 2;
        const grd = ctx.createLinearGradient(pktX - 60, 0, pktX, 0);
        grd.addColorStop(0, rgba(accent, 0));
        grd.addColorStop(1, rgba(accent, 0.8 * flowOn));
        ctx.strokeStyle = grd;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(Math.max(sx - 10, pktX - 60), py);
        ctx.lineTo(pktX, py);
        ctx.stroke();
        glow(ctx, pktX, py, 16, accent, flowOn);
        ball(ctx, pktX, py, 4.5, '#fff', flowOn);
      }
      return;
    }

    // 4 · Bars race in, numbers count up, then the proposed method is called out.
    case 'metric-race': {
      const metrics = scene.metrics.slice(0, 4);
      if (!metrics.length) return;
      // Different units are not comparable: scale each bar against the largest value with the same unit.
      const maxOf = (u?: string) => Math.max(...metrics.filter((m) => m.unit === u).map((m) => m.value), 1e-9);
      const labelW = Math.min(w * (narrow ? 0.34 : 0.26), 200);
      const barL = 22 + labelW + 12;
      const barW = w - barL - (narrow ? 58 : 96);
      const rowGap = Math.min(52, (bot - top - 20) / metrics.length);
      const y0 = cy - ((metrics.length - 1) * rowGap) / 2 + 4;
      const callout = seg(p, 0.7, 0.82);
      metrics.forEach((m, i) => {
        const grow = seg(p, 0.08 + i * 0.09, 0.5 + i * 0.09);
        const y = y0 + i * rowGap;
        const bh = Math.min(22, rowGap * 0.5);
        const enter = seg(p, i * 0.06, 0.12 + i * 0.06);
        ctx.globalAlpha = enter;
        font(ctx, 11.5 * Math.min(S, 1), m.isProposed ? 700 : 500);
        txt(ctx, fit(ctx, m.label, labelW), barL - 12, y + 4, m.isProposed ? '#fff' : C.text, 'right');
        ctx.beginPath();
        ctx.roundRect(barL, y - bh / 2, barW, bh, bh / 2);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fill();
        const bw = Math.max(bh, barW * (m.value / maxOf(m.unit)) * grow);
        if (m.isProposed && callout > 0) glow(ctx, barL + bw, y, 40, accent, callout * (0.75 + 0.25 * Math.sin(t * 3)));
        ctx.beginPath();
        ctx.roundRect(barL, y - bh / 2, bw, bh, bh / 2);
        if (m.isProposed) {
          const g = ctx.createLinearGradient(barL, 0, barL + bw, 0);
          g.addColorStop(0, rgba(accent, 0.55));
          g.addColorStop(1, accent);
          ctx.fillStyle = g;
        } else ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fill();
        font(ctx, 11.5, 700, true);
        const val = `${fmt(m.value * grow, m.value)}${m.unit ? ` ${m.unit}` : ''}`;
        txt(ctx, val, barL + bw + 8, y + 4, m.isProposed ? '#fff' : C.dim);
        ctx.globalAlpha = 1;
        if (m.isProposed && callout > 0) {
          font(ctx, 9.5, 700, true);
          const vw = ctx.measureText(val).width;
          ctx.globalAlpha = callout;
          const lx = barL + bw + 16 + vw + 8 * (1 - callout);
          if (lx + ctx.measureText('◀ THIS PAPER').width < w - 12) txt(ctx, '◀ THIS PAPER', lx, y + 4, accent);
          ctx.globalAlpha = 1;
        }
      });
      return;
    }

    // 5 · Concepts spring out from the paper's hub, edges grow between related ideas, signals flow.
    case 'network-graph': {
      const gn = nodes.slice(0, narrow ? 5 : 6);
      const n = gn.length;
      const rx = Math.min(w * (narrow ? 0.3 : 0.35), 250);
      const ry = (bot - top) * 0.36;
      const pos = gn.map((label, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
        const k = back(seg(p, 0.08 + i * 0.07, 0.3 + i * 0.07));
        return {
          label,
          k: seg(p, 0.08 + i * 0.07, 0.2 + i * 0.07),
          x: cx + Math.cos(a) * rx * k,
          y: cy + Math.sin(a) * ry * k + Math.sin(t * 0.9 + i * 1.3) * 3,
        };
      });
      const edgeK = seg(p, 0.5, 0.75);
      const pulses = seg(p, 0.72, 0.8);
      ctx.lineWidth = 1.2;
      pos.forEach((q, i) => {
        ctx.strokeStyle = rgba(accent, 0.35 * q.k);
        partialLine(ctx, cx, cy, q.x, q.y, q.k);
        [1, 2].forEach((d) => {
          const r = pos[(i + d) % n];
          if (d === 2 && n < 5) return;
          ctx.strokeStyle = `rgba(255,255,255,${0.14 * edgeK})`;
          partialLine(ctx, q.x, q.y, r.x, r.y, edgeK);
          if (pulses > 0) {
            const u = (t * 0.4 + i * 0.37 + d * 0.21) % 1;
            glow(ctx, lerp(q.x, r.x, u), lerp(q.y, r.y, u), 7, accent, pulses);
          }
        });
      });
      const hubK = back(seg(p, 0, 0.12));
      const ring = (t * 0.6) % 1;
      ctx.strokeStyle = rgba(accent, 0.4 * (1 - ring) * hubK);
      ctx.beginPath();
      ctx.arc(cx, cy, 22 + ring * 30, 0, Math.PI * 2);
      ctx.stroke();
      glow(ctx, cx, cy, 40 * hubK, accent, 0.6);
      ctx.beginPath();
      ctx.arc(cx, cy, 22 * hubK, 0, Math.PI * 2);
      ctx.fillStyle = '#111118';
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      font(ctx, 10, 700, true);
      if (hubK > 0.5) txt(ctx, String(paper.year), cx, cy + 3.5, '#fff', 'center');
      pos.forEach((q, i) => chip(ctx, q.label, q.x, q.y, narrow ? 104 : 138, 10.5, accent, i === 0, q.k));
      return;
    }

    // 6 · Reverse diffusion: x_t = √ᾱ·x₀ + √(1−ᾱ)·ε, with ᾱ rising as the noise is removed.
    case 'diffusion-field': {
      const ab = seg(p, 0.08, 0.8); // ᾱ: 0 = pure noise, 1 = clean signal
      const sig = Math.sqrt(ab);
      const noi = Math.sqrt(1 - ab);
      const num = 180;
      const R = Math.min(w * 0.2, (bot - top) * 0.36);
      const r = rng(7);
      for (let i = 0; i < num; i++) {
        // x₀: two interlocking rings (the "data"); ε: a fixed Gaussian sample per particle.
        const th = (i / num) * Math.PI * 4 + t * 0.12;
        const left = i % 2 === 0;
        const tx = (left ? -0.42 : 0.42) * R + Math.cos(th) * R * 0.78;
        const ty = Math.sin(th) * R * 0.78;
        const ex = gauss(r) * w * 0.17 + Math.sin(t * 1.7 + i) * 4;
        const ey = gauss(r) * (bot - top) * 0.2 + Math.cos(t * 1.3 + i * 0.7) * 4;
        const x = cx + sig * tx + noi * ex;
        const y = cy + sig * ty + noi * ey;
        if (y < top - 4 || y > bot + 4) continue;
        ctx.globalAlpha = 0.35 + 0.6 * ab;
        ctx.fillStyle = left ? accent : C.cyan;
        ctx.beginPath();
        ctx.arc(x, y, 1.8 + 1.6 * ab, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Schedule bar: denoising step T → 0.
      const bx = narrow ? 22 : 28;
      const bw2 = narrow ? w - 44 : Math.min(220, w * 0.28);
      const byy = top + 6;
      font(ctx, 10, 600, true);
      txt(ctx, `DENOISING STEP t = ${Math.round(1000 * (1 - ab))}`, bx, byy, C.text);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(bx, byy + 7, bw2, 4);
      ctx.fillStyle = accent;
      ctx.fillRect(bx, byy + 7, bw2 * ab, 4);
      if (!narrow) txt(ctx, `√ᾱ = ${sig.toFixed(2)}   √(1−ᾱ) = ${noi.toFixed(2)}`, w - 26, byy, C.dim, 'right');
      return;
    }

    // 7 · Real softmax attention: each query row sums to 1; the scan moves down the rows.
    case 'attention-matrix': {
      const labels = nodes.slice(0, 5);
      while (labels.length < 3) labels.push(`token ${labels.length + 1}`);
      const n = labels.length;
      const W = labels.map((q) =>
        (() => {
          const s = labels.map((k) => (q === k ? 1.6 : 0) + hash(`${q}|${k}`) * 2.6);
          const m = Math.max(...s);
          const e = s.map((v) => Math.exp(v - m));
          const z = e.reduce((a, b) => a + b, 0);
          return e.map((v) => v / z);
        })()
      );
      const cell = Math.min(40 * S, (bot - top - 40) / n, 44);
      const labW = narrow ? 64 : 92;
      const gx = narrow ? (w - n * cell) / 2 + labW / 2 : w * 0.36 - (n * cell) / 2 + labW / 2;
      const gy = cy - (n * cell) / 2 + 12;
      const scan = seg(p, 0.35, 0.95);
      const target = Math.min(n - 1, Math.floor(scan * n));
      an.row = p < 0.35 ? 0 : approach(an.row, target, 10, dt || 1);
      const active = Math.round(an.row);

      font(ctx, 10, 600, true);
      labels.forEach((l, c) => {
        const k = seg(p, 0.02 + c * 0.04, 0.12 + c * 0.04);
        ctx.save();
        ctx.translate(gx + c * cell + cell / 2, gy - 8);
        ctx.rotate(-Math.PI / 5);
        ctx.globalAlpha = k;
        txt(ctx, fit(ctx, l, 70), 0, 0, W[active][c] === Math.max(...W[active]) && p > 0.35 ? accent : C.dim);
        ctx.restore();
      });
      ctx.globalAlpha = 1;
      for (let rI = 0; rI < n; rI++) {
        font(ctx, 10, 600, true);
        txt(ctx, fit(ctx, labels[rI], labW - 10), gx - 8, gy + rI * cell + cell * 0.62, rI === active && p > 0.35 ? accent : C.dim, 'right');
        for (let c = 0; c < n; c++) {
          const k = seg(p, 0.05 + (rI * n + c) * 0.01, 0.15 + (rI * n + c) * 0.01);
          ctx.beginPath();
          ctx.roundRect(gx + c * cell + 2, gy + rI * cell + 2, cell - 4, cell - 4, 6);
          ctx.fillStyle = rgba(accent, (0.08 + 0.9 * Math.sqrt(W[rI][c])) * k);
          ctx.fill();
          if (cell > 34 && k > 0.9) {
            font(ctx, 9, 600, true);
            txt(ctx, W[rI][c].toFixed(2).slice(1), gx + c * cell + cell / 2, gy + rI * cell + cell / 2 + 3, 'rgba(255,255,255,0.8)', 'center');
          }
        }
      }
      if (p > 0.35) {
        const yy = gy + an.row * cell;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = seg(p, 0.35, 0.42);
        ctx.beginPath();
        ctx.roundRect(gx - 1, yy, n * cell + 2, cell, 8);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      // Side panel: the active query's weights as bars (they sum to 1).
      if (!narrow && p > 0.35) {
        const px = w * 0.62;
        const pw = w - px - 70;
        const bh = Math.min(18, cell * 0.5);
        const a = seg(p, 0.38, 0.48);
        while (an.bars.length < n) an.bars.push(0);
        font(ctx, 10, 600, true);
        ctx.globalAlpha = a;
        txt(ctx, fit(ctx, `softmax(q·kᵀ/√d) · query "${labels[active]}"`, w - px - 16), px, gy - 10, C.dim);
        labels.forEach((l, c) => {
          an.bars[c] = approach(an.bars[c], W[active][c], 9, dt || 1);
          const y = gy + c * cell + cell / 2;
          font(ctx, 10, 500, true);
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.beginPath();
          ctx.roundRect(px, y - bh / 2, pw, bh, bh / 2);
          ctx.fill();
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.roundRect(px, y - bh / 2, Math.max(bh, pw * an.bars[c]), bh, bh / 2);
          ctx.fill();
          txt(ctx, an.bars[c].toFixed(2), px + pw + 8, y + 4, C.text);
        });
        ctx.globalAlpha = 1;
      }
      return;
    }

    // 8 · Impact: the core lights up, ideas launch outward and stay connected by flowing signal.
    default: {
      const sats = nodes.slice(0, narrow ? 4 : 5);
      const n = sats.length;
      const core = back(seg(p, 0, 0.14));
      for (let k = 0; k < 3; k++) {
        const u = (t * 0.25 + k / 3) % 1;
        ctx.strokeStyle = rgba(accent, 0.3 * (1 - u) * core);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 30 + u * Math.min(w * 0.42, 300), 14 + u * (bot - top) * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      const rx = Math.min(w * (narrow ? 0.3 : 0.34), 230);
      const ry = (bot - top) * 0.36;
      const pos = sats.map((label, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + Math.PI / n;
        const k = seg(p, 0.16 + i * 0.08, 0.4 + i * 0.08);
        const kk = back(k);
        return { label, k, x: cx + Math.cos(a) * rx * kk, y: cy + Math.sin(a) * ry * kk + Math.sin(t + i) * 2.5 };
      });
      pos.forEach((q, i) => {
        ctx.strokeStyle = rgba(accent, 0.4 * q.k);
        ctx.lineWidth = 1.3;
        partialLine(ctx, cx, cy, q.x, q.y, q.k);
        if (q.k > 0.98) {
          const u = (t * 0.55 + i * 0.29) % 1;
          glow(ctx, lerp(cx, q.x, u), lerp(cy, q.y, u), 8, accent, seg(p, 0.6, 0.7));
        }
      });
      glow(ctx, cx, cy, 64 * core, accent, 0.9);
      ctx.beginPath();
      ctx.arc(cx, cy, 30 * core, 0, Math.PI * 2);
      ctx.fillStyle = '#111118';
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      if (core > 0.6) {
        font(ctx, 10, 700, true);
        txt(ctx, fit(ctx, paper.domain.toUpperCase(), 52), cx, cy + 3.5, '#fff', 'center');
      }
      pos.forEach((q) => chip(ctx, q.label, q.x, q.y, narrow ? 104 : 140, 10.5, accent, false, q.k));
    }
  }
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
      const an: Anim = { key: '', p: 0, fade: 0, phase: 0, row: 0, bars: [] };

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
        const st = stateRef.current;
        const dt = st.paused ? 0 : Math.min(0.05, (now - last) / 1000);
        last = now;
        t += dt;

        // The studio ticks progress at 20 Hz; integrate locally for 60 fps and resync on seeks.
        const key = `${st.sceneIndex}:${st.scene.id}`;
        if (key !== an.key) {
          an.key = key;
          an.p = st.progress;
          an.fade = 0;
          an.phase = 0;
          an.row = 0;
          an.bars = [];
        }
        an.p += dt / Math.max(1, st.scene.durationSec);
        if (Math.abs(an.p - st.progress) > 0.08 || (dt === 0 && an.p !== st.progress)) an.p = st.progress;
        const p = clamp(an.p, 0, 1);
        an.fade = approach(an.fade, 1, 7, st.paused ? 1 : dt);

        // Studio dark keynote backdrop (drawn explicitly so WebM export captures the full background).
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0B0B10');
        bg.addColorStop(1, '#14141D');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        const amb = ctx.createRadialGradient(w * 0.5, h * 0.4, 10, w * 0.5, h * 0.45, w * 0.6);
        amb.addColorStop(0, rgba(st.scene.accentHex, 0.16));
        amb.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = amb;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.globalAlpha = an.fade;
        // Slight settle-in on scene change.
        const z = 0.97 + 0.03 * an.fade;
        ctx.translate(w / 2, h / 2);
        ctx.scale(z, z);
        ctx.translate(-w / 2, -h / 2);
        drawEngine(ctx, w, h, t, p, dt, st.scene, st.paper, an);
        ctx.restore();

        // HUD (burned into video exports).
        ctx.fillStyle = st.scene.accentHex;
        ctx.beginPath();
        ctx.arc(24, 24, 4, 0, Math.PI * 2);
        ctx.fill();
        font(ctx, 10.5, 600, true);
        const right = fit(ctx, st.paper.sourceLabel, w * 0.34);
        const rightW = ctx.measureText(right).width;
        txt(ctx, fit(ctx, `SCENE 0${st.sceneIndex + 1} / 0${st.totalScenes} · ${st.scene.title.toUpperCase()}`, w - 36 - rightW - 40), 36, 28, 'rgba(255,255,255,0.72)');
        txt(ctx, right, w - 22, 28, 'rgba(255,255,255,0.45)', 'right');

        // Subtitle band + progress bar.
        ctx.fillStyle = 'rgba(8,8,12,0.78)';
        ctx.fillRect(0, h - 46, w, 46);
        font(ctx, 12.5, 500);
        ctx.globalAlpha = seg(p, 0.02, 0.1);
        txt(ctx, fit(ctx, st.scene.subtitle, w - 44), 22, h - 21, 'rgba(255,255,255,0.92)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(0, h - 4, w, 4);
        ctx.fillStyle = st.scene.accentHex;
        ctx.fillRect(0, h - 4, w * p, 4);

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
