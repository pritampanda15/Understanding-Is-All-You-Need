import { useRef, useState, type ReactNode } from 'react';
import {
  C, Canvas, Controls, Hint, Segmented, Slider, clamp, dot, ease, lerp, lineChart, pill, rgba, seg, text,
  type Draw, type SceneProps,
} from '../stage';

/** Step-LR training curve: plateau, then sharp drops at the learning-rate cuts (x in k-iterations or epochs). */
function stepCurve(start: number, levels: number[], cuts: number[], xmax: number, wobble = 0.003) {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 160; i++) {
    const x = (i / 160) * xmax;
    let y = levels[0] + (start - levels[0]) * Math.exp(-x / (cuts[0] / 6));
    cuts.forEach((c, k) => {
      if (x >= c) y = levels[k + 1] + (y - levels[k + 1]) * Math.exp(-(x - c) / (xmax / 60));
    });
    pts.push([x, y + wobble * Math.sin(x * 1.7) * (x < cuts[0] ? 1 : 0.3)]);
  }
  return pts;
}

/* res-p1 · Degradation: the 56-layer plain net is worse on TRAINING data (after Fig. 1) */
function DegradationScene({ accent }: SceneProps) {
  const tr20 = stepCurve(0.6, [0.12, 0.05, 0.03], [32, 48], 64);
  const tr56 = stepCurve(0.6, [0.17, 0.095, 0.075], [32, 48], 64);
  const te20 = stepCurve(0.6, [0.17, 0.095, 0.085], [32, 48], 64);
  const te56 = stepCurve(0.6, [0.2, 0.125, 0.115], [32, 48], 64);
  const draw: Draw = (ctx, w, h, t) => {
    const p = ease(seg(t, 11, 0.3, 7.5));
    const pw = (w - 90) / 2;
    const opts = (title: string, a: typeof tr20, b: typeof tr20) => ({
      xr: [0, 64] as [number, number],
      yr: [0, 0.3] as [number, number],
      progress: p,
      series: [
        { pts: a, color: C.cyan, label: '20-layer' },
        { pts: b, color: C.pink, label: '56-layer', width: 2.6 },
      ],
      xTicks: [[0, '0'], [32, '32k'], [64, '64k']] as Array<[number, string]>,
      yTicks: [[0, '0'], [0.1, '10'], [0.2, '20'], [0.3, '30']] as Array<[number, string]>,
      yLabel: title,
    });
    lineChart(ctx, 40, 34, pw - 40, h - 82, opts('TRAINING ERROR %', tr20, tr56));
    lineChart(ctx, 40 + pw + 30, 34, pw - 40, h - 82, opts('TEST ERROR %', te20, te56));
    const k = ease(seg(t, 11, 7.5, 8.3));
    if (k > 0) {
      ctx.globalAlpha = k;
      text(ctx, 'Deeper is worse even on the training set, so this is not overfitting.', w / 2, h - 14, { size: 11, weight: 700, c: C.yellow, align: 'center' });
      ctx.globalAlpha = 1;
    } else text(ctx, 'plain nets on CIFAR-10 · shape after Fig. 1', w / 2, h - 14, { size: 10, c: C.dim, align: 'center' });
    void accent;
  };
  return <Canvas draw={draw} label="Training and test error of 20 and 56 layer plain networks: the deeper one is worse on both" />;
}

/* res-p2 · H(x) = F(x) + x with live waveforms */
function ResidualBlockScene({ accent }: SceneProps) {
  const [f, setF] = useState(0.35);
  const fRef = useRef(f);
  fRef.current = f;
  const draw: Draw = (ctx, w, h, t) => {
    const F = fRef.current;
    const x = (u: number) => Math.sin(u * 2) * 0.55 + Math.sin(u * 5.3) * 0.2;
    const r = (u: number) => F * Math.sin(u * 9) * Math.exp(-((Math.sin(u) - 0.3) ** 2) * 3) * 0.7;
    const top = 26, bh = h * 0.42;
    const inX = 40, outX = w - 40, my = top + bh * 0.62;
    const l1 = w * 0.36, l2 = w * 0.58, plus = w * 0.78;
    // Paths
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(inX, my);
    ctx.lineTo(outX, my);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.green, 0.55);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(inX + 40, my);
    ctx.bezierCurveTo(inX + 80, top - 6, plus - 40, top - 6, plus, my - 12);
    ctx.stroke();
    text(ctx, 'identity shortcut  x  (0 parameters)', (inX + plus) / 2, top + 4, { size: 10, weight: 600, c: C.green, align: 'center' });
    // Particles
    ctx.globalCompositeOperation = 'lighter';
    for (let n = 0; n < 8; n++) {
      const u = (t * 0.35 + n / 8) % 1;
      dot(ctx, lerp(inX, outX, u), my, 2.2, rgba(accent, 0.3 + F * 0.7), 6);
      const b = u;
      const bx = (1 - b) ** 3 * (inX + 40) + 3 * (1 - b) ** 2 * b * (inX + 80) + 3 * (1 - b) * b * b * (plus - 40) + b ** 3 * plus;
      const by = (1 - b) ** 3 * my + 3 * (1 - b) ** 2 * b * (top - 6) + 3 * (1 - b) * b * b * (top - 6) + b ** 3 * (my - 12);
      dot(ctx, bx, by, 2.2, C.green, 6);
    }
    ctx.globalCompositeOperation = 'source-over';
    const box = (cx: number, lab: string) => {
      ctx.fillStyle = '#14141c';
      pill(ctx, cx - 38, my - 15, 76, 30, 8);
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.4 + 0.6 * F);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      text(ctx, lab, cx, my + 4, { size: 10.5, weight: 600, align: 'center' });
    };
    box(l1, 'weight · ReLU');
    box(l2, 'weight');
    dot(ctx, plus, my, 12, '#14141c');
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, '+', plus, my + 5, { size: 15, weight: 700, align: 'center' });
    text(ctx, 'x', inX - 10, my + 4, { size: 12, weight: 700, mono: true, align: 'right' });
    text(ctx, 'H(x)', outX + 2, my - 10, { size: 11, weight: 700, mono: true, align: 'right' });
    text(ctx, 'F(x)', (l1 + l2) / 2, my + 32, { size: 11, weight: 700, mono: true, align: 'center', c: accent });
    // Scopes
    const sy = top + bh + 20, sh = h - sy - 16, gap = 14;
    const sw = (w - 28 - gap * 2) / 3;
    const scope = (i: number, lab: string, fn: (u: number) => number, col: string) => {
      const sx = 14 + i * (sw + gap);
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      pill(ctx, sx, sy, sw, sh, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.shadowColor = col;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let k = 0; k <= 80; k++) {
        const u = (k / 80) * 6 + t * 1.2;
        const yy = sy + sh / 2 - fn(u) * sh * 0.4;
        if (k === 0) ctx.moveTo(sx + (k / 80) * sw, yy);
        else ctx.lineTo(sx + (k / 80) * sw, yy);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      text(ctx, lab, sx + 8, sy + 14, { size: 10, weight: 700, mono: true, c: col });
    };
    scope(0, 'x', x, C.green);
    scope(1, 'F(x) — the small fix', r, accent);
    scope(2, 'H(x) = F(x) + x', (u) => x(u) + r(u), '#fff');
  };
  return (
    <>
      <Canvas draw={draw} height={270} label="A residual block: the input passes through unchanged and the layers only add a small correction" />
      <Controls>
        <Slider label="Correction F learns" value={f} min={0} max={1} step={0.01} onChange={setF} accent={accent} display={f.toFixed(2)} />
        <Hint>{f < 0.05 ? 'F ≈ 0: the block is a perfect identity for free' : 'Layers only learn the difference'}</Hint>
      </Controls>
    </>
  );
}

/* res-p3 · Gradient through 30 layers: plain vs shortcut */
function GradientHighwayScene({ accent }: SceneProps) {
  const N = 30;
  const draw: Draw = (ctx, w, h, t) => {
    const rows = [
      { n: 'plain', col: C.pink, g: (k: number) => Math.pow(0.8, k) },
      { n: 'residual', col: accent, g: (k: number) => Math.pow(1.004, k) * (0.96 + 0.04 * Math.sin(k)) },
    ];
    const x0 = 92, x1 = w - 86;
    const rowH = (h - 60) / 2;
    const pulse = (t * 0.45) % 1;
    rows.forEach((r, ri) => {
      const base = 40 + ri * rowH + rowH - 16;
      text(ctx, r.n, 14, base - rowH / 2 + 10, { size: 11.5, weight: 700, c: r.col });
      for (let k = 0; k < N; k++) {
        const x = x1 - (k / (N - 1)) * (x1 - x0);
        const g = r.g(k);
        const mag = clamp(1 + Math.log10(g) / 3, 0.02, 1);
        const bh = mag * (rowH - 30);
        const reached = k / (N - 1) <= pulse;
        ctx.fillStyle = rgba(r.col, reached ? 0.25 + 0.75 * mag : 0.1);
        pill(ctx, x - 3, base - bh, 6, bh, 3);
        ctx.fill();
        if (ri === 1 && k < N - 1 && k % 2 === 0) {
          const xn = x1 - ((k + 2) / (N - 1)) * (x1 - x0);
          ctx.strokeStyle = rgba(r.col, 0.25);
          ctx.beginPath();
          ctx.moveTo(x, base + 4);
          ctx.quadraticCurveTo((x + xn) / 2, base + 14, xn, base + 4);
          ctx.stroke();
        }
      }
      const final = r.g(N - 1);
      text(ctx, final < 0.01 ? final.toExponential(1) : final.toFixed(2), w - 14, base - 4, { mono: true, size: 11, weight: 700, align: 'right', c: final < 0.01 ? C.pink : C.green });
      const px = x1 - pulse * (x1 - x0);
      ctx.globalCompositeOperation = 'lighter';
      const gm = clamp(1 + Math.log10(r.g(pulse * (N - 1))) / 3, 0.05, 1);
      dot(ctx, px, base + 8, 3 * gm + 1, rgba('#ffffff', gm), 10 * gm);
      ctx.globalCompositeOperation = 'source-over';
    });
    text(ctx, '← gradient flowing back from the loss, layer by layer', x0, 22, { size: 10, c: C.dim });
    text(ctx, 'at layer 1', w - 14, 22, { size: 10, c: C.dim, align: 'right' });
  };
  return (
    <>
      <Canvas draw={draw} label="Gradient magnitude across 30 layers: it vanishes in a plain net and survives with shortcuts" />
      <Controls>
        <Hint>∂(F(x)+x)/∂x = ∂F/∂x + 1. The “+1” is a free lane the gradient can always take.</Hint>
      </Controls>
    </>
  );
}

/* res-p4 · Bottleneck block + depth vs FLOPs */
const FLOPS = [
  { n: 'VGG-16', d: 16, f: 15.3, vgg: true },
  { n: 'VGG-19', d: 19, f: 19.6, vgg: true },
  { n: 'ResNet-34', d: 34, f: 3.6 },
  { n: 'ResNet-50', d: 50, f: 3.8 },
  { n: 'ResNet-101', d: 101, f: 7.6 },
  { n: 'ResNet-152', d: 152, f: 11.3 },
];

function BottleneckScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    // Bottleneck: 256 → 64 → 64 → 256
    const lw = w * 0.4;
    const stages = [
      { c: 256, lab: '256-d in' },
      { c: 64, lab: '1×1, 64' },
      { c: 64, lab: '3×3, 64' },
      { c: 256, lab: '1×1, 256' },
    ];
    const cy = h / 2 + 4;
    const sx = (i: number) => 26 + i * ((lw - 40) / 3);
    const ph = (t * 0.6) % 1;
    stages.forEach((s, i) => {
      const bh = (s.c / 256) * (h - 110);
      const lit = Math.abs(ph * 4 - i - 0.5) < 0.5;
      ctx.fillStyle = rgba(accent, lit ? 0.6 : 0.2);
      ctx.strokeStyle = rgba(accent, 0.8);
      pill(ctx, sx(i) - 8, cy - bh / 2, 16, bh, 5);
      ctx.fill();
      ctx.stroke();
      text(ctx, s.lab, sx(i), cy + (h - 110) / 2 + 18, { size: 9.5, mono: true, c: lit ? '#fff' : C.dim, align: 'center' });
    });
    ctx.strokeStyle = rgba(C.green, 0.6);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx(0), cy - (h - 110) / 2 - 6);
    ctx.quadraticCurveTo((sx(0) + sx(3)) / 2, 8, sx(3), cy - (h - 110) / 2 - 6);
    ctx.stroke();
    text(ctx, '+ x', (sx(0) + sx(3)) / 2, 24, { size: 10.5, weight: 700, c: C.green, align: 'center' });
    // Scatter
    const X = lw + 50, Y = 30, W = w - X - 20, H = h - 70;
    const px = (d: number) => X + (d / 160) * W;
    const py = (f: number) => Y + H - (f / 21) * H;
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(X, Y);
    ctx.lineTo(X, Y + H);
    ctx.lineTo(X + W, Y + H);
    ctx.stroke();
    [0, 10, 20].forEach((v) => text(ctx, String(v), X - 6, py(v) + 3, { size: 9.5, mono: true, c: C.dim, align: 'right' }));
    [0, 50, 100, 150].forEach((v) => text(ctx, String(v), px(v), Y + H + 14, { size: 9.5, mono: true, c: C.dim, align: 'center' }));
    text(ctx, 'GFLOPs', X, Y - 10, { size: 9.5, weight: 600, c: C.dim });
    text(ctx, 'layers', X + W, Y + H + 28, { size: 9.5, c: C.dim, align: 'right' });
    FLOPS.forEach((m, i) => {
      const k = ease(seg(t, 9, 0.4 + i * 0.5, 1.0 + i * 0.5));
      if (k <= 0) return;
      const col = m.vgg ? C.orange : accent;
      dot(ctx, px(m.d), py(m.f), 6 * k, col, 10 * k);
      ctx.globalAlpha = k;
      text(ctx, m.n, px(m.d) + (m.d > 130 ? -10 : 10), py(m.f) - 8, { size: 10, weight: 700, c: col, align: m.d > 130 ? 'right' : 'left' });
      text(ctx, `${m.f}`, px(m.d) + (m.d > 130 ? -10 : 10), py(m.f) + 14, { size: 9.5, mono: true, c: C.dim, align: m.d > 130 ? 'right' : 'left' });
      ctx.globalAlpha = 1;
    });
  };
  return <Canvas draw={draw} label="A bottleneck block, and depth versus compute: ResNet-152 costs less than VGG-19" />;
}

/* res-p5 · Fig. 4: plain-34 worse than plain-18, ResNet-34 better than ResNet-18 */
function ImageNetCurvesScene({ accent }: SceneProps) {
  const [mode, setMode] = useState<'plain' | 'res'>('res');
  const mRef = useRef(mode);
  mRef.current = mode;
  const curves = {
    plain: [stepCurve(0.9, [0.4, 0.3, 0.2794], [30, 40], 60), stepCurve(0.9, [0.41, 0.31, 0.2854], [30, 40], 60)],
    res: [stepCurve(0.9, [0.4, 0.3, 0.2788], [30, 40], 60), stepCurve(0.9, [0.37, 0.27, 0.2503], [30, 40], 60)],
  };
  const s = useRef({ start: 0, last: mode, t: 0 });
  const draw: Draw = (ctx, w, h, t) => {
    const S = s.current;
    if (S.last !== mRef.current) {
      S.last = mRef.current;
      S.start = t;
    }
    const p = ease((t - S.start) / 4);
    const [a, b] = curves[mRef.current];
    const plain = mRef.current === 'plain';
    const cw = w * 0.66;
    lineChart(ctx, 44, 34, cw - 60, h - 80, {
      xr: [0, 60],
      yr: [0.2, 0.6],
      progress: p,
      series: [
        { pts: a, color: C.cyan, label: plain ? 'plain-18' : 'ResNet-18' },
        { pts: b, color: plain ? C.pink : accent, label: plain ? 'plain-34' : 'ResNet-34', width: 2.6 },
      ],
      xTicks: [[0, '0'], [30, '30'], [60, '60']],
      yTicks: [[0.2, '20'], [0.3, '30'], [0.4, '40'], [0.5, '50']],
      yLabel: 'VAL TOP-1 ERROR %',
      xLabel: 'epochs',
    });
    const rx = cw + 6;
    text(ctx, 'final top-1', rx, 44, { size: 9.5, weight: 600, c: C.dim });
    text(ctx, plain ? '18: 27.94%' : '18: 27.88%', rx, 64, { mono: true, size: 11, c: C.cyan });
    text(ctx, plain ? '34: 28.54%' : '34: 25.03%', rx, 82, { mono: true, size: 11, weight: 700, c: plain ? C.pink : accent });
    text(ctx, plain ? 'deeper got worse' : 'deeper got better', rx, 102, { size: 10.5, weight: 700, c: plain ? C.pink : C.green });
    const k = ease(seg(t, 6, 0, 0.8));
    ctx.fillStyle = rgba(accent, 0.12);
    pill(ctx, rx, h - 98, w - rx - 14, 70, 12);
    ctx.fill();
    text(ctx, `${(3.57 + (1 - k) * 2).toFixed(2)}%`, rx + 12, h - 64, { size: 22, weight: 800, mono: true, c: '#fff' });
    text(ctx, 'ensemble top-5 · human ≈ 5.1%', rx + 12, h - 44, { size: 9.5, c: C.dim });
  };
  return (
    <>
      <Canvas draw={draw} label="ImageNet training curves: plain-34 is worse than plain-18, ResNet-34 is better than ResNet-18" />
      <Controls>
        <Segmented accent={accent} value={mode} onChange={setMode} options={[{ id: 'plain', label: 'Plain nets' }, { id: 'res', label: 'ResNets' }]} />
        <Hint>Same depths, same data. Only the shortcuts differ.</Hint>
      </Controls>
    </>
  );
}

/* res-p6 · The residual stream inside every Transformer */
const WINS = ['ImageNet classification', 'ImageNet detection', 'ImageNet localization', 'COCO detection', 'COCO segmentation'];

function ResidualStreamScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const sx = 60, top = 22, bot = h - 22;
    const N = 4;
    const bh = (bot - top) / N;
    const g = ctx.createLinearGradient(0, bot, 0, top);
    g.addColorStop(0, rgba(accent, 0.25));
    g.addColorStop(1, rgba(accent, 0.7));
    ctx.fillStyle = g;
    pill(ctx, sx - 6, top, 12, bot - top, 6);
    ctx.fill();
    text(ctx, 'residual', sx - 14, bot + 2, { size: 9, c: C.dim, align: 'right' });
    for (let i = 0; i < N; i++) {
      const y = bot - (i + 0.5) * bh;
      const name = i % 2 === 0 ? 'Attention' : 'MLP';
      const bx = sx + 50;
      ctx.strokeStyle = rgba(accent, 0.45);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx + 6, y + bh * 0.25);
      ctx.lineTo(bx, y + bh * 0.25);
      ctx.moveTo(bx + 110, y);
      ctx.quadraticCurveTo(bx + 130, y - bh * 0.3, sx + 6, y - bh * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#14141c';
      pill(ctx, bx, y - 12 + bh * 0.05, 110, 26, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.stroke();
      text(ctx, `LN → ${name}`, bx + 55, y + 5 + bh * 0.05, { size: 10.5, weight: 600, align: 'center' });
      dot(ctx, sx, y - bh * 0.3, 7, '#14141c');
      text(ctx, '+', sx, y - bh * 0.3 + 4, { size: 11, weight: 800, align: 'center', c: accent });
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let n = 0; n < 12; n++) {
      const u = (t * 0.18 + n / 12) % 1;
      dot(ctx, sx, lerp(bot, top, u), 2.4, accent, 8);
    }
    ctx.globalCompositeOperation = 'source-over';
    text(ctx, 'x ← x + Attn(LN(x))', sx + 190, top + 18, { mono: true, size: 10.5, c: C.text });
    text(ctx, 'x ← x + MLP(LN(x))', sx + 190, top + 36, { mono: true, size: 10.5, c: C.text });
    // Badges
    const rx = Math.max(sx + 190, w * 0.55);
    text(ctx, 'ILSVRC & COCO 2015 · 1st place', rx, top + 70, { size: 9.5, weight: 600, c: C.dim });
    WINS.forEach((name, i) => {
      const k = ease(seg(t, 8, 0.3 + i * 0.4, 0.8 + i * 0.4));
      const y = top + 84 + i * 26;
      ctx.globalAlpha = 0.25 + 0.75 * k;
      ctx.fillStyle = rgba(C.yellow, 0.12 * k);
      pill(ctx, rx, y, w - rx - 14, 20, 10);
      ctx.fill();
      text(ctx, `${k > 0.5 ? '✓' : '·'}  ${name}`, rx + 10, y + 14, { size: 10.5, weight: 600, c: k > 0.5 ? C.yellow : C.dim });
      ctx.globalAlpha = 1;
    });
  };
  return <Canvas draw={draw} label="The residual stream inside a Transformer, and ResNet's 2015 competition wins" />;
}

export const RESNET_SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  'res-p1': DegradationScene,
  'res-p2': ResidualBlockScene,
  'res-p3': GradientHighwayScene,
  'res-p4': BottleneckScene,
  'res-p5': ImageNetCurvesScene,
  'res-p6': ResidualStreamScene,
};
