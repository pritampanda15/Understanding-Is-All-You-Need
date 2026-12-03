import { useRef, type ReactNode } from 'react';
import { C, Story, approach, arrow, clamp, dot, ease, gauss, lerp, pill, rgba, rng, text, type SceneProps, type Step, type StoryState } from '../stage';

/*
 * Undergrad foundations, told as short narrated storyboards.
 * Everything drawn is computed live: histograms, slopes, least-squares fits, Gini splits, eigenvectors, PR counts.
 */

type DrawS = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number, s: StoryState) => void;

function axes(ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, xl?: string, yl?: string) {
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0, y0 + h);
  ctx.lineTo(x0 + w, y0 + h);
  ctx.stroke();
  if (xl) text(ctx, xl, x0 + w, y0 + h + 14, { size: 10, c: C.dim, align: 'right' });
  if (yl) text(ctx, yl, x0 + 5, y0 + 9, { size: 10, c: C.dim });
}

function curve(ctx: CanvasRenderingContext2D, f: (x: number) => number, a: number, b: number, px: (x: number) => number, py: (y: number) => number, n = 120) {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    if (i === 0) ctx.moveTo(px(x), py(f(x)));
    else ctx.lineTo(px(x), py(f(x)));
  }
}

/** Least squares polynomial (monomials on [-1, 1]) with ridge penalty λ on non-constant terms. */
function polyFit(xs: number[], ys: number[], deg: number, lam: number): number[] {
  const n = deg + 1;
  const A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  xs.forEach((x, i) => {
    const phi = Array.from({ length: n }, (_, j) => x ** j);
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) A[j][k] += phi[j] * phi[k];
      A[j][n] += phi[j] * ys[i];
    }
  });
  for (let j = 0; j < n; j++) A[j][j] += (j ? lam : 0) + 1e-10;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k];
    }
  }
  return A.map((row, j) => row[n] / row[j]);
}
const polyAt = (w: number[], x: number) => w.reduce((s, c, j) => s + c * x ** j, 0);

/* ───────── Probability & the bell curve ───────── */

const PROB_STEPS: Step[] = [
  { caption: 'Measure the height of random people, one at a time. Each ball is one person, dropping into its height bucket.', dur: 4 },
  { caption: 'Keep measuring. With thousands of people, the pile settles into a smooth hill: most people are near average.', dur: 4 },
  { caption: 'That hill is the bell curve (normal distribution). Two numbers describe it: the middle μ and the spread σ.', dur: 4 },
  { caption: 'Small σ: everyone is close to average. Big σ: heights vary a lot. Same middle, different shape.', dur: 5 },
  { caption: 'Area under the curve is probability. About 68% of people fall within one σ of the middle.', dur: 5 },
];
const BINS = 25;

function ProbabilityScene({ accent }: SceneProps) {
  const s = useRef({ counts: new Array(BINS).fill(0), n: 0, acc: 0, r: rng(3), last: 0, lastAge: 1, sig: 1 });
  const draw: DrawS = (ctx, w, h, _t, dt, { step, k, entered }) => {
    const S = s.current;
    if (entered && step === 0) Object.assign(S, { counts: new Array(BINS).fill(0), n: 0, acc: 0, r: rng(3) });
    const X0 = 30, Y0 = 26, W = w - 50, H = h - 60;
    const px = (z: number) => X0 + ((z + 3.5) / 7) * W;
    const py = (v: number) => Y0 + H - v * H;
    axes(ctx, X0, Y0, W, H, 'height →');
    [-2, -1, 0, 1, 2].forEach((z) => text(ctx, z === 0 ? 'μ' : `${z > 0 ? '+' : '−'}${Math.abs(z)}σ`, px(z), Y0 + H + 14, { size: 9.5, c: C.dim, align: 'center', mono: true }));
    if (step <= 2) {
      const rate = step === 0 ? 3 : 260;
      S.acc += dt * rate;
      while (S.acc >= 1 && S.n < 6000) {
        S.acc -= 1;
        const z = gauss(S.r);
        const b = clamp(Math.floor(((z + 3.5) / 7) * BINS), 0, BINS - 1);
        S.counts[b]++;
        S.n++;
        S.last = b;
        S.lastAge = 0;
      }
      S.lastAge += dt;
      const peak = Math.max(4, ...S.counts);
      const bw = W / BINS;
      S.counts.forEach((c: number, i: number) => {
        const v = (c / peak) * 0.92;
        ctx.fillStyle = rgba(accent, 0.25 + 0.5 * v);
        pill(ctx, X0 + i * bw + 1, py(v), bw - 2, v * H, 3);
        ctx.fill();
      });
      if (step === 0 && S.lastAge < 0.35) {
        const f = ease(S.lastAge / 0.35);
        dot(ctx, X0 + (S.last + 0.5) * bw, lerp(Y0, py((S.counts[S.last] / peak) * 0.92), f), 5, '#fff', 10);
      }
      text(ctx, `${S.n.toLocaleString()} people`, w - 16, 20, { size: 12, weight: 700, mono: true, align: 'right' });
    }
    const sig = step === 3 ? 0.55 + 0.45 * (1 + Math.sin(k * Math.PI * 2 * 1.5 - Math.PI / 2)) : 1;
    S.sig = sig;
    const pdf = (z: number) => Math.exp(-(z * z) / (2 * sig * sig)) / sig;
    if (step >= 2) {
      const al = step === 2 ? ease(k * 2) : 1;
      ctx.save();
      ctx.globalAlpha = al;
      if (step === 4) {
        const kk = ease(k * 1.5);
        ctx.fillStyle = rgba(C.green, 0.35);
        ctx.beginPath();
        ctx.moveTo(px(-kk), py(0));
        for (let z = -kk; z <= kk + 1e-6; z += 0.02) ctx.lineTo(px(z), py(pdf(z) * 0.92));
        ctx.lineTo(px(kk), py(0));
        ctx.fill();
        text(ctx, `${Math.round(100 * erf(kk / Math.SQRT2))}%`, px(0), py(0.35), { size: 22, weight: 800, align: 'center', c: '#fff', mono: true });
      }
      ctx.strokeStyle = step === 2 ? '#fff' : accent;
      ctx.lineWidth = 3;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 10;
      curve(ctx, (z) => pdf(z) * 0.92, -3.5, 3.5, px, (v) => py(Math.min(v, 1.05)));
      ctx.stroke();
      ctx.restore();
      if (step >= 3) text(ctx, `σ = ${sig.toFixed(2)}`, w - 16, 20, { size: 13, weight: 800, mono: true, align: 'right', c: accent });
    }
  };
  return <Story steps={PROB_STEPS} accent={accent} draw={draw} label="A histogram of random heights building into a bell curve, then shading the area within one standard deviation" />;
}
function erf(x: number) {
  // Abramowitz–Stegun 7.1.26, |error| < 1.5e-7
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
  return Math.sign(x) * y;
}

/* ───────── Derivative ───────── */

const DER_STEPS: Step[] = [
  { caption: 'Here is a curve. Pick a point on it. How steep is the curve exactly there?', dur: 3.5 },
  { caption: 'Draw a line through two nearby points: rise ÷ run gives an average steepness.', dur: 3.5 },
  { caption: 'Slide the second point closer and closer. The line settles on the tangent: the slope at that one spot.', dur: 4.5 },
  { caption: 'That slope is the derivative. Uphill means positive, downhill means negative.', dur: 6 },
  { caption: 'Where the slope is zero, you’re at a valley or a peak. Gradient descent hunts for exactly those flat spots.', dur: 5 },
];
const fD = (x: number) => 0.25 * x ** 3 - x;
const dfD = (x: number) => 0.75 * x * x - 1;

function DerivativeScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k }) => {
    const X0 = 30, Y0 = 18, W = w - 50, H = h - 48;
    const px = (x: number) => X0 + ((x + 2.8) / 5.6) * W;
    const py = (y: number) => Y0 + H / 2 - (y / 3.2) * H;
    axes(ctx, X0, Y0, W, H, 'x');
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.moveTo(X0, py(0));
    ctx.lineTo(X0 + W, py(0));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    curve(ctx, fD, -2.8, 2.8, px, py);
    ctx.stroke();
    let x = -1.9;
    if (step === 3) x = -2.3 + 4.6 * (0.5 - 0.5 * Math.cos(k * Math.PI * 2));
    if (step === 4) x = 1.1547 * (Math.sin(t * 0.9) > 0 ? 1 : -1);
    const tanLine = (slope: number, col: string, len = 1.1) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.shadowColor = col;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(px(x - len), py(fD(x) - slope * len));
      ctx.lineTo(px(x + len), py(fD(x) + slope * len));
      ctx.stroke();
      ctx.shadowBlur = 0;
    };
    if (step === 1 || step === 2) {
      const hh = step === 1 ? 1.4 : lerp(1.4, 0.02, ease(k * 1.2));
      const x2 = x + hh;
      const sl = (fD(x2) - fD(x)) / hh;
      tanLine(sl, accent, 1.6);
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px(x), py(fD(x)));
      ctx.lineTo(px(x2), py(fD(x)));
      ctx.lineTo(px(x2), py(fD(x2)));
      ctx.stroke();
      ctx.setLineDash([]);
      dot(ctx, px(x2), py(fD(x2)), 5, C.cyan, 8);
      text(ctx, `run ${hh.toFixed(2)}`, px((x + x2) / 2), py(fD(x)) + 14, { size: 10, c: C.dim, align: 'center', mono: true });
      text(ctx, `rise ÷ run = ${sl.toFixed(2)}`, w - 16, 22, { size: 13, weight: 700, mono: true, align: 'right', c: accent });
    }
    if (step >= 3) {
      const sl = dfD(x);
      const col = sl > 0.05 ? C.green : sl < -0.05 ? C.pink : C.yellow;
      tanLine(sl, col);
      text(ctx, `slope = ${sl.toFixed(2)}`, w - 16, 22, { size: 14, weight: 800, mono: true, align: 'right', c: col });
      text(ctx, sl > 0.05 ? 'uphill' : sl < -0.05 ? 'downhill' : 'flat: peak or valley', w - 16, 40, { size: 11, weight: 600, align: 'right', c: col });
    }
    dot(ctx, px(x), py(fD(x)), 6, '#fff', 12);
  };
  return <Story steps={DER_STEPS} accent={accent} draw={draw} label="A secant line shrinking into the tangent line, showing the derivative as the slope at a point" />;
}

/* ───────── Chain rule ───────── */

const CHAIN_STEPS: Step[] = [
  { caption: 'A chain of two machines: x goes in, the first machine doubles it (g = 2x), the second triples that (y = 3g).', dur: 4 },
  { caption: 'Nudge x a tiny bit and watch what happens down the chain.', dur: 3 },
  { caption: 'g moves 2× as far as x did. That’s the first machine’s local slope.', dur: 3.5 },
  { caption: 'y moves 3× as far as g did, so 3 × 2 = 6× as far as x. Multiply the slopes along the chain.', dur: 4.5 },
  { caption: 'That is the chain rule, and it IS backprop: a network multiplies local slopes backwards, layer by layer.', dur: 5 },
];

function ChainScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step }) => {
    const rows = [
      { name: 'x', scale: 1, col: C.cyan },
      { name: 'g = 2x', scale: 2, col: accent },
      { name: 'y = 3g', scale: 6, col: C.green },
    ];
    const nudge = step >= 1 ? 0.18 * Math.sin(t * 2.4) : 0;
    const base = 0.6;
    const L = 64, R = w - 26;
    const ux = (R - L) / 8;
    rows.forEach((row, i) => {
      const y = 46 + i * ((h - 80) / 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L, y);
      ctx.lineTo(R, y);
      ctx.stroke();
      for (let v = 0; v <= 8; v += 2) {
        ctx.beginPath();
        ctx.moveTo(L + v * ux, y - 4);
        ctx.lineTo(L + v * ux, y + 4);
        ctx.stroke();
        text(ctx, String(v), L + v * ux, y + 16, { size: 9, c: C.dim, align: 'center', mono: true });
      }
      text(ctx, row.name, 12, y + 4, { size: 11.5, weight: 700, c: row.col, mono: true });
      const v0 = base * row.scale;
      const v1 = (base + nudge) * row.scale;
      const show = step === 0 || step === 1 ? i === 0 || step === 0 : step === 2 ? i <= 1 : true;
      if (!show) return;
      if (step >= 1) {
        ctx.fillStyle = rgba(row.col, 0.25);
        ctx.fillRect(L + Math.min(v0, v1) * ux, y - 7, Math.abs(v1 - v0) * ux, 14);
      }
      dot(ctx, L + v1 * ux, y, 7, row.col, 12);
      if (step >= 2 && i > 0) {
        const yPrev = 46 + (i - 1) * ((h - 80) / 2);
        arrow(ctx, w * 0.5, yPrev + 22, w * 0.5, y - 14, 'rgba(255,255,255,0.4)', 1.5);
        text(ctx, `× ${i === 1 ? 2 : 3}`, w * 0.5 + 8, (yPrev + y) / 2 + 4, { size: 12, weight: 800, c: '#fff', mono: true });
      }
      if (step >= 1 && (i === 0 || step >= 2)) text(ctx, `moved ${Math.abs(nudge * row.scale).toFixed(2)}`, R, y - 12, { size: 10.5, align: 'right', c: row.col, mono: true });
    });
    if (step >= 3) {
      text(ctx, 'dy/dx = 3 × 2 = 6', w - 20, h - 12, { size: 13, weight: 800, align: 'right', c: C.green, mono: true });
    }
    if (step === 4) text(ctx, '← backprop multiplies slopes this way', 20, h - 12, { size: 10.5, weight: 600, c: C.pink });
  };
  return <Story steps={CHAIN_STEPS} accent={accent} draw={draw} label="A nudge to x travelling down a chain of two functions, growing by each local slope" />;
}

/* ───────── Learning rate ───────── */

const LR_STEPS: Step[] = [
  { caption: 'The loss is a bowl, and the ball is our model. The slope says which way is downhill.', dur: 3 },
  { caption: 'Learning rate = how big each step is. Too small, and the ball crawls. Training takes forever.', dur: 4.5 },
  { caption: 'Just right: big confident steps that settle at the bottom in a handful of moves.', dur: 4.5 },
  { caption: 'Too big: every step overshoots the bottom, lands higher than before, and the loss explodes.', dur: 4.5 },
  { caption: 'Same model, same data. Only the step size changed. Tuning the learning rate is often the first fix.', dur: 5 },
];
const LRS = [
  { lr: 0.03, name: 'too small', col: C.cyan },
  { lr: 0.35, name: 'just right', col: C.green },
  { lr: 1.08, name: 'too big', col: C.pink },
];
const lrPath = (lr: number) => {
  const p = [-2.4];
  for (let i = 0; i < 18; i++) p.push(p[p.length - 1] * (1 - 2 * lr));
  return p;
};

function LearningRateScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, lt }) => {
    const sw = step === 4 ? w * 0.5 : w;
    const X0 = 24, Y0 = 18, W = sw - 44, H = h - 46;
    const px = (x: number) => X0 + ((x + 3) / 6) * W;
    const py = (y: number) => Y0 + H - (y / 9) * H;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, sw, h);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.5;
    curve(ctx, (x) => x * x, -3, 3, px, py);
    ctx.stroke();
    const runs = step === 0 ? [] : step === 4 ? LRS : [LRS[step - 1]];
    runs.forEach((r) => {
      const path = lrPath(r.lr);
      const n = step === 4 ? 18 : Math.min(18, Math.floor(lt / 0.32));
      ctx.strokeStyle = rgba(r.col, 0.8);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const x = clamp(path[i], -3.2, 3.2);
        if (i === 0) ctx.moveTo(px(x), py(x * x));
        else ctx.lineTo(px(x), py(Math.min(x * x, 10)));
      }
      ctx.stroke();
      const xb = clamp(path[n], -3.2, 3.2);
      dot(ctx, px(xb), py(Math.min(xb * xb, 10)), 7, r.col, 12);
      if (step < 4) {
        text(ctx, `learning rate ${r.lr}  ·  ${r.name}`, sw - 16, 22, { size: 12.5, weight: 800, align: 'right', c: r.col, mono: true });
        text(ctx, `step ${n}  ·  loss ${(path[n] ** 2).toFixed(2)}`, sw - 16, 40, { size: 11, align: 'right', mono: true });
      }
    });
    if (step === 0) {
      dot(ctx, px(-2.4), py(5.76), 7, accent, 12);
      arrow(ctx, px(-2.4) + 8, py(5.76) + 4, px(-1.7), py(2.89) - 6, accent, 2);
    }
    ctx.restore();
    if (step === 4) {
      const lx = w * 0.5 + 24, lw = w - lx - 16, ly = 26, lh = h - 60;
      axes(ctx, lx, ly, lw, lh, 'step →', 'loss');
      LRS.forEach((r, j) => {
        const path = lrPath(r.lr);
        ctx.strokeStyle = r.col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        path.forEach((x, i) => {
          const yy = ly + lh - Math.min(x * x / 6, 1) * lh;
          if (i === 0) ctx.moveTo(lx + (i / 18) * lw, yy);
          else ctx.lineTo(lx + (i / 18) * lw, yy);
        });
        ctx.stroke();
        text(ctx, r.name, lx + lw, ly + 12 + j * 14, { size: 10.5, weight: 700, align: 'right', c: r.col });
      });
    }
  };
  return <Story steps={LR_STEPS} accent={accent} draw={draw} label="Gradient descent on a bowl with a tiny, a good, and a too-large learning rate" />;
}

/* ───────── Momentum & Adam ───────── */

const OPT_STEPS: Step[] = [
  { caption: 'Real loss surfaces have long, narrow valleys. Rings show equal loss; the bottom is the centre.', dur: 3.5 },
  { caption: 'Plain gradient descent points across the valley, not along it, so it zig-zags and wastes steps.', dur: 4.5 },
  { caption: 'Momentum: a heavy ball that remembers its speed. The zig-zags cancel out and it glides down the valley.', dur: 4.5 },
  { caption: 'Adam also gives every direction its own step size: small where it’s steep, big where it’s flat.', dur: 4.5 },
  { caption: 'Same start, three optimizers. That’s why almost every big model, including GPT, trains with Adam.', dur: 5 },
];
const OPT_GRAD = (x: number, y: number) => [0.08 * x, 2.4 * y];
const OPT_PATHS = (() => {
  const N = 90;
  const start = [-4.6, 1.3];
  const sgd = [start.slice()];
  let p = start.slice();
  for (let i = 0; i < N; i++) {
    const g = OPT_GRAD(p[0], p[1]);
    p = [p[0] - 0.78 * g[0], p[1] - 0.78 * g[1]];
    sgd.push(p);
  }
  const mom = [start.slice()];
  p = start.slice();
  let v = [0, 0];
  for (let i = 0; i < N; i++) {
    const g = OPT_GRAD(p[0], p[1]);
    v = [0.85 * v[0] + g[0], 0.85 * v[1] + g[1]];
    p = [p[0] - 0.12 * v[0], p[1] - 0.12 * v[1]];
    mom.push(p);
  }
  const adam = [start.slice()];
  p = start.slice();
  let m = [0, 0], s = [0, 0];
  for (let i = 1; i <= N; i++) {
    const g = OPT_GRAD(p[0], p[1]);
    m = m.map((mm, j) => 0.9 * mm + 0.1 * g[j]);
    s = s.map((ss, j) => 0.999 * ss + 0.001 * g[j] * g[j]);
    p = p.map((pp, j) => pp - (0.3 * (m[j] / (1 - 0.9 ** i))) / (Math.sqrt(s[j] / (1 - 0.999 ** i)) + 1e-8));
    adam.push(p);
  }
  const reach = (path: number[][]) => {
    const i = path.findIndex((q) => Math.hypot(q[0], q[1]) < 0.35);
    return i < 0 ? `${N}+` : String(i);
  };
  return [
    { name: 'plain GD', col: C.pink, path: sgd, steps: reach(sgd) },
    { name: 'momentum', col: C.orange, path: mom, steps: reach(mom) },
    { name: 'Adam', col: C.green, path: adam, steps: reach(adam) },
  ];
})();

function OptimizerScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, lt }) => {
    const ux = (w - 40) / 10.4, uy = (h - 40) / 3.4;
    const px = (x: number) => w / 2 + x * ux;
    const py = (y: number) => h / 2 - y * uy;
    for (let L = 1; L <= 7; L++) {
      const lv = 0.04 * L * L;
      ctx.strokeStyle = rgba(accent, 0.12 + 0.03 * (8 - L));
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(px(0), py(0), Math.sqrt((2 * lv) / 0.08) * ux, Math.sqrt((2 * lv) / 2.4) * uy, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    dot(ctx, px(0), py(0), 4, '#fff', 8);
    const show = step === 0 ? [] : step === 4 ? OPT_PATHS : [OPT_PATHS[step - 1]];
    show.forEach((o, j) => {
      const n = Math.min(o.path.length - 1, Math.floor(lt * (step === 4 ? 18 : 14)));
      ctx.strokeStyle = o.col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const [x, y] = o.path[i];
        if (i === 0) ctx.moveTo(px(x), py(y));
        else ctx.lineTo(px(x), py(y));
      }
      ctx.stroke();
      const [x, y] = o.path[n];
      dot(ctx, px(x), py(y), 6, o.col, 10);
      text(ctx, `${o.name}: ${o.steps} steps to the bottom`, w - 14, 20 + j * 16, { size: 11, weight: 700, align: 'right', c: o.col, mono: true });
    });
    if (step === 0) dot(ctx, px(-4.6), py(1.3), 6, '#fff', 10);
  };
  return <Story steps={OPT_STEPS} accent={accent} draw={draw} label="Plain gradient descent zig-zagging down a narrow valley, compared with momentum and Adam" />;
}

/* ───────── Normalization ───────── */

const NORM_PTS = (() => {
  const r = rng(21);
  return Array.from({ length: 60 }, () => {
    const age = 22 + r() * 45;
    return { age, inc: 25 + age * 1.6 + gauss(r) * 28 };
  });
})();
const NM = {
  ma: NORM_PTS.reduce((a, p) => a + p.age, 0) / NORM_PTS.length,
  mi: NORM_PTS.reduce((a, p) => a + p.inc, 0) / NORM_PTS.length,
  sa: 0,
  si: 0,
};
NM.sa = Math.sqrt(NORM_PTS.reduce((a, p) => a + (p.age - NM.ma) ** 2, 0) / NORM_PTS.length);
NM.si = Math.sqrt(NORM_PTS.reduce((a, p) => a + (p.inc - NM.mi) ** 2, 0) / NORM_PTS.length);
const NORM_STEPS: Step[] = [
  { caption: 'Two features: age (20–70) and income ($20k–200k). Drawn at the same scale, income towers over age.', dur: 4 },
  { caption: 'Step 1: subtract each feature’s average. Now the cloud sits right on zero.', dur: 3.5 },
  { caption: 'Step 2: divide by each feature’s spread. Both features now speak the same “units”.', dur: 3.5 },
  { caption: 'Why bother? Unscaled, the loss is a stretched canyon and descent zig-zags. Scaled, it’s a round bowl, so it walks straight.', dur: 6 },
  { caption: 'Batch normalization does this between the layers of a network, on every mini-batch.', dur: 4 },
];

function NormalizationScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k }) => {
    if (step === 3) {
      const half = w / 2;
      [0, 1].forEach((side) => {
        const cx = side * half + half / 2, cy = h / 2 + 6;
        const rx = side ? 0.34 * Math.min(half, h) : half * 0.44, ry = side ? rx : h * 0.09;
        for (let L = 1; L <= 5; L++) {
          ctx.strokeStyle = rgba(accent, 0.15 + 0.06 * L);
          ctx.beginPath();
          ctx.ellipse(cx, cy, (rx * L) / 5, (ry * L) / 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        const pts: Array<[number, number]> = [];
        if (side === 0) {
          let x = -rx * 0.95, y = ry * 0.9;
          for (let i = 0; i < 14; i++) {
            pts.push([x, y]);
            x *= 0.86;
            y *= -0.8;
          }
        } else for (let i = 0; i < 6; i++) pts.push([-rx * 0.68 * 0.5 ** i, -rx * 0.68 * 0.5 ** i]);
        const n = Math.min(pts.length, 1 + Math.floor(k * 1.6 * pts.length));
        ctx.strokeStyle = side ? C.green : C.pink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        pts.slice(0, n).forEach(([x, y], i) => (i ? ctx.lineTo(cx + x, cy + y) : ctx.moveTo(cx + x, cy + y)));
        ctx.stroke();
        const [lx, ly] = pts[n - 1];
        dot(ctx, cx + lx, cy + ly, 5, side ? C.green : C.pink, 8);
        text(ctx, side ? 'scaled: round bowl' : 'unscaled: stretched canyon', cx, 20, { size: 11.5, weight: 700, align: 'center', c: side ? C.green : C.pink });
      });
      return;
    }
    // Interpolate raw → centered → standardized
    const c = step === 0 ? 0 : step === 1 ? ease(k * 1.4) : 1;
    const sc = step >= 2 ? (step === 2 ? ease(k * 1.4) : 1) : 0;
    const P = NORM_PTS.map((p) => {
      const a = p.age - c * NM.ma, i = p.inc - c * NM.mi;
      return [a / lerp(1, NM.sa, sc), i / lerp(1, NM.si, sc)];
    });
    // Equal units on both axes; fit the view to the current cloud (plus origin)
    const xs = P.map((q) => q[0]).concat(0), ys = P.map((q) => q[1]).concat(0);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const u = Math.min((w - 70) / (maxX - minX || 1), (h - 56) / (maxY - minY || 1));
    const ox = 40 + ((w - 70) - (maxX - minX) * u) / 2 - minX * u, oy = 22 + ((h - 56) + (maxY - minY) * u) / 2 + minY * u;
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.moveTo(0, oy);
    ctx.lineTo(w, oy);
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, h);
    ctx.stroke();
    P.forEach(([x, y]) => dot(ctx, ox + x * u, oy - y * u, 3.5, accent, 3));
    text(ctx, sc > 0.5 ? 'age (std units) →' : 'age →', w - 12, oy - 6, { size: 10, align: 'right', c: C.dim });
    text(ctx, sc > 0.5 ? 'income (std units) ↑' : 'income ($k) ↑', ox + 6, 14, { size: 10, c: C.dim });
    const label = step === 0 ? 'raw numbers' : step === 1 ? 'x − mean' : '(x − mean) ÷ spread';
    text(ctx, label, w - 14, 22, { size: 13, weight: 800, align: 'right', mono: true, c: accent });
  };
  return <Story steps={NORM_STEPS} accent={accent} draw={draw} label="Feature scaling: centering and rescaling two features so the loss surface becomes round" />;
}

/* ───────── Bias–variance ───────── */

const BV = (() => {
  const r = rng(17);
  const f = (x: number) => 0.85 * Math.sin(2.6 * x);
  const tx = Array.from({ length: 14 }, (_, i) => -0.95 + (i / 13) * 1.9 + (r() - 0.5) * 0.08);
  const ty = tx.map((x) => f(x) + gauss(r) * 0.2);
  const vx = Array.from({ length: 40 }, () => -0.95 + r() * 1.9);
  const vy = vx.map((x) => f(x) + gauss(r) * 0.2);
  const mse = (w: number[], xs: number[], ys: number[]) => xs.reduce((a, x, i) => a + (polyAt(w, x) - ys[i]) ** 2, 0) / xs.length;
  const degs = Array.from({ length: 12 }, (_, d) => d + 1);
  const fits = degs.map((d) => polyFit(tx, ty, d, 0));
  const err = fits.map((wt) => ({ tr: mse(wt, tx, ty), te: mse(wt, vx, vy) }));
  return { f, tx, ty, vx, vy, fits, err, mse };
})();
const BV_STEPS: Step[] = [
  { caption: 'The dots come from a hidden smooth pattern (dashed), plus noise. Can a model find the pattern and ignore the noise?', dur: 4 },
  { caption: 'A straight line is too simple. It misses the pattern everywhere. That’s underfitting (high bias).', dur: 4 },
  { caption: 'A gentle curve (degree 3) follows the pattern and shrugs off the noise. Just right.', dur: 4 },
  { caption: 'A wild curve (degree 12) hits every training dot, but new dots (hollow) land far away. That’s overfitting (high variance).', dur: 5 },
  { caption: 'More flexibility always lowers training error, but test error is a U. The sweet spot sits at the bottom.', dur: 5 },
];

function BiasVarianceScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k }) => {
    const pw = step === 4 ? w * 0.52 : w;
    const X0 = 18, Y0 = 16, W = pw - 30, H = h - 34;
    const px = (x: number) => X0 + ((x + 1) / 2) * W;
    const py = (y: number) => Y0 + H / 2 - (y / 2.6) * H;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, pw, h);
    ctx.clip();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    curve(ctx, BV.f, -1, 1, px, py);
    ctx.stroke();
    ctx.setLineDash([]);
    if (step === 3) BV.vx.forEach((x, i) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px(x), py(BV.vy[i]), 3.5, 0, Math.PI * 2);
      ctx.stroke();
    });
    BV.tx.forEach((x, i) => dot(ctx, px(x), py(BV.ty[i]), 4.5, C.yellow, 5));
    const deg = step === 1 ? 1 : step === 2 ? 3 : step >= 3 ? 12 : 0;
    if (deg) {
      const wt = BV.fits[deg - 1];
      const col = deg === 3 ? C.green : deg === 1 ? C.cyan : C.pink;
      ctx.save();
      ctx.beginPath();
      ctx.rect(X0, 0, W * (step === 4 ? 1 : ease(k * 1.6)), h);
      ctx.clip();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = col;
      ctx.shadowBlur = 8;
      curve(ctx, (x) => clamp(polyAt(wt, x), -3, 3), -1, 1, px, py, 300);
      ctx.stroke();
      ctx.restore();
      if (step < 4) {
        const e = BV.err[deg - 1];
        text(ctx, `degree ${deg}`, w - 14, 20, { size: 13, weight: 800, align: 'right', c: col, mono: true });
        text(ctx, `train error ${e.tr.toFixed(3)}`, w - 14, 37, { size: 11, align: 'right', mono: true });
        text(ctx, `test error ${e.te.toFixed(3)}`, w - 14, 52, { size: 11, align: 'right', mono: true, c: e.te > 0.15 ? C.pink : C.text });
      }
    }
    ctx.restore();
    if (step === 4) {
      const lx = w * 0.52 + 26, lw = w - lx - 14, ly = 24, lh = h - 58;
      axes(ctx, lx, ly, lw, lh, 'flexibility (degree) →', 'error');
      const yOf = (e: number) => ly + lh - Math.min(Math.sqrt(e) / 0.75, 1) * lh;
      (['tr', 'te'] as const).forEach((key) => {
        ctx.strokeStyle = key === 'tr' ? C.cyan : C.pink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        BV.err.forEach((e, i) => {
          const x = lx + (i / 11) * lw;
          if (i === 0) ctx.moveTo(x, yOf(e[key]));
          else ctx.lineTo(x, yOf(e[key]));
        });
        ctx.stroke();
      });
      const best = BV.err.reduce((b, e, i) => (e.te < BV.err[b].te ? i : b), 0);
      dot(ctx, lx + (best / 11) * lw, yOf(BV.err[best].te), 6, C.green, 10);
      text(ctx, 'test', lx + lw, yOf(BV.err[11].te) - 6, { size: 10, weight: 700, align: 'right', c: C.pink });
      text(ctx, 'train', lx + lw, yOf(BV.err[11].tr) - 6, { size: 10, weight: 700, align: 'right', c: C.cyan });
      text(ctx, 'sweet spot', lx + (best / 11) * lw, yOf(BV.err[best].te) + 18, { size: 10, weight: 700, align: 'center', c: C.green });
    }
    void accent;
  };
  return <Story steps={BV_STEPS} accent={accent} draw={draw} label="Fitting polynomials of degree 1, 3 and 12 to noisy data to show underfitting and overfitting" />;
}

/* ───────── Regularization ───────── */

const REG_STEPS: Step[] = [
  { caption: 'An overfit model: a wiggly curve driven by HUGE weights (the bars) pulling in opposite directions.', dur: 4 },
  { caption: 'Regularization adds a fee to the loss: loss = misses + λ × (sum of weights²). Big weights now cost extra.', dur: 4.5 },
  { caption: 'Turn λ up and the weights shrink. The curve calms down and stops chasing noise.', dur: 5 },
  { caption: 'Turn it up too far and every weight gets crushed. The curve goes flat and underfits.', dur: 4 },
  { caption: 'In between is the sweet spot. Deep learning calls this weight decay, and nearly every model uses it.', dur: 4.5 },
];

function RegularizationScene({ accent }: SceneProps) {
  const s = useRef({ logLam: -9 });
  const draw: DrawS = (ctx, w, h, _t, dt, { step, k }) => {
    const S = s.current;
    const target = step <= 1 ? -9 : step === 2 ? lerp(-9, -2.6, ease(k * 1.2)) : step === 3 ? lerp(-2.6, 2, ease(k * 1.2)) : -2.6;
    S.logLam = step === 4 ? approach(S.logLam, target, 3, dt) : target;
    const lam = 10 ** S.logLam;
    const wt = polyFit(BV.tx, BV.ty, 12, lam);
    const pw = w * 0.62;
    const X0 = 18, Y0 = 16, W = pw - 26, H = h - 34;
    const px = (x: number) => X0 + ((x + 1) / 2) * W;
    const py = (y: number) => Y0 + H / 2 - (y / 2.6) * H;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, pw, h);
    ctx.clip();
    BV.tx.forEach((x, i) => dot(ctx, px(x), py(BV.ty[i]), 4.5, C.yellow, 5));
    const te = BV.mse(wt, BV.vx, BV.vy);
    const col = te < 0.07 ? C.green : C.pink;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = col;
    ctx.shadowBlur = 8;
    curve(ctx, (x) => clamp(polyAt(wt, x), -3, 3), -1, 1, px, py, 300);
    ctx.stroke();
    ctx.restore();
    // Weight bars (signed log magnitude)
    const bx = pw + 14, bw = w - bx - 14, by = 34, bh = h - 74;
    text(ctx, 'weights', bx, 22, { size: 10, c: C.dim });
    const mid = by + bh / 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.moveTo(bx, mid);
    ctx.lineTo(bx + bw, mid);
    ctx.stroke();
    const cw = bw / wt.length;
    wt.forEach((c, i) => {
      const m = (Math.sign(c) * Math.log10(1 + Math.abs(c))) / 4;
      const hh = clamp(m, -1, 1) * (bh / 2);
      ctx.fillStyle = rgba(c > 0 ? C.cyan : C.orange, 0.85);
      ctx.fillRect(bx + i * cw + 1, hh > 0 ? mid - hh : mid, cw - 2, Math.abs(hh) || 1);
    });
    const sumSq = wt.slice(1).reduce((a, c) => a + c * c, 0);
    text(ctx, `Σw² = ${sumSq > 1e4 ? sumSq.toExponential(1) : sumSq.toFixed(2)}`, bx, h - 26, { size: 10.5, mono: true });
    if (step >= 1) text(ctx, `λ = ${lam < 1e-3 ? lam.toExponential(0) : lam.toFixed(3)}`, bx, h - 10, { size: 11.5, weight: 800, mono: true, c: accent });
  };
  return <Story steps={REG_STEPS} accent={accent} draw={draw} label="Ridge regularization shrinking the weights of an overfit polynomial as lambda increases" />;
}

/* ───────── Decision tree ───────── */

type TNode = { box: number[]; cls: number; n: number; axis?: number; t?: number; l?: TNode; r?: TNode };
const DT_PTS = (() => {
  const r = rng(41);
  return Array.from({ length: 90 }, () => {
    const x = r(), y = r();
    let c = (x < 0.45 && y > 0.62) || (x >= 0.45 && y > 0.32 && x < 0.82) ? 1 : 0;
    if (r() < 0.04) c = 1 - c;
    return { x, y, c };
  });
})();
const gini = (pts: typeof DT_PTS) => {
  if (!pts.length) return 0;
  const p = pts.filter((q) => q.c).length / pts.length;
  return 1 - p * p - (1 - p) * (1 - p);
};
function buildTree(pts: typeof DT_PTS, box: number[], depth: number): TNode {
  const ones = pts.filter((q) => q.c).length;
  const node: TNode = { box, cls: ones * 2 >= pts.length ? 1 : 0, n: pts.length };
  if (depth === 3 || gini(pts) < 0.02 || pts.length < 4) return node;
  let best = { g: Infinity, axis: 0, t: 0 };
  for (const axis of [0, 1])
    for (let t = 0.05; t < 0.96; t += 0.01) {
      const L = pts.filter((q) => (axis ? q.y : q.x) < t), R = pts.filter((q) => (axis ? q.y : q.x) >= t);
      if (L.length < 2 || R.length < 2) continue;
      const g = (L.length * gini(L) + R.length * gini(R)) / pts.length;
      if (g < best.g) best = { g, axis, t };
    }
  if (best.g === Infinity) return node;
  const { axis, t } = best;
  const lb = axis ? [box[0], box[1], box[2], t] : [box[0], box[1], t, box[3]];
  const rb = axis ? [box[0], t, box[2], box[3]] : [t, box[1], box[2], box[3]];
  node.axis = axis;
  node.t = t;
  node.l = buildTree(pts.filter((q) => (axis ? q.y : q.x) < t), lb, depth + 1);
  node.r = buildTree(pts.filter((q) => (axis ? q.y : q.x) >= t), rb, depth + 1);
  return node;
}
const DT_ROOT = buildTree(DT_PTS, [0, 0, 1, 1], 0);
const DT_STEPS: Step[] = [
  { caption: 'Green and grey dots are mixed together. A decision tree sorts them by playing 20 questions.', dur: 3.5 },
  { caption: 'First question: the one cut that best separates the colours, like “is x less than 0.45?”', dur: 4 },
  { caption: 'Each side asks its own next question, splitting the space into smaller boxes.', dur: 4 },
  { caption: 'One more level and almost every box holds a single colour. The questions form a tree (right).', dur: 4 },
  { caption: 'To classify a new point, just answer the questions from the top. Simple, fast and easy to explain.', dur: 5 },
];

function DecisionTreeScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k }) => {
    const ps = Math.min(w * 0.55, h - 24);
    const ox = 14, oy = (h - ps) / 2;
    const X = (v: number) => ox + v * ps, Y = (v: number) => oy + (1 - v) * ps;
    const depth = step === 0 ? 0 : Math.min(step, 3);
    const regions = (n: TNode, d: number) => {
      if (d >= depth || n.axis === undefined) {
        if (depth > 0) {
          ctx.fillStyle = rgba(n.cls ? C.green : '#8e8e93', 0.16);
          ctx.fillRect(X(n.box[0]), Y(n.box[3]), (n.box[2] - n.box[0]) * ps, (n.box[3] - n.box[1]) * ps);
        }
        return;
      }
      regions(n.l!, d + 1);
      regions(n.r!, d + 1);
      const fresh = d === depth - 1 && step <= 3;
      const f = fresh ? ease(k * 1.8) : 1;
      ctx.strokeStyle = fresh ? accent : 'rgba(255,255,255,0.7)';
      ctx.lineWidth = fresh ? 2.5 : 1.5;
      ctx.beginPath();
      if (n.axis === 0) {
        ctx.moveTo(X(n.t!), Y(n.box[1]));
        ctx.lineTo(X(n.t!), Y(lerp(n.box[1], n.box[3], f)));
      } else {
        ctx.moveTo(X(n.box[0]), Y(n.t!));
        ctx.lineTo(X(lerp(n.box[0], n.box[2], f)), Y(n.t!));
      }
      ctx.stroke();
    };
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.strokeRect(ox, oy, ps, ps);
    regions(DT_ROOT, 0);
    DT_PTS.forEach((p) => dot(ctx, X(p.x), Y(p.y), 3.2, p.c ? C.green : '#aeaeb2'));
    // query point walks the tree
    const q = { x: 0.5 + 0.38 * Math.cos(t * 0.5), y: 0.5 + 0.38 * Math.sin(t * 0.7) };
    const path: TNode[] = [];
    let cur: TNode | undefined = DT_ROOT;
    while (cur) {
      path.push(cur);
      if (cur.axis === undefined) break;
      cur = (cur.axis ? q.y : q.x) < cur.t! ? cur.l : cur.r;
    }
    if (step === 4) dot(ctx, X(q.x), Y(q.y), 7, path[path.length - 1].cls ? C.green : '#fff', 12);
    // tree diagram
    const tx0 = ox + ps + 18, tw = w - tx0 - 10;
    const lay = (n: TNode, d: number, a: number, b: number) => {
      if (d > depth) return;
      const x = tx0 + ((a + b) / 2) * tw, y = 28 + d * ((h - 56) / 3);
      const onPath = step === 4 && path.includes(n);
      if (n.axis !== undefined && d < depth) {
        const m = (a + b) / 2;
        [[n.l!, a, m], [n.r!, m, b]].forEach(([c, ca, cb]) => {
          const cx = tx0 + (((ca as number) + (cb as number)) / 2) * tw, cy = 28 + (d + 1) * ((h - 56) / 3);
          ctx.strokeStyle = step === 4 && path.includes(c as TNode) && onPath ? accent : 'rgba(255,255,255,0.3)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(cx, cy);
          ctx.stroke();
          lay(c as TNode, d + 1, ca as number, cb as number);
        });
        const lbl = `${n.axis ? 'y' : 'x'}<${n.t!.toFixed(2)}`;
        ctx.fillStyle = onPath ? accent : '#1c1c22';
        pill(ctx, x - 26, y - 9, 52, 18, 9);
        ctx.fill();
        text(ctx, lbl, x, y + 4, { size: 9.5, weight: 700, mono: true, align: 'center', c: onPath ? '#000' : '#fff' });
      } else {
        dot(ctx, x, y, onPath ? 8 : 6, n.cls ? C.green : '#aeaeb2', onPath ? 10 : 0);
      }
    };
    if (step >= 1) lay(DT_ROOT, 0, 0, 1);
  };
  return <Story steps={DT_STEPS} accent={accent} draw={draw} label="A decision tree splitting 2D data with axis-aligned questions, drawn next to its tree diagram" />;
}

/* ───────── PCA ───────── */

const PCA_PTS = (() => {
  const r = rng(9);
  const a = 0.55;
  return Array.from({ length: 70 }, () => {
    const u = gauss(r) * 1.25, v = gauss(r) * 0.32;
    return [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)];
  });
})();
const PCA = (() => {
  const n = PCA_PTS.length;
  const mx = PCA_PTS.reduce((s, p) => s + p[0], 0) / n, my = PCA_PTS.reduce((s, p) => s + p[1], 0) / n;
  let cxx = 0, cyy = 0, cxy = 0;
  PCA_PTS.forEach(([x, y]) => {
    cxx += (x - mx) ** 2 / n;
    cyy += (y - my) ** 2 / n;
    cxy += ((x - mx) * (y - my)) / n;
  });
  const theta = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
  const varAt = (a: number) => cxx * Math.cos(a) ** 2 + 2 * cxy * Math.cos(a) * Math.sin(a) + cyy * Math.sin(a) ** 2;
  return { mx, my, theta, varAt, total: cxx + cyy };
})();
const PCA_STEPS: Step[] = [
  { caption: 'A cloud of data in 2D. Notice it’s stretched mostly along one diagonal direction.', dur: 3 },
  { caption: 'Spin a line and drop every point onto it. The wider the shadows spread out, the more information that line keeps.', dur: 5.5 },
  { caption: 'The direction with the widest spread is Principal Component 1. It’s the data’s main axis.', dur: 3.5 },
  { caption: 'PC2 is at a right angle to it, and it carries very little spread.', dur: 3.5 },
  { caption: 'Drop PC2 and keep only PC1: two numbers become one, and you still keep most of the information.', dur: 5 },
];

function PCAScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k }) => {
    const u = Math.min(w / 8, h / 4.4);
    const cx = w / 2, cy = h / 2 + 4;
    const P = (x: number, y: number): [number, number] => [cx + (x - PCA.mx) * u, cy - (y - PCA.my) * u];
    let ang = PCA.theta;
    if (step === 0) ang = NaN;
    if (step === 1) ang = PCA.theta - 1.6 + k * Math.PI * 1.25;
    const proj = (p: number[], a: number) => (p[0] - PCA.mx) * Math.cos(a) + (p[1] - PCA.my) * Math.sin(a);
    const squash = step === 4 ? ease(k * 1.4) : 0;
    PCA_PTS.forEach((p) => {
      let [x, y] = [p[0], p[1]];
      if (squash) {
        const d = proj(p, PCA.theta);
        x = lerp(x, PCA.mx + d * Math.cos(PCA.theta), squash);
        y = lerp(y, PCA.my + d * Math.sin(PCA.theta), squash);
      }
      dot(ctx, ...P(x, y), 3.5, accent, 3);
    });
    const line = (a: number, col: string, width: number, lbl?: string) => {
      const L = 4;
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(...P(PCA.mx - L * Math.cos(a), PCA.my - L * Math.sin(a)));
      ctx.lineTo(...P(PCA.mx + L * Math.cos(a), PCA.my + L * Math.sin(a)));
      ctx.stroke();
      if (lbl) {
        const [lx, ly] = P(PCA.mx + 2.6 * Math.cos(a), PCA.my + 2.6 * Math.sin(a));
        text(ctx, lbl, lx + 6, ly - 6, { size: 12, weight: 800, c: col });
      }
    };
    if (!Number.isNaN(ang)) {
      line(ang, step === 1 ? '#fff' : C.green, 2.5, step >= 2 ? 'PC1' : undefined);
      if (step === 1) {
        PCA_PTS.forEach((p) => {
          const d = proj(p, ang);
          const q = P(PCA.mx + d * Math.cos(ang), PCA.my + d * Math.sin(ang));
          ctx.strokeStyle = 'rgba(255,255,255,0.15)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(...P(p[0], p[1]));
          ctx.lineTo(...q);
          ctx.stroke();
          dot(ctx, ...q, 2.5, C.yellow);
        });
      }
      const v = PCA.varAt(ang) / PCA.total;
      text(ctx, `spread kept: ${Math.round(v * 100)}%`, w - 14, 22, { size: 13, weight: 800, align: 'right', mono: true, c: v > 0.9 ? C.green : '#fff' });
    }
    if (step >= 3) {
      ctx.globalAlpha = 1 - squash * 0.6;
      line(PCA.theta + Math.PI / 2, C.pink, 2, 'PC2');
      ctx.globalAlpha = 1;
      text(ctx, `PC2 keeps only ${Math.round((PCA.varAt(PCA.theta + Math.PI / 2) / PCA.total) * 100)}%`, w - 14, 40, { size: 11, align: 'right', mono: true, c: C.pink });
    }
    if (step === 4) text(ctx, '2D → 1D', 14, 22, { size: 14, weight: 800, mono: true, c: C.green });
  };
  return <Story steps={PCA_STEPS} accent={accent} draw={draw} label="Principal component analysis: rotating a line to find the direction of greatest spread and projecting data onto it" />;
}

/* ───────── Precision & recall ───────── */

const PR_EMAILS = (() => {
  const r = rng(29);
  return Array.from({ length: 44 }, (_, i) => {
    const spam = i % 3 === 0;
    return { spam, score: clamp((spam ? 0.68 : 0.36) + gauss(r) * 0.15, 0.02, 0.98), j: r() };
  });
})();
const PR_STEPS: Step[] = [
  { caption: 'A spam filter gives every email a score. Red ones really are spam; blue ones are fine. Higher score = “looks spammy”.', dur: 4 },
  { caption: 'Pick a cut-off. Everything to the right gets flagged as spam.', dur: 3 },
  { caption: 'Count four kinds of results: caught spam ✓, false alarms ✗, missed spam ✗, and correctly passed mail ✓.', dur: 4.5 },
  { caption: 'Precision: of the emails we flagged, how many were really spam? Recall: of all the spam, how much did we catch?', dur: 4.5 },
  { caption: 'Slide the cut-off: stricter means higher precision but lower recall. You can’t max both, so pick what matters more.', dur: 7 },
];

function PrecisionRecallScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k }) => {
    const L = 20, R = w - 20, lineY = h * 0.42;
    const sx = (s: number) => L + s * (R - L);
    const thr = step < 1 ? -1 : step === 4 ? 0.2 + 0.65 * (0.5 - 0.5 * Math.cos(k * Math.PI * 2)) : 0.55;
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.moveTo(L, lineY);
    ctx.lineTo(R, lineY);
    ctx.stroke();
    text(ctx, 'spam score →', R, lineY + 16, { size: 10, c: C.dim, align: 'right' });
    if (thr >= 0) {
      ctx.fillStyle = rgba(accent, 0.1);
      ctx.fillRect(sx(thr), 8, R - sx(thr), lineY - 4);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx(thr), 8);
      ctx.lineTo(sx(thr), lineY + 6);
      ctx.stroke();
      const flip = sx(thr) > R - 70;
      text(ctx, flip ? '← cut-off · flagged →' : 'flagged →', flip ? sx(thr) - 6 : sx(thr) + 6, 20, { size: 10.5, weight: 700, c: accent, align: flip ? 'right' : 'left' });
    }
    let tp = 0, fp = 0, fn = 0, tn = 0;
    PR_EMAILS.forEach((e) => {
      const flagged = e.score >= thr && thr >= 0;
      if (e.spam && flagged) tp++;
      else if (!e.spam && flagged) fp++;
      else if (e.spam) fn++;
      else tn++;
      const y = lineY - 14 - e.j * (lineY - 40);
      dot(ctx, sx(e.score), y, 4.5, e.spam ? C.pink : C.cyan, flagged ? 6 : 0);
      if (step >= 2 && thr >= 0 && ((flagged && !e.spam) || (!flagged && e.spam))) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sx(e.score), y, 7.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    if (step >= 2) {
      const mx = 20, my = lineY + 30, cw = Math.min(90, (w * 0.5 - 30) / 2), ch = (h - my - 12) / 2;
      const cells = [
        ['caught spam', tp, C.green],
        ['false alarm', fp, C.pink],
        ['missed spam', fn, C.pink],
        ['passed mail', tn, C.green],
      ] as const;
      cells.forEach(([lbl, v, col], i) => {
        const x = mx + (i % 2) * cw, y = my + Math.floor(i / 2) * ch;
        ctx.fillStyle = rgba(col, 0.14);
        pill(ctx, x + 2, y + 2, cw - 4, ch - 4, 8);
        ctx.fill();
        text(ctx, String(v), x + cw / 2, y + ch / 2 + 2, { size: 16, weight: 800, mono: true, align: 'center' });
        text(ctx, lbl, x + cw / 2, y + ch / 2 + 15, { size: 9, align: 'center', c: C.dim });
      });
    }
    if (step >= 3) {
      const prec = tp + fp ? tp / (tp + fp) : 1, rec = tp + fn ? tp / (tp + fn) : 0;
      const bx = w * 0.55, bw = w - bx - 20, by = lineY + 40;
      [['precision', prec, C.green], ['recall', rec, C.orange]].forEach(([lbl, v, col], i) => {
        const y = by + i * 34;
        text(ctx, lbl as string, bx, y, { size: 11, weight: 700, c: col as string });
        text(ctx, `${Math.round((v as number) * 100)}%`, bx + bw, y, { size: 11, weight: 800, mono: true, align: 'right', c: col as string });
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        pill(ctx, bx, y + 6, bw, 7, 4);
        ctx.fill();
        ctx.fillStyle = col as string;
        pill(ctx, bx, y + 6, Math.max(3, bw * (v as number)), 7, 4);
        ctx.fill();
      });
    }
  };
  return <Story steps={PR_STEPS} accent={accent} draw={draw} label="Spam scores with a moving threshold, a confusion matrix, and the precision versus recall trade-off" />;
}

export const BASICS2_SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  probability: ProbabilityScene,
  derivative: DerivativeScene,
  'chain-rule': ChainScene,
  'learning-rate': LearningRateScene,
  'momentum-adam': OptimizerScene,
  normalization: NormalizationScene,
  'bias-variance': BiasVarianceScene,
  regularization: RegularizationScene,
  'decision-tree': DecisionTreeScene,
  pca: PCAScene,
  'precision-recall': PrecisionRecallScene,
};
