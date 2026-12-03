import { useRef, useState, type ReactNode } from 'react';
import {
  C, Canvas, Controls, Hint, Segmented, approach, clamp, dot, ease, gauss, lerp, lineChart, pill, rgba, rng, seg, text,
  type Draw, type SceneProps,
} from '../stage';

/* alex-p1 · 1.2M images streaming into a CNN */
const CLASSES = ['tabby cat', 'golden retriever', 'fire engine', 'sailboat', 'agaric', 'great grey owl', 'leopard', 'container ship', 'espresso', 'tree frog', 'mountain bike', 'garden spider', 'monarch', 'pickup truck', 'grand piano', 'lighthouse', 'husky', 'red fox', 'bell pepper', 'volcano'];
const TILES = (() => {
  const r = rng(7);
  return Array.from({ length: 160 }, () => ({ h1: r() * 360, h2: r() * 360, bx: r(), by: r(), cls: Math.floor(r() * CLASSES.length) }));
})();

function drawTile(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, i: number, a = 1) {
  const T = TILES[i % TILES.length];
  const g = ctx.createLinearGradient(x, y, x, y + s);
  g.addColorStop(0, `hsla(${T.h1},55%,48%,${a})`);
  g.addColorStop(1, `hsla(${T.h2},45%,22%,${a})`);
  ctx.fillStyle = g;
  pill(ctx, x, y, s, s, Math.max(1.5, s * 0.12));
  ctx.fill();
  ctx.fillStyle = `hsla(${(T.h1 + 180) % 360},70%,70%,${0.75 * a})`;
  ctx.beginPath();
  ctx.arc(x + s * (0.25 + T.bx * 0.5), y + s * (0.3 + T.by * 0.4), s * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function DatasetScene({ accent }: SceneProps) {
  const s = useRef({ seen: 0 });
  const draw: Draw = (ctx, w, h, t, dt) => {
    const S = s.current;
    S.seen += dt * 38000;
    const rows = 8;
    const gap = 3;
    const ts = (h - 60) / rows - gap;
    const cols = Math.max(6, Math.floor((w * 0.4) / (ts + gap)));
    const gx = 14, gy = 34;
    const period = 1.1;
    const cur = Math.floor(t / period);
    const p = (t % period) / period;
    const hot = cur % (cols * rows);
    for (let k = 0; k < cols * rows; k++) {
      const x = gx + (k % cols) * (ts + gap);
      const y = gy + Math.floor(k / cols) * (ts + gap);
      const twinkle = 0.55 + 0.45 * Math.sin(t * 1.3 + k * 1.7);
      drawTile(ctx, x, y, ts, (k + cur * 7) % TILES.length, k === hot && p < 0.95 ? 0.15 : twinkle);
    }
    // CNN slabs
    const nx = w * 0.5, ny = h / 2;
    const slabs = [70, 58, 46, 36, 28];
    slabs.forEach((sz, i) => {
      const x = nx + i * 30;
      const lit = clamp(1 - Math.abs(p * 7 - 2 - i) * 0.7, 0, 1);
      ctx.fillStyle = rgba(accent, 0.1 + 0.35 * lit);
      ctx.strokeStyle = rgba(accent, 0.35 + 0.65 * lit);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, ny - sz);
      ctx.lineTo(x + 14, ny - sz - 10);
      ctx.lineTo(x + 14, ny + sz - 10);
      ctx.lineTo(x, ny + sz);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    // Flying image
    const fx0 = gx + (hot % cols) * (ts + gap);
    const fy0 = gy + Math.floor(hot / cols) * (ts + gap);
    const k = ease(p / 0.35);
    if (p < 0.45) {
      const sz = lerp(ts, 30, k);
      ctx.save();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18 * k;
      drawTile(ctx, lerp(fx0, nx - 40, k), lerp(fy0, ny - 15, k), sz, (hot + cur * 7) % TILES.length);
      ctx.restore();
    }
    // Top-5 readout for the image just classified
    const ox = nx + slabs.length * 30 + 26;
    const ow = w - ox - 14;
    const idx = (hot + cur * 7) % TILES.length;
    const r = rng(idx * 31 + 1);
    const truth = TILES[idx].cls;
    const logits = CLASSES.map((_, c) => (c === truth ? 4 : 0) + gauss(r) * 1.2);
    const e = logits.map(Math.exp);
    const Z = e.reduce((a, b) => a + b, 0);
    const top = e.map((v, c) => [v / Z, c] as [number, number]).sort((a, b) => b[0] - a[0]).slice(0, 5);
    const show = ease((p - 0.55) / 0.3);
    text(ctx, 'TOP-5 OF 1,000 CLASSES', ox, 30, { size: 9.5, weight: 600, c: C.dim });
    top.forEach(([pr, c], i) => {
      const y = 50 + i * 30;
      const right = c === truth;
      text(ctx, CLASSES[c], ox, y, { size: 11, weight: right ? 700 : 500, c: right ? C.green : C.text });
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      pill(ctx, ox, y + 6, ow, 5, 3);
      ctx.fill();
      ctx.fillStyle = right ? C.green : accent;
      pill(ctx, ox, y + 6, Math.max(2, ow * pr * show), 5, 3);
      ctx.fill();
    });
    const n = Math.floor(S.seen) % 1_200_000;
    const ep = Math.floor(S.seen / 1_200_000) + 1;
    text(ctx, `${n.toLocaleString()} / 1,200,000 images`, 14, h - 14, { mono: true, size: 10.5, c: C.text });
    text(ctx, `epoch ${ep} of 90  ·  60M weights`, w - 14, h - 14, { mono: true, size: 10.5, c: C.dim, align: 'right' });
    text(ctx, 'IMAGENET', 14, 24, { size: 9.5, weight: 600, c: C.dim });
  };
  return <Canvas draw={draw} label="Photos streaming from ImageNet into a CNN that outputs top-5 class guesses" />;
}

/* alex-p2 · Figure 1: ReLU reaches 25% training error ~6× sooner than tanh */
function ReluRaceScene({ accent }: SceneProps) {
  const curve = (k: number, j: number) =>
    Array.from({ length: 81 }, (_, i) => {
      const e = i / 2;
      return [e, 0.1 + 0.65 * Math.exp(-k * e) + 0.006 * Math.sin(e * 3.1 + j)] as [number, number];
    });
  // k chosen so each curve crosses 25% error at epoch 6 (ReLU) and 36 (tanh), as in the paper's Figure 1.
  const relu = curve(Math.log(0.65 / 0.15) / 6, 1);
  const tanh = curve(Math.log(0.65 / 0.15) / 36, 2);
  const draw: Draw = (ctx, w, h, t) => {
    const L = 11;
    const p = ease(seg(t, L, 0.3, 8));
    const X = 52, Y = 30, W = w - 72, H = h - 70;
    const { px, py } = lineChart(ctx, X, Y, W, H, {
      xr: [0, 40],
      yr: [0, 0.8],
      progress: p,
      series: [
        { pts: tanh, color: C.orange, label: 'tanh', dash: [6, 4] },
        { pts: relu, color: accent, label: 'ReLU', width: 2.6 },
      ],
      xTicks: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40']],
      yTicks: [[0, '0'], [0.25, '.25'], [0.5, '.50'], [0.75, '.75']],
      xLabel: 'epochs (CIFAR-10, 4-layer CNN)',
      yLabel: 'TRAINING ERROR',
      hlines: [{ y: 0.25, label: '25% target', color: C.yellow }],
    });
    const at = p * 40;
    const mark = (e: number, col: string, lab: string) => {
      if (at < e) return;
      ctx.strokeStyle = rgba(col, 0.6);
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(px(e), py(0.25));
      ctx.lineTo(px(e), py(0));
      ctx.stroke();
      ctx.setLineDash([]);
      dot(ctx, px(e), py(0.25), 4, col, 10);
      text(ctx, lab, px(e), py(0) - 6, { size: 10, weight: 700, c: col, align: 'center' });
    };
    mark(6, accent, 'epoch 6');
    mark(36, C.orange, 'epoch 36');
    if (at >= 36) {
      const k = ease((at - 36) / 3);
      ctx.globalAlpha = k;
      text(ctx, '6× faster', X + W * 0.42, Y + 30, { size: 26, weight: 800, c: '#fff' });
      text(ctx, 'non-saturating gradients never go flat', X + W * 0.42, Y + 48, { size: 11, c: C.dim });
      ctx.globalAlpha = 1;
    }
  };
  return <Canvas draw={draw} label="Training error curves: ReLU reaches 25 percent at epoch 6, tanh at epoch 36" />;
}

/* alex-p3 · Network split over two GTX 580s */
function TwoGpuScene({ accent }: SceneProps) {
  const LAYERS = ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'fc6', 'fc7', 'fc8'];
  const CROSS = new Set([2, 5, 6, 7]); // layers that read from both GPUs
  const kernels = useRef<HTMLCanvasElement | null>(null);
  const draw: Draw = (ctx, w, h, t) => {
    const x0 = 70, x1 = w - 24;
    const lx = (i: number) => x0 + (i / (LAYERS.length - 1)) * (x1 - x0);
    const lane = [h * 0.24, h * 0.52];
    ['GPU 1', 'GPU 2'].forEach((g, k) => {
      text(ctx, g, 14, lane[k] + 4, { size: 11, weight: 700, c: k ? C.orange : C.cyan });
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(x0, lane[k]);
      ctx.lineTo(x1, lane[k]);
      ctx.stroke();
    });
    // Cross-GPU links
    LAYERS.forEach((_, i) => {
      if (!CROSS.has(i)) return;
      const a = lx(i - 1), b = lx(i);
      const pulse = 0.5 + 0.5 * Math.sin(t * 4 - i);
      ctx.strokeStyle = rgba(C.yellow, 0.18 + 0.4 * pulse);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(a, lane[0]);
      ctx.lineTo(b, lane[1]);
      ctx.moveTo(a, lane[1]);
      ctx.lineTo(b, lane[0]);
      ctx.stroke();
    });
    // Particles
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++)
      for (let n = 0; n < 14; n++) {
        const u = (t * 0.12 + n / 14) % 1;
        const fi = u * (LAYERS.length - 1);
        const i = Math.floor(fi);
        const f = fi - i;
        const jump = CROSS.has(i + 1) && (n + i) % 3 === 0;
        const ya = lane[k];
        const yb = jump ? lane[1 - k] : lane[k];
        dot(ctx, lerp(lx(i), lx(i + 1), f), lerp(ya, yb, ease(f)), 2.2, jump ? C.yellow : k ? C.orange : C.cyan, 6);
      }
    ctx.globalCompositeOperation = 'source-over';
    LAYERS.forEach((name, i) => {
      for (let k = 0; k < 2; k++) {
        const x = lx(i), y = lane[k];
        ctx.fillStyle = '#121219';
        pill(ctx, x - 16, y - 11, 32, 22, 6);
        ctx.fill();
        ctx.strokeStyle = CROSS.has(i) ? rgba(C.yellow, 0.8) : 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      text(ctx, name, lx(i), lane[1] + 26, { size: 9.5, c: CROSS.has(i) ? C.yellow : C.dim, align: 'center', mono: true });
    });
    // Learned kernels (Figure 3): GPU1 colour-agnostic edges, GPU2 colour blobs
    if (!kernels.current) {
      const c = document.createElement('canvas');
      const n = 12, ks = 9;
      c.width = n * ks;
      c.height = 2 * ks;
      const g = c.getContext('2d')!;
      const img = g.createImageData(c.width, c.height);
      const r = rng(4);
      for (let q = 0; q < n; q++) {
        const th = r() * Math.PI, fr = 0.6 + r() * 0.8, hue = r() * 360;
        for (let yy = 0; yy < ks; yy++)
          for (let xx = 0; xx < ks; xx++) {
            const u = xx - 4, v = yy - 4;
            const env = Math.exp(-(u * u + v * v) / 10);
            const gab = 128 + 120 * env * Math.cos(fr * (u * Math.cos(th) + v * Math.sin(th)));
            let i = (yy * c.width + q * ks + xx) * 4;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = gab;
            img.data[i + 3] = 255;
            const [cr, cg, cb] = [Math.cos(hue), Math.cos(hue + 2.1), Math.cos(hue + 4.2)].map((m) => 128 + 110 * env * m);
            i = ((yy + ks) * c.width + q * ks + xx) * 4;
            img.data[i] = cr;
            img.data[i + 1] = cg;
            img.data[i + 2] = cb;
            img.data[i + 3] = 255;
          }
      }
      g.putImageData(img, 0, 0);
      kernels.current = c;
    }
    const ky = h - 50;
    ctx.imageSmoothingEnabled = false;
    const kw = Math.min(w * 0.45, 216);
    ctx.drawImage(kernels.current, 0, 0, 108, 9, 14, ky, kw, kw / 12);
    ctx.drawImage(kernels.current, 0, 9, 108, 9, 14, ky + kw / 12 + 4, kw, kw / 12);
    ctx.imageSmoothingEnabled = true;
    text(ctx, 'learned conv1 filters', 14, ky - 6, { size: 9.5, c: C.dim });
    // Memory bars
    const mx = w * 0.56, mw = w - mx - 14;
    ['GPU 1', 'GPU 2'].forEach((g, k) => {
      const y = ky + 2 + k * 20;
      const fill = 0.9 + 0.04 * Math.sin(t * 0.7 + k);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      pill(ctx, mx + 76, y + 1, mw - 76, 7, 4);
      ctx.fill();
      ctx.fillStyle = k ? C.orange : C.cyan;
      pill(ctx, mx + 76, y + 1, (mw - 76) * fill, 7, 4);
      ctx.fill();
      text(ctx, `${(fill * 3).toFixed(2)} / 3 GB`, mx, y + 7, { mono: true, size: 9.5, c: C.dim });
    });
    text(ctx, 'yellow = the only layers that talk across GPUs', w - 14, 20, { size: 10, c: C.yellow, align: 'right' });
    void accent;
  };
  return <Canvas draw={draw} label="AlexNet split across two GPUs, communicating only at certain layers" />;
}

/* alex-p4 · 5 conv + 3 FC volumes; overlapping 3×3 / stride 2 pooling */
const ARCH: Array<{ n: string; s?: number; c: number }> = [
  { n: 'input', s: 224, c: 3 },
  { n: 'conv1', s: 55, c: 96 },
  { n: 'conv2', s: 27, c: 256 },
  { n: 'conv3', s: 13, c: 384 },
  { n: 'conv4', s: 13, c: 384 },
  { n: 'conv5', s: 13, c: 256 },
  { n: 'fc6', c: 4096 },
  { n: 'fc7', c: 4096 },
  { n: 'fc8', c: 1000 },
];
const POOL_GRID = (() => {
  const r = rng(9);
  return Array.from({ length: 7 }, () => Array.from({ length: 7 }, () => Math.floor(r() * 9)));
})();

function ArchitectureScene({ accent }: SceneProps) {
  const [mode, setMode] = useState<'arch' | 'pool'>('arch');
  const mRef = useRef(mode);
  mRef.current = mode;
  const draw: Draw = (ctx, w, h, t) => {
    if (mRef.current === 'arch') {
      const n = ARCH.length;
      const step = (w - 40) / n;
      const cy = h / 2 + 6;
      const hot = Math.floor(t * 1.4) % n;
      ARCH.forEach((L, i) => {
        const x = 24 + i * step;
        const lit = i === hot ? 1 : 0;
        const col = L.s ? accent : C.purple;
        if (L.s) {
          const f = clamp(w / 620, 1, 1.5);
          const side = (18 + (L.s / 224) * 86) * f;
          const d = (4 + Math.log2(L.c) * 2.6) * f;
          const dx = d * 0.7, dy = d * 0.5;
          const x0 = x, y0 = cy - side / 2;
          ctx.fillStyle = rgba(col, 0.1 + 0.3 * lit);
          ctx.strokeStyle = rgba(col, 0.5 + 0.5 * lit);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0 + dx, y0 - dy);
          ctx.lineTo(x0 + dx + side * 0.35, y0 - dy);
          ctx.lineTo(x0 + side * 0.35, y0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x0 + side * 0.35, y0);
          ctx.lineTo(x0 + side * 0.35 + dx, y0 - dy);
          ctx.lineTo(x0 + side * 0.35 + dx, y0 - dy + side);
          ctx.lineTo(x0 + side * 0.35, y0 + side);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = rgba(col, 0.18 + 0.4 * lit);
          ctx.fillRect(x0, y0, side * 0.35, side);
          ctx.strokeRect(x0, y0, side * 0.35, side);
          text(ctx, `${L.s}²×${L.c}`, x + 10, cy + 70, { mono: true, size: 9, c: lit ? '#fff' : C.dim, align: 'center' });
        } else {
          const hh = 30 + (Math.log2(L.c) - 9) * 22;
          ctx.fillStyle = rgba(col, 0.18 + 0.4 * lit);
          ctx.strokeStyle = rgba(col, 0.6 + 0.4 * lit);
          pill(ctx, x + 4, cy - hh / 2, 9, hh, 4);
          ctx.fill();
          ctx.stroke();
          text(ctx, String(L.c), x + 9, cy + 70, { mono: true, size: 9, c: lit ? '#fff' : C.dim, align: 'center' });
        }
        text(ctx, L.n, x + 10, cy - 66, { size: 10, weight: lit ? 700 : 500, c: lit ? '#fff' : C.dim, align: 'center' });
        if (lit) dot(ctx, x + 10, cy + 82, 2.5, col, 8);
      });
      text(ctx, '8 learned layers  ·  650k neurons  ·  60M parameters', 14, 20, { size: 10.5, weight: 600, c: C.text });
      return;
    }
    // Overlapping pooling: z=3 window, s=2 stride
    const cell = Math.min(24, (h - 70) / 7);
    const gx = 40, gy = 40;
    const k = Math.floor(t / 0.8) % 9;
    const wr = Math.floor(k / 3) * 2, wc = (k % 3) * 2;
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 7; c++) {
        const inWin = r >= wr && r < wr + 3 && c >= wc && c < wc + 3;
        const prev = k > 0 ? [Math.floor((k - 1) / 3) * 2, ((k - 1) % 3) * 2] : [-9, -9];
        const overlap = inWin && r >= prev[0] && r < prev[0] + 3 && c >= prev[1] && c < prev[1] + 3;
        ctx.fillStyle = overlap ? rgba(C.yellow, 0.45) : inWin ? rgba(accent, 0.35) : 'rgba(255,255,255,0.05)';
        ctx.fillRect(gx + c * cell + 1, gy + r * cell + 1, cell - 2, cell - 2);
        text(ctx, String(POOL_GRID[r][c]), gx + c * cell + cell / 2, gy + r * cell + cell / 2 + 4, { mono: true, size: 10, align: 'center', c: inWin ? '#fff' : C.dim });
      }
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(gx + wc * cell, gy + wr * cell, cell * 3, cell * 3);
    ctx.restore();
    const ox = gx + 7 * cell + 60;
    for (let q = 0; q < 9; q++) {
      const r = Math.floor(q / 3), c = q % 3;
      let mx = 0;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) mx = Math.max(mx, POOL_GRID[r * 2 + a][c * 2 + b]);
      const on = q <= k;
      ctx.fillStyle = q === k ? rgba(accent, 0.6) : on ? rgba(accent, 0.22) : 'rgba(255,255,255,0.04)';
      ctx.fillRect(ox + c * cell * 1.3, gy + cell + r * cell * 1.3, cell * 1.3 - 3, cell * 1.3 - 3);
      if (on) text(ctx, String(mx), ox + c * cell * 1.3 + cell * 0.63, gy + cell + r * cell * 1.3 + cell * 0.75, { mono: true, size: 12, weight: 700, align: 'center' });
    }
    text(ctx, '7×7 feature map', gx, gy - 12, { size: 9.5, weight: 600, c: C.dim });
    text(ctx, 'max-pooled 3×3', ox, gy - 12, { size: 9.5, weight: 600, c: C.dim });
    text(ctx, 'window 3, stride 2 → neighbours overlap (yellow)', 14, h - 14, { size: 10.5, c: C.yellow });
    text(ctx, 'cut top-1 error by 0.4 pts vs. non-overlapping', w - 14, h - 14, { size: 10, c: C.dim, align: 'right' });
  };
  return (
    <>
      <Canvas draw={draw} label="AlexNet layer volumes, and overlapping max pooling" />
      <Controls>
        <Segmented accent={accent} value={mode} onChange={setMode} options={[{ id: 'arch', label: 'Architecture' }, { id: 'pool', label: 'Overlapping pooling' }]} />
        <Hint>Spatial size shrinks while channels grow</Hint>
      </Controls>
    </>
  );
}

/* alex-p5 · random 224 crops + flips of a 256 image, and dropout */
let PHOTO: HTMLCanvasElement | null = null;
function photo() {
  if (PHOTO) return PHOTO;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, 160);
  sky.addColorStop(0, '#2b4c8f');
  sky.addColorStop(1, '#f2a65a');
  g.fillStyle = sky;
  g.fillRect(0, 0, 256, 160);
  g.fillStyle = '#ffe2a0';
  g.beginPath();
  g.arc(70, 120, 26, 0, Math.PI * 2);
  g.fill();
  const sea = g.createLinearGradient(0, 150, 0, 256);
  sea.addColorStop(0, '#1d5d8a');
  sea.addColorStop(1, '#0a2238');
  g.fillStyle = sea;
  g.fillRect(0, 150, 256, 106);
  for (let i = 0; i < 18; i++) {
    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.beginPath();
    g.moveTo((i * 37) % 256, 165 + i * 5);
    g.lineTo(((i * 37) % 256) + 30, 165 + i * 5);
    g.stroke();
  }
  g.fillStyle = '#3a2416';
  g.beginPath();
  g.moveTo(130, 175);
  g.lineTo(210, 175);
  g.lineTo(196, 192);
  g.lineTo(142, 192);
  g.fill();
  g.fillStyle = '#f4f1ea';
  g.beginPath();
  g.moveTo(170, 172);
  g.lineTo(170, 92);
  g.lineTo(205, 168);
  g.fill();
  g.fillStyle = '#e8c070';
  g.beginPath();
  g.moveTo(165, 172);
  g.lineTo(165, 104);
  g.lineTo(138, 168);
  g.fill();
  PHOTO = c;
  return c;
}

function AugmentScene({ accent }: SceneProps) {
  const s = useRef({ cx: 16, cy: 16, tx: 16, ty: 16, flip: 1, flipV: 1, hue: 0, next: 0, variant: 1, mask: [] as boolean[], mt: 0 });
  const draw: Draw = (ctx, w, h, t, dt) => {
    const S = s.current;
    if (t > S.next) {
      S.next = t + 1.2;
      S.tx = Math.floor(Math.random() * 33);
      S.ty = Math.floor(Math.random() * 33);
      S.flip = Math.random() > 0.5 ? -1 : 1;
      S.hue = (Math.random() - 0.5) * 0.5;
      S.variant = S.tx * 33 + S.ty + (S.flip < 0 ? 1089 : 0);
    }
    S.cx = approach(S.cx, S.tx, 9, dt);
    S.cy = approach(S.cy, S.ty, 9, dt);
    S.flipV = approach(S.flipV, S.flip, 10, dt);
    const src = photo();
    const sz = h - 64;
    const sx = Math.max(16, (w - (sz * 2 + 34 + 70)) / 2), sy = 36;
    const sc = sz / 256;
    ctx.globalAlpha = 0.55;
    ctx.drawImage(src, sx, sy, sz, sz);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx + S.cx * sc, sy + S.cy * sc, 224 * sc, 224 * sc);
    ctx.clip();
    ctx.drawImage(src, sx, sy, sz, sz);
    ctx.restore();
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + S.cx * sc, sy + S.cy * sc, 224 * sc, 224 * sc);
    ctx.restore();
    text(ctx, '256 × 256 source', sx, sy - 10, { size: 9.5, weight: 600, c: C.dim });
    // Output crop
    const ox = sx + sz + 34;
    ctx.save();
    ctx.translate(ox + sz / 2, sy + sz / 2);
    ctx.scale(S.flipV, 1);
    ctx.drawImage(src, S.cx, S.cy, 224, 224, -sz / 2, -sz / 2, sz, sz);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = S.hue > 0 ? rgba(C.orange, S.hue) : rgba(C.blue, -S.hue);
    ctx.fillRect(ox, sy, sz, sz);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.strokeRect(ox, sy, sz, sz);
    text(ctx, `224 crop${S.flip < 0 ? ' · flipped' : ''} · PCA colour shift`, ox, sy - 10, { size: 9.5, weight: 600, c: C.dim });
    text(ctx, '→', sx + sz + 12, sy + sz / 2 + 5, { size: 16, c: accent });
    text(ctx, `variant ${S.variant.toLocaleString()} of 2,048`, sx, h - 12, { mono: true, size: 10.5 });
    // Dropout column
    const dx = ox + sz + 30;
    if (dx < w - 30) {
      S.mt += dt;
      if (S.mt > 0.3 || !S.mask.length) {
        S.mt = 0;
        S.mask = Array.from({ length: 10 }, () => Math.random() > 0.5);
      }
      const gap = (sz - 10) / 9;
      S.mask.forEach((on, i) => dot(ctx, dx + 10, sy + 5 + i * gap, 5, on ? accent : 'rgba(255,255,255,0.1)', on ? 7 : 0));
      text(ctx, 'fc dropout', dx - 6, sy - 10, { size: 9.5, weight: 600, c: C.dim });
      text(ctx, 'p = 0.5', dx - 2, h - 12, { mono: true, size: 10.5, c: C.dim });
    }
  };
  return <Canvas draw={draw} label="Random crops and flips of a training photo, plus neurons dropping out" />;
}

/* alex-p6 · ILSVRC-2012 leaderboard and the error timeline */
const ILSVRC = [
  { n: 'SuperVision (AlexNet)', e: 15.3 },
  { n: 'ISI', e: 26.2 },
  { n: 'Oxford VGG', e: 27.0 },
  { n: 'XRCE / INRIA', e: 27.1 },
  { n: 'Univ. of Amsterdam', e: 29.6 },
];
const TIMELINE: Array<[number, number]> = [[2010, 28.2], [2011, 25.8], [2012, 15.3], [2013, 11.7], [2014, 6.7], [2015, 3.57]];

function ResultsScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const L = 10;
    const p = ease(seg(t, L, 0.2, 2.2));
    const lw = w * 0.5;
    const bx = 160, bw = lw - bx - 50;
    text(ctx, 'ILSVRC-2012 · TOP-5 ERROR', 14, 22, { size: 9.5, weight: 600, c: C.dim });
    ILSVRC.forEach((r, i) => {
      const y = 44 + i * ((h - 70) / ILSVRC.length);
      const win = i === 0;
      text(ctx, r.n, 14, y + 9, { size: 10.5, weight: win ? 700 : 500, c: win ? accent : C.text });
      const v = (r.e / 32) * bw * p;
      const g = ctx.createLinearGradient(bx, 0, bx + v, 0);
      g.addColorStop(0, rgba(win ? accent : '#8e8e93', 0.35));
      g.addColorStop(1, win ? accent : '#8e8e93');
      ctx.fillStyle = g;
      pill(ctx, bx, y, Math.max(3, v), 13, 6);
      ctx.fill();
      text(ctx, `${(r.e * p).toFixed(1)}%`, bx + v + 6, y + 10, { mono: true, size: 10.5, weight: 700, c: win ? '#fff' : C.dim });
    });
    const gp = ease(seg(t, L, 2.2, 3));
    if (gp > 0) {
      const y1 = 44 + 6, y2 = 44 + (h - 70) / ILSVRC.length + 6;
      const xa = bx + (15.3 / 32) * bw, xb = bx + (26.2 / 32) * bw;
      ctx.globalAlpha = gp;
      ctx.strokeStyle = C.yellow;
      ctx.beginPath();
      ctx.moveTo(xa, y1 - 10);
      ctx.lineTo(xb, y1 - 10);
      ctx.stroke();
      text(ctx, '−10.9 pts', (xa + xb) / 2, y1 - 14, { size: 10.5, weight: 800, c: C.yellow, align: 'center' });
      ctx.globalAlpha = 1;
      void y2;
    }
    const q = ease(seg(t, L, 3, 8));
    lineChart(ctx, lw + 40, 40, w - lw - 60, h - 86, {
      xr: [2010, 2015],
      yr: [0, 30],
      progress: q,
      series: [{ pts: TIMELINE, color: accent, width: 2.6 }],
      xTicks: [[2010, '10'], [2012, '12'], [2014, '14'], [2015, '15']],
      yTicks: [[0, '0'], [10, '10'], [20, '20'], [30, '30']],
      yLabel: 'WINNING TOP-5 ERROR %',
      hlines: [{ y: 5.1, label: 'human ≈ 5.1%', color: C.green }],
    });
  };
  return <Canvas draw={draw} label="ILSVRC 2012 leaderboard, and how winning error fell after AlexNet" />;
}

export const ALEXNET_SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  'alex-p1': DatasetScene,
  'alex-p2': ReluRaceScene,
  'alex-p3': TwoGpuScene,
  'alex-p4': ArchitectureScene,
  'alex-p5': AugmentScene,
  'alex-p6': ResultsScene,
};
