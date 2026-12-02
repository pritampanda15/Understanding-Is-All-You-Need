import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

/*
 * Each scene is a real simulation drawn on <canvas>: the numbers on screen are computed,
 * not keyframed. Training runs live (logistic regression, XOR backprop, optimizers, ridge fits).
 */

interface JargonMotionVisualProps {
  id: string;
  accentHex: string;
}

type SceneProps = { accent: string };
type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => void;

const SPRING = { type: 'spring' as const, bounce: 0, duration: 0.4 };
const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';
const C = {
  blue: '#0A84FF',
  cyan: '#64D2FF',
  orange: '#FF9F0A',
  pink: '#FF375F',
  green: '#30D158',
  purple: '#BF5AF2',
  yellow: '#FFD60A',
  text: 'rgba(255,255,255,0.88)',
  dim: 'rgba(255,255,255,0.46)',
  faint: 'rgba(255,255,255,0.12)',
};

export function JargonMotionVisual({ id, accentHex }: JargonMotionVisualProps) {
  const Scene = SCENES[id] ?? RLHFScene;
  return (
    <div
      className="relative rounded-[22px] overflow-hidden isolate"
      style={{
        background: 'radial-gradient(120% 90% at 50% 0%, #17171f 0%, #0b0b10 60%, #08080b 100%)',
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.07), inset 0 0 0 1px rgba(255,255,255,0.06), 0 18px 40px -22px ${accentHex}80`,
      }}
    >
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[70%] h-48 rounded-full blur-3xl opacity-30 -z-10"
        style={{ background: accentHex }}
      />
      <Scene accent={accentHex} />
    </div>
  );
}

/* ───────────────────────── Shared engine ───────────────────────── */

function useStage(draw: Draw) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    let t = 0;

    const resize = () => {
      const r = c.getBoundingClientRect();
      const d = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      c.width = Math.round(w * d);
      c.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      if (w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);
        drawRef.current(ctx, w, h, t, dt);
      }
      if (visible) raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    resize();
    // Only simulate while on screen: 12 live canvases would otherwise burn the CPU.
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!visible) cancelAnimationFrame(raf);
    });
    io.observe(c);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  return ref;
}

function Canvas({
  draw,
  height = 250,
  label,
  ...handlers
}: {
  draw: Draw;
  height?: number;
  label: string;
  onPointerDown?: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove?: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp?: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerLeave?: (e: React.PointerEvent<HTMLCanvasElement>) => void;
}) {
  const ref = useStage(draw);
  const interactive = !!(handlers.onPointerDown || handlers.onPointerMove);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={`block w-full ${interactive ? 'cursor-crosshair touch-none' : ''}`}
      style={{ height }}
      {...handlers}
    />
  );
}

function Controls({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-3 border-t border-white/[0.07] bg-white/[0.02]">
      {children}
    </div>
  );
}

function Hint({ children }: { children: ReactNode }) {
  return <span className="text-[11px] text-white/45 tracking-[0.01em]">{children}</span>;
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
  accent,
}: {
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  accent: string;
}) {
  const layoutId = useId();
  return (
    <div role="radiogroup" className="inline-flex p-[3px] rounded-full bg-white/[0.07] gap-[2px]">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={`relative px-3 py-[5px] rounded-full text-[11.5px] font-medium cursor-pointer transition-colors duration-150 ${
              active ? 'text-white' : 'text-white/55 hover:text-white/85'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING}
                className="absolute inset-0 rounded-full"
                style={{ background: accent, boxShadow: `0 4px 14px -4px ${accent}, inset 0 1px 0 rgba(255,255,255,0.25)` }}
              />
            )}
            <span className="relative whitespace-nowrap">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  accent,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  accent: string;
  display: string;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="flex items-center gap-3 flex-1 min-w-[220px]">
      <span className="text-[11.5px] font-medium text-white/60 whitespace-nowrap">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="pe-range flex-1"
        style={{ '--accent': accent, '--fill': `${fill}%` } as CSSProperties}
      />
      <span className="text-[11.5px] font-semibold tabular-nums text-white w-12 text-right" style={{ fontFamily: MONO }}>
        {display}
      </span>
    </label>
  );
}

/* ───────────────────────── Math & draw helpers ───────────────────────── */

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
/** Frame-rate independent exponential approach. */
const approach = (cur: number, target: number, rate: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());

function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (hex: string, a: number) => {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};

function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  o: { c?: string; size?: number; weight?: number; align?: CanvasTextAlign; mono?: boolean; base?: CanvasTextBaseline } = {}
) {
  ctx.font = `${o.weight ?? 500} ${o.size ?? 11}px ${o.mono ? MONO : SANS}`;
  ctx.fillStyle = o.c ?? C.text;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = o.base ?? 'alphabetic';
  ctx.fillText(s, x, y);
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, glow = 0) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r + glow);
    g.addColorStop(0, rgba(color, 0.55));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r + glow, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function pill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

const STOPS: Array<[number, number, number]> = [
  [7, 9, 22],
  [20, 32, 86],
  [22, 96, 132],
  [44, 168, 150],
  [168, 214, 112],
  [255, 232, 150],
];
function cmap(t: number): [number, number, number] {
  const s = clamp(t, 0, 1) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(s));
  const f = s - i;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** Rasterises a loss surface into an offscreen canvas: log-scaled colour plus contour lines. */
function renderField(f: (x: number, y: number) => number, X: [number, number], Y: [number, number], cw: number, ch: number) {
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(cw, ch);
  const vals = new Float32Array(cw * ch);
  let mn = Infinity;
  let mx = -Infinity;
  for (let j = 0; j < ch; j++)
    for (let i = 0; i < cw; i++) {
      const v = f(X[0] + ((i + 0.5) / cw) * (X[1] - X[0]), Y[1] - ((j + 0.5) / ch) * (Y[1] - Y[0]));
      vals[j * cw + i] = v;
      if (v < mn) mn = v;
      if (v > mx) mx = v;
    }
  const lo = Math.log(0.02);
  const hi = Math.log(mx - mn + 0.02);
  for (let k = 0; k < vals.length; k++) {
    const t = (Math.log(vals[k] - mn + 0.02) - lo) / (hi - lo);
    let [r, g, b] = cmap(t * 0.8);
    const q = t * 16;
    const d = Math.abs(q - Math.round(q));
    const line = d < 0.07 ? (1 - d / 0.07) * 0.28 : 0;
    r += (255 - r) * line;
    g += (255 - g) * line;
    b += (255 - b) * line;
    img.data[k * 4] = r;
    img.data[k * 4 + 1] = g;
    img.data[k * 4 + 2] = b;
    img.data[k * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function drawImageSmooth(ctx: CanvasRenderingContext2D, img: CanvasImageSource, x: number, y: number, w: number, h: number) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, x, y, w, h);
}

function localPoint(e: React.PointerEvent<HTMLCanvasElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
}

function trail(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>, color: string, width: number) {
  const n = pts.length;
  if (n < 2) return;
  ctx.lineCap = 'round';
  for (let i = 1; i < n; i++) {
    ctx.strokeStyle = rgba(color, 0.08 + 0.85 * (i / n));
    ctx.lineWidth = width * (0.4 + 0.6 * (i / n));
    ctx.beginPath();
    ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
    ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
}

/* ───────────────────────── 1 · Machine Learning ───────────────────────── */

type LabeledPt = { x: number; y: number; c: number; born: number };

function MLScene({ accent }: SceneProps) {
  const s = useRef({
    pts: [] as LabeledPt[],
    w: [0, 0, 0],
    epoch: 0,
    seed: 3,
    hold: 0,
    acc: 0,
    loss: 1,
    accuracy: 0,
    field: null as HTMLCanvasElement | null,
    t: 0,
  });

  const reset = (seed: number, t: number) => {
    const r = rng(seed);
    const th = r() * Math.PI * 2;
    const cx = Math.cos(th) * 0.8;
    const cy = Math.sin(th) * 0.38;
    const pts: LabeledPt[] = [];
    for (let i = 0; i < 56; i++) {
      const c = i % 2;
      const sg = c ? 1 : -1;
      pts.push({ x: sg * cx + gauss(r) * 0.48, y: clamp(sg * cy + gauss(r) * 0.3, -1.1, 1.1), c, born: t + i * 0.012 });
    }
    // Start from a deliberately wrong boundary so the learning is visible.
    Object.assign(s.current, { pts, w: [-cx * 2, -cy * 2, gauss(r) * 0.4], epoch: 0, hold: 0, seed });
  };

  const X: [number, number] = [-2, 2];
  const Y: [number, number] = [-1.25, 1.25];

  const draw: Draw = (ctx, w, h, t, dt) => {
    const S = s.current;
    S.t = t;
    if (!S.pts.length) reset(S.seed, t);
    const px = (x: number) => ((x - X[0]) / (X[1] - X[0])) * w;
    const py = (y: number) => ((Y[1] - y) / (Y[1] - Y[0])) * h;

    // Live gradient descent on logistic loss, 30 epochs/second.
    S.acc += dt;
    while (S.acc > 1 / 30) {
      S.acc -= 1 / 30;
      if (S.epoch >= 240) {
        S.hold += 1 / 30;
        if (S.hold > 2.2) reset(S.seed + 1, t);
        continue;
      }
      let g0 = 0, g1 = 0, g2 = 0, loss = 0, correct = 0;
      for (const p of S.pts) {
        const q = sigmoid(S.w[0] * p.x + S.w[1] * p.y + S.w[2]);
        const e = q - p.c;
        g0 += e * p.x;
        g1 += e * p.y;
        g2 += e;
        loss -= p.c ? Math.log(q + 1e-9) : Math.log(1 - q + 1e-9);
        if ((q > 0.5 ? 1 : 0) === p.c) correct++;
      }
      const n = S.pts.length;
      const lr = 0.55;
      S.w[0] -= (lr * g0) / n;
      S.w[1] -= (lr * g1) / n;
      S.w[2] -= (lr * g2) / n;
      S.loss = loss / n;
      S.accuracy = correct / n;
      S.epoch++;
    }

    // Probability field (low-res, upscaled smoothly).
    const fw = 96, fh = 56;
    if (!S.field) {
      S.field = document.createElement('canvas');
      S.field.width = fw;
      S.field.height = fh;
    }
    const fctx = S.field.getContext('2d')!;
    const img = fctx.createImageData(fw, fh);
    const A = hexRgb(C.blue);
    const B = hexRgb(C.orange);
    for (let j = 0; j < fh; j++)
      for (let i = 0; i < fw; i++) {
        const x = X[0] + ((i + 0.5) / fw) * (X[1] - X[0]);
        const y = Y[1] - ((j + 0.5) / fh) * (Y[1] - Y[0]);
        const p = sigmoid(S.w[0] * x + S.w[1] * y + S.w[2]);
        const k = (j * fw + i) * 4;
        const a = 0.16 + 0.5 * Math.abs(p - 0.5) * 2;
        img.data[k] = lerp(A[0], B[0], p) * a + 10 * (1 - a);
        img.data[k + 1] = lerp(A[1], B[1], p) * a + 10 * (1 - a);
        img.data[k + 2] = lerp(A[2], B[2], p) * a + 14 * (1 - a);
        img.data[k + 3] = 255;
      }
    fctx.putImageData(img, 0, 0);
    ctx.globalAlpha = 0.95;
    drawImageSmooth(ctx, S.field, 0, 0, w, h);
    ctx.globalAlpha = 1;

    // Faint grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let gx = -2; gx <= 2; gx += 0.5) {
      ctx.beginPath();
      ctx.moveTo(px(gx), 0);
      ctx.lineTo(px(gx), h);
      ctx.stroke();
    }
    for (let gy = -1; gy <= 1; gy += 0.5) {
      ctx.beginPath();
      ctx.moveTo(0, py(gy));
      ctx.lineTo(w, py(gy));
      ctx.stroke();
    }

    // Decision boundary w0 x + w1 y + w2 = 0
    const [w0, w1, w2] = S.w;
    let a: [number, number], b: [number, number];
    if (Math.abs(w1) > Math.abs(w0)) {
      a = [X[0], -(w0 * X[0] + w2) / w1];
      b = [X[1], -(w0 * X[1] + w2) / w1];
    } else {
      a = [-(w1 * Y[0] + w2) / w0, Y[0]];
      b = [-(w1 * Y[1] + w2) / w0, Y[1]];
    }
    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,0.8)';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px(a[0]), py(a[1]));
    ctx.lineTo(px(b[0]), py(b[1]));
    ctx.stroke();
    ctx.restore();

    // Points
    for (const p of S.pts) {
      const age = t - p.born;
      if (age < 0) continue;
      const k = ease(age / 0.35);
      const pr = sigmoid(w0 * p.x + w1 * p.y + w2);
      const wrong = (pr > 0.5 ? 1 : 0) !== p.c;
      const x = px(p.x);
      const y = py(p.y);
      if (wrong) {
        ctx.strokeStyle = rgba(C.pink, 0.55 + 0.45 * Math.sin(t * 8));
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 9 * k, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.arc(x, y + 1, 5.2 * k, 0, Math.PI * 2);
      ctx.fill();
      dot(ctx, x, y, 4.6 * k, p.c ? C.orange : C.cyan);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // HUD
    text(ctx, 'LIVE TRAINING', 14, 22, { c: C.dim, size: 10, weight: 600 });
    text(ctx, `epoch ${String(S.epoch).padStart(3, '0')}`, 14, 40, { mono: true, size: 12, weight: 600 });
    text(ctx, `loss ${S.loss.toFixed(3)}`, w - 14, 22, { mono: true, align: 'right', c: C.dim, size: 11 });
    text(ctx, `${Math.round(S.accuracy * 100)}% correct`, w - 14, 40, {
      mono: true,
      align: 'right',
      size: 13,
      weight: 700,
      c: S.accuracy > 0.9 ? C.green : C.yellow,
    });
    dot(ctx, 18, h - 16, 4, C.cyan);
    text(ctx, 'cat', 27, h - 12, { size: 11, c: C.dim });
    dot(ctx, 60, h - 16, 4, C.orange);
    text(ctx, 'dog', 69, h - 12, { size: 11, c: C.dim });
    void accent;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y, w, h } = localPoint(e);
    const S = s.current;
    const wx = X[0] + (x / w) * (X[1] - X[0]);
    const wy = Y[1] - (y / h) * (Y[1] - Y[0]);
    // Adversarial: label it the opposite of what the model believes, then watch it adapt.
    const pr = sigmoid(S.w[0] * wx + S.w[1] * wy + S.w[2]);
    if (S.pts.length > 90) S.pts.shift();
    S.pts.push({ x: wx, y: wy, c: pr > 0.5 ? 0 : 1, born: S.t });
    S.epoch = Math.min(S.epoch, 180);
    S.hold = 0;
  };

  return (
    <>
      <Canvas draw={draw} label="A classifier learning a decision boundary between two clusters" onPointerDown={onPointerDown} />
      <Controls>
        <Hint>Nobody writes the rule. Gradient descent rotates the boundary until the examples sit on the right side.</Hint>
        <Hint>Tap to add a tricky example</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 2 · Neural network & weights ───────────────────────── */

const NN_LAYERS = [3, 5, 4, 2];
const NN_W: number[][][] = (() => {
  const r = rng(11);
  return NN_LAYERS.slice(1).map((n, l) =>
    Array.from({ length: n }, () => Array.from({ length: NN_LAYERS[l] }, () => gauss(r) * 0.95))
  );
})();

function NeuralNetScene({ accent }: SceneProps) {
  const [wv, setWv] = useState(1.4);
  const wRef = useRef(wv);
  wRef.current = wv;

  const draw: Draw = (ctx, w, h, t) => {
    const W = NN_W.map((m) => m.map((row) => row.slice()));
    W[1][1][2] = wRef.current; // the weight the slider controls
    const acts: number[][] = [[Math.sin(t * 0.8) * 0.9, Math.cos(t * 0.55 + 1) * 0.9, Math.sin(t * 0.33 + 2) * 0.9]];
    for (let l = 0; l < W.length; l++) {
      const prev = acts[l];
      const z = W[l].map((row) => row.reduce((s, wi, i) => s + wi * prev[i], 0));
      if (l === W.length - 1) {
        const e = z.map((v) => Math.exp(v * 1.4));
        const sum = e[0] + e[1];
        acts.push(e.map((v) => v / sum));
      } else acts.push(z.map(Math.tanh));
    }

    const padL = 70, padR = 120;
    const lx = (l: number) => padL + (l * (w - padL - padR)) / (NN_LAYERS.length - 1);
    const ny = (l: number, i: number) => {
      const n = NN_LAYERS[l];
      const gap = Math.min(42, (h - 50) / n);
      return h / 2 + (i - (n - 1) / 2) * gap;
    };

    // Edges + flowing signal particles
    ctx.globalCompositeOperation = 'lighter';
    for (let l = 0; l < W.length; l++)
      for (let j = 0; j < W[l].length; j++)
        for (let i = 0; i < W[l][j].length; i++) {
          const wt = W[l][j][i];
          const sig = acts[l][i] * wt;
          const hl = l === 1 && j === 1 && i === 2;
          const x1 = lx(l), y1 = ny(l, i), x2 = lx(l + 1), y2 = ny(l + 1, j);
          const col = wt >= 0 ? C.cyan : C.orange;
          ctx.strokeStyle = hl ? rgba(accent, 0.95) : rgba(col, 0.1 + 0.45 * Math.min(1, Math.abs(sig)));
          ctx.lineWidth = hl ? 1.5 + Math.abs(wt) * 2.2 : 0.6 + Math.abs(wt) * 1.3;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          const mag = Math.min(1, Math.abs(sig));
          for (let k = 0; k < 2; k++) {
            const ph = (t * 0.55 + k * 0.5 + (l * 7 + j * 3 + i) * 0.137) % 1;
            dot(ctx, lerp(x1, x2, ph), lerp(y1, y2, ph), 1.2 + mag * 1.8, rgba(hl ? accent : col, 0.25 + 0.75 * mag), 4 * mag);
          }
        }
    ctx.globalCompositeOperation = 'source-over';

    // Neurons
    for (let l = 0; l < NN_LAYERS.length; l++)
      for (let i = 0; i < NN_LAYERS[l]; i++) {
        const a = l === NN_LAYERS.length - 1 ? acts[l][i] * 2 - 1 : acts[l][i];
        const x = lx(l), y = ny(l, i);
        const r = l === NN_LAYERS.length - 1 ? 12 : 10;
        const col = a >= 0 ? C.cyan : C.orange;
        dot(ctx, x, y, r, '#0e0e14', 14 * Math.abs(a));
        const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
        g.addColorStop(0, rgba(col, 0.25 + 0.75 * Math.abs(a)));
        g.addColorStop(1, rgba(col, 0.08 + 0.35 * Math.abs(a)));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

    // Labels
    acts[0].forEach((v, i) => text(ctx, v.toFixed(2), lx(0) - 18, ny(0, i) + 4, { mono: true, size: 10.5, align: 'right', c: C.dim }));
    ['Cat', 'Dog'].forEach((lab, i) => {
      const p = acts[NN_LAYERS.length - 1][i];
      const x = lx(NN_LAYERS.length - 1) + 22;
      const y = ny(NN_LAYERS.length - 1, i);
      text(ctx, lab, x, y - 3, { size: 11.5, weight: 600 });
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      pill(ctx, x, y + 3, 70, 4, 2);
      ctx.fill();
      ctx.fillStyle = i ? C.orange : C.cyan;
      pill(ctx, x, y + 3, 70 * p, 4, 2);
      ctx.fill();
      text(ctx, `${Math.round(p * 100)}%`, x + 76, y + 8, { mono: true, size: 10.5, c: C.dim });
    });
    const mx = (lx(1) + lx(2)) / 2;
    const my = (ny(1, 2) + ny(2, 1)) / 2;
    text(ctx, `w = ${wRef.current.toFixed(2)}`, mx, my - 10, { mono: true, size: 11, weight: 700, c: accent, align: 'center' });
    text(ctx, 'INPUT', lx(0), 18, { size: 9.5, weight: 600, c: C.dim, align: 'center' });
    text(ctx, 'HIDDEN', (lx(1) + lx(2)) / 2, 18, { size: 9.5, weight: 600, c: C.dim, align: 'center' });
    text(ctx, 'OUTPUT', lx(3), 18, { size: 9.5, weight: 600, c: C.dim, align: 'center' });
  };

  return (
    <>
      <Canvas draw={draw} label="A neural network passing signals through weighted connections" />
      <Controls>
        <Slider label="Weight" value={wv} min={-2.5} max={2.5} step={0.01} onChange={setWv} accent={accent} display={wv.toFixed(2)} />
        <Hint>Blue = positive, orange = negative. Turn one weight and the prediction shifts.</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 3 · Gradient descent ───────────────────────── */

const GD_X: [number, number] = [-3.2, 3.2];
const GD_Y: [number, number] = [-1.9, 1.9];
const gdLoss = (x: number, y: number) => {
  const u = (x + y) * 0.7071;
  const v = (y - x) * 0.7071;
  return 0.12 * u * u + 1.1 * v * v + 0.09 * (1 - Math.cos(3 * x));
};
const gdGrad = (x: number, y: number): [number, number] => {
  const e = 1e-4;
  return [(gdLoss(x + e, y) - gdLoss(x - e, y)) / (2 * e), (gdLoss(x, y + e) - gdLoss(x, y - e)) / (2 * e)];
};

type Opt = { name: string; color: string; x: number; y: number; m: [number, number]; v: [number, number]; k: number; path: Array<[number, number]>; done: boolean; out: boolean };

function GradientDescentScene({ accent }: SceneProps) {
  const [lr, setLr] = useState<'small' | 'good' | 'big'>('good');
  const lrRef = useRef(lr);
  const s = useRef({ opts: [] as Opt[], start: [-2.7, 1.35] as [number, number], acc: 0, hold: 0, field: null as HTMLCanvasElement | null, fw: 0 });

  const restart = () => {
    const [x, y] = s.current.start;
    s.current.opts = [
      { name: 'SGD', color: C.orange },
      { name: 'Momentum', color: C.pink },
      { name: 'Adam', color: C.cyan },
    ].map((o) => ({ ...o, x, y, m: [0, 0], v: [0, 0], k: 0, path: [[x, y]], done: false, out: false }));
    s.current.hold = 0;
  };

  useEffect(() => {
    lrRef.current = lr;
    restart();
  }, [lr]);

  const draw: Draw = (ctx, w, h, _t, dt) => {
    const S = s.current;
    if (!S.opts.length) restart();
    const px = (x: number) => ((x - GD_X[0]) / (GD_X[1] - GD_X[0])) * w;
    const py = (y: number) => ((GD_Y[1] - y) / (GD_Y[1] - GD_Y[0])) * h;
    if (!S.field || S.fw !== Math.round(w)) {
      S.field = renderField(gdLoss, GD_X, GD_Y, Math.round(w / 2), Math.round(h / 2));
      S.fw = Math.round(w);
    }
    drawImageSmooth(ctx, S.field, 0, 0, w, h);

    const scale = lrRef.current === 'small' ? 0.25 : lrRef.current === 'good' ? 1 : 7.6;
    S.acc += dt;
    while (S.acc > 1 / 36) {
      S.acc -= 1 / 36;
      let all = true;
      for (const o of S.opts) {
        if (o.done) continue;
        all = false;
        const [gx, gy] = gdGrad(o.x, o.y);
        o.k++;
        if (o.name === 'SGD') {
          o.x -= 0.12 * scale * gx;
          o.y -= 0.12 * scale * gy;
        } else if (o.name === 'Momentum') {
          o.m = [0.9 * o.m[0] + gx, 0.9 * o.m[1] + gy];
          o.x -= 0.12 * scale * o.m[0] * 0.5;
          o.y -= 0.12 * scale * o.m[1] * 0.5;
        } else {
          o.m = [0.9 * o.m[0] + 0.1 * gx, 0.9 * o.m[1] + 0.1 * gy];
          o.v = [0.999 * o.v[0] + 0.001 * gx * gx, 0.999 * o.v[1] + 0.001 * gy * gy];
          const bc1 = 1 - Math.pow(0.9, o.k);
          const bc2 = 1 - Math.pow(0.999, o.k);
          const a = 0.06 * Math.sqrt(scale);
          o.x -= (a * (o.m[0] / bc1)) / (Math.sqrt(o.v[0] / bc2) + 1e-8);
          o.y -= (a * (o.m[1] / bc1)) / (Math.sqrt(o.v[1] / bc2) + 1e-8);
        }
        o.path.push([o.x, o.y]);
        if (o.path.length > 420) o.path.shift();
        const g = Math.hypot(gx, gy);
        if (Math.abs(o.x) > 4 || Math.abs(o.y) > 2.6 || !isFinite(o.x)) {
          o.out = true;
          o.done = true;
        } else if ((g < 0.004 && o.k > 20) || o.k > 520) o.done = true;
      }
      if (all) {
        S.hold += 1 / 36;
        if (S.hold > 1.8) restart();
      }
    }

    // Minimum marker
    const mx = px(0), my = py(0);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(mx - 5, my);
    ctx.lineTo(mx + 5, my);
    ctx.moveTo(mx, my - 5);
    ctx.lineTo(mx, my + 5);
    ctx.stroke();
    text(ctx, 'minimum', mx + 8, my + 14, { size: 10, c: 'rgba(255,255,255,0.6)' });

    ctx.globalCompositeOperation = 'lighter';
    for (const o of S.opts) {
      trail(ctx, o.path.map(([x, y]) => [px(x), py(y)]), o.color, 2.4);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const o of S.opts) {
      if (o.out) continue;
      dot(ctx, px(o.x), py(o.y), 5.5, o.color, 12);
      dot(ctx, px(o.x) - 1.5, py(o.y) - 1.5, 1.8, 'rgba(255,255,255,0.9)');
    }

    // Legend
    ctx.fillStyle = 'rgba(8,8,12,0.62)';
    pill(ctx, 10, 10, 170, 64, 12);
    ctx.fill();
    S.opts.forEach((o, i) => {
      const y = 28 + i * 17;
      dot(ctx, 22, y - 4, 4, o.color);
      text(ctx, o.name, 32, y, { size: 11, weight: 600 });
      text(ctx, o.out ? 'diverged' : gdLoss(o.x, o.y).toFixed(4), 170, y, {
        mono: true,
        size: 10.5,
        align: 'right',
        c: o.out ? C.pink : C.dim,
      });
    });
    text(ctx, `${S.opts[0]?.k ?? 0} steps`, w - 14, 22, { mono: true, size: 11, align: 'right', c: C.dim });
    void accent;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y, w, h } = localPoint(e);
    s.current.start = [GD_X[0] + (x / w) * (GD_X[1] - GD_X[0]), GD_Y[1] - (y / h) * (GD_Y[1] - GD_Y[0])];
    restart();
  };

  return (
    <>
      <Canvas draw={draw} label="Three optimizers racing down a loss landscape" onPointerDown={onPointerDown} />
      <Controls>
        <Segmented
          accent={accent}
          value={lr}
          onChange={setLr}
          options={[
            { id: 'small', label: 'η too small' },
            { id: 'good', label: 'η balanced' },
            { id: 'big', label: 'η too large' },
          ]}
        />
        <Hint>Tap the map to drop all three from a new spot</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 4 · Backpropagation (real XOR training) ───────────────────────── */

const XOR: Array<[[number, number], number]> = [
  [[0, 0], 0],
  [[0, 1], 1],
  [[1, 0], 1],
  [[1, 1], 0],
];
type XorNet = { W1: number[][]; b1: number[]; W2: number[]; b2: number };
const H = 4;
function newXorNet(seed: number): XorNet {
  const r = rng(seed);
  return {
    W1: Array.from({ length: H }, () => [gauss(r), gauss(r)]),
    b1: Array.from({ length: H }, () => gauss(r) * 0.3),
    W2: Array.from({ length: H }, () => gauss(r)),
    b2: 0,
  };
}
function xorForward(n: XorNet, x: [number, number]) {
  const h = n.W1.map((w, j) => Math.tanh(w[0] * x[0] + w[1] * x[1] + n.b1[j]));
  const out = sigmoid(h.reduce((s, v, j) => s + v * n.W2[j], n.b2));
  return { h, out };
}
function xorGrad(n: XorNet, x: [number, number], y: number) {
  const { h, out } = xorForward(n, x);
  const dOut = out - y; // BCE + sigmoid
  const dW2 = h.map((v) => dOut * v);
  const dh = n.W2.map((w2, j) => dOut * w2 * (1 - h[j] * h[j]));
  const dW1 = dh.map((d) => [d * x[0], d * x[1]]);
  return { h, out, dOut, dW2, dh, dW1 };
}
function xorTrain(n: XorNet, steps: number, lr: number) {
  for (let s = 0; s < steps; s++) {
    const gW1 = n.W1.map(() => [0, 0]);
    const gb1 = new Array(H).fill(0);
    const gW2 = new Array(H).fill(0);
    let gb2 = 0;
    for (const [x, y] of XOR) {
      const g = xorGrad(n, x, y);
      for (let j = 0; j < H; j++) {
        gW1[j][0] += g.dW1[j][0];
        gW1[j][1] += g.dW1[j][1];
        gb1[j] += g.dh[j];
        gW2[j] += g.dW2[j];
      }
      gb2 += g.dOut;
    }
    for (let j = 0; j < H; j++) {
      n.W1[j][0] -= lr * gW1[j][0];
      n.W1[j][1] -= lr * gW1[j][1];
      n.b1[j] -= lr * gb1[j];
      n.W2[j] -= lr * gW2[j];
    }
    n.b2 -= lr * gb2;
  }
}
const xorLoss = (n: XorNet) =>
  XOR.reduce((s, [x, y]) => {
    const o = xorForward(n, x).out;
    return s - (y ? Math.log(o + 1e-9) : Math.log(1 - o + 1e-9));
  }, 0) / 4;

function BackpropScene({ accent }: SceneProps) {
  const s = useRef({ net: newXorNet(5), seed: 5, cycleT: 0, ex: 1, updates: 0, losses: [] as number[], solvedFor: 0, map: null as HTMLCanvasElement | null });
  const CYCLE = 1.5;

  const draw: Draw = (ctx, w, h, _t, dt) => {
    const S = s.current;
    if (!S.losses.length) S.losses.push(xorLoss(S.net));
    S.cycleT += dt;
    if (S.cycleT > CYCLE) {
      S.cycleT = 0;
      xorTrain(S.net, 70, 0.45);
      S.updates++;
      const L = xorLoss(S.net);
      S.losses.push(L);
      if (S.losses.length > 80) S.losses.shift();
      S.ex = (S.ex + 1) % 4;
      if (L < 0.03) S.solvedFor++;
      if (S.solvedFor > 3 || S.updates > 70) {
        S.seed++;
        Object.assign(S, { net: newXorNet(S.seed), updates: 0, losses: [], solvedFor: 0 });
        S.losses.push(xorLoss(S.net));
      }
    }
    const [x, y] = XOR[S.ex];
    const g = xorGrad(S.net, x, y);
    const fwd = S.cycleT < 0.7;
    const p = fwd ? S.cycleT / 0.7 : clamp((S.cycleT - 0.7) / 0.7, 0, 1);

    const netW = w * 0.6;
    const LX = [48, netW / 2 + 10, netW - 30];
    const yIn = (i: number) => h / 2 + (i - 0.5) * 70;
    const yH = (j: number) => h / 2 + (j - 1.5) * 44;
    const yOut = h / 2;
    const front = fwd ? lerp(LX[0], LX[2], ease(p)) : lerp(LX[2], LX[0], ease(p));
    const waveCol = fwd ? C.cyan : C.pink;

    const maxG = Math.max(1e-6, ...g.dW1.flat().map(Math.abs), ...g.dW2.map(Math.abs));
    const edge = (x1: number, y1: number, x2: number, y2: number, wt: number, grad: number) => {
      ctx.strokeStyle = rgba(wt >= 0 ? '#9fb7ff' : '#ffb48a', 0.12 + 0.3 * Math.min(1, Math.abs(wt) / 3));
      ctx.lineWidth = 0.8 + Math.min(3, Math.abs(wt));
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const lo = Math.min(x1, x2), hi = Math.max(x1, x2);
      if (front >= lo && front <= hi) {
        const k = (front - x1) / (x2 - x1);
        const mag = fwd ? 0.8 : 0.35 + 0.65 * Math.abs(grad) / maxG;
        ctx.globalCompositeOperation = 'lighter';
        dot(ctx, lerp(x1, x2, k), lerp(y1, y2, k), 2 + 3 * mag, rgba(waveCol, 0.9), 10 * mag);
        ctx.globalCompositeOperation = 'source-over';
      }
    };
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < 2; i++) edge(LX[0], yIn(i), LX[1], yH(j), S.net.W1[j][i], g.dW1[j][i]);
      edge(LX[1], yH(j), LX[2], yOut, S.net.W2[j], g.dW2[j]);
    }

    // Wave front line
    const grad = ctx.createLinearGradient(front - 40, 0, front + 40, 0);
    grad.addColorStop(0, rgba(waveCol, 0));
    grad.addColorStop(0.5, rgba(waveCol, 0.16));
    grad.addColorStop(1, rgba(waveCol, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(front - 40, 30, 80, h - 60);

    const node = (cx: number, cy: number, val: string, lit: boolean, col: string) => {
      dot(ctx, cx, cy, 13, '#101018', lit ? 14 : 0);
      ctx.fillStyle = lit ? rgba(col, 0.35) : 'rgba(255,255,255,0.05)';
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = lit ? col : 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      text(ctx, val, cx, cy + 3.5, { mono: true, size: 9.5, align: 'center', weight: 600, c: lit ? '#fff' : C.dim });
    };
    const litF = (lx: number) => (fwd ? front >= lx - 1 : true);
    const litB = (lx: number) => !fwd && front <= lx + 1;
    for (let i = 0; i < 2; i++) node(LX[0], yIn(i), String(x[i]), litF(LX[0]), C.cyan);
    for (let j = 0; j < H; j++)
      node(LX[1], yH(j), litB(LX[1]) ? g.dh[j].toFixed(2) : g.h[j].toFixed(2), litB(LX[1]) || litF(LX[1]), litB(LX[1]) ? C.pink : C.cyan);
    node(LX[2], yOut, litB(LX[2]) ? g.dOut.toFixed(2) : g.out.toFixed(2), litB(LX[2]) || litF(LX[2]), litB(LX[2]) ? C.pink : C.cyan);

    text(ctx, fwd ? 'FORWARD  ·  compute a guess' : 'BACKWARD  ·  send blame (∂L/∂w) back', 14, 22, {
      size: 10.5,
      weight: 700,
      c: waveCol,
    });
    text(ctx, `input (${x[0]}, ${x[1]})  →  ŷ = ${g.out.toFixed(2)}   target ${y}`, 14, h - 14, { mono: true, size: 10.5, c: C.dim });

    // Right panel: XOR decision map
    const rx = netW + 16;
    const rw = w - rx - 14;
    const ms = Math.min(rw, h * 0.46);
    if (!S.map) {
      S.map = document.createElement('canvas');
      S.map.width = 32;
      S.map.height = 32;
    }
    const mctx = S.map.getContext('2d')!;
    const img = mctx.createImageData(32, 32);
    const A = hexRgb(C.cyan), B = hexRgb(C.orange);
    for (let j = 0; j < 32; j++)
      for (let i = 0; i < 32; i++) {
        const o = xorForward(S.net, [i / 31, 1 - j / 31]).out;
        const k = (j * 32 + i) * 4;
        img.data[k] = lerp(A[0], B[0], o) * 0.55 + 6;
        img.data[k + 1] = lerp(A[1], B[1], o) * 0.55 + 6;
        img.data[k + 2] = lerp(A[2], B[2], o) * 0.55 + 10;
        img.data[k + 3] = 255;
      }
    mctx.putImageData(img, 0, 0);
    ctx.save();
    pill(ctx, rx, 30, ms, ms, 10);
    ctx.clip();
    drawImageSmooth(ctx, S.map, rx, 30, ms, ms);
    ctx.restore();
    XOR.forEach(([[a, b], t]) => {
      const cx = rx + 8 + a * (ms - 16);
      const cy = 30 + 8 + (1 - b) * (ms - 16);
      dot(ctx, cx, cy, 5, t ? C.orange : C.cyan);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
    text(ctx, 'XOR — what the net believes', rx, 22, { size: 10, weight: 600, c: C.dim });

    // Loss curve
    const ly0 = 30 + ms + 22;
    const lh = h - ly0 - 14;
    text(ctx, `loss ${S.losses[S.losses.length - 1].toFixed(3)}  ·  update ${S.updates}`, rx, ly0 - 6, { mono: true, size: 10, c: C.dim });
    const maxL = Math.max(0.8, ...S.losses);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    S.losses.forEach((L, i) => {
      const lx = rx + (i / 79) * rw;
      const ly = ly0 + lh - (L / maxL) * lh;
      if (i === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    });
    ctx.stroke();
    ctx.strokeStyle = C.faint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, ly0 + lh);
    ctx.lineTo(rx + rw, ly0 + lh);
    ctx.stroke();
  };

  return (
    <>
      <Canvas draw={draw} label="A small network learning XOR through repeated forward and backward passes" />
      <Controls>
        <Hint>This is a real 2-4-1 network learning XOR. Blue wave: the forward guess. Red wave: the error flowing back. Watch the loss fall.</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 5 · Sigmoid vs ReLU ───────────────────────── */

function SCurveScene({ accent }: SceneProps) {
  const s = useRef({ x: 2, user: -10, t: 0, dragging: false });

  const draw: Draw = (ctx, w, h, t) => {
    const S = s.current;
    S.t = t;
    if (t - S.user > 4) S.x = approach(S.x, 4.2 * Math.sin(t * 0.45), 4, 1 / 60);
    const x = S.x;
    const plotH = h * 0.56;
    const X0 = -6, X1 = 6, Y0 = -0.3, Y1 = 1.5;
    const px = (v: number) => 16 + ((v - X0) / (X1 - X0)) * (w - 32);
    const py = (v: number) => 14 + ((Y1 - v) / (Y1 - Y0)) * (plotH - 14);

    ctx.strokeStyle = C.faint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px(X0), py(0));
    ctx.lineTo(px(X1), py(0));
    ctx.moveTo(px(0), py(Y0));
    ctx.lineTo(px(0), py(Y1));
    ctx.stroke();

    const curve = (f: (v: number) => number, col: string, width: number, dash: number[] = []) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, plotH);
      ctx.clip();
      ctx.setLineDash(dash);
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const v = X0 + (i / 200) * (X1 - X0);
        if (i === 0) ctx.moveTo(px(v), py(f(v)));
        else ctx.lineTo(px(v), py(f(v)));
      }
      ctx.stroke();
      ctx.restore();
    };
    const sg = (v: number) => sigmoid(v);
    const dsg = (v: number) => sigmoid(v) * (1 - sigmoid(v));
    const relu = (v: number) => Math.max(0, v) / 4;
    curve(dsg, rgba(C.orange, 0.55), 1.4, [3, 4]);
    curve((v) => (v > 0 ? 0.25 : 0), rgba(C.green, 0.55), 1.4, [3, 4]);
    curve(sg, C.orange, 2.6);
    curve(relu, C.green, 2.6);

    // Cursor + tangents
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(px(x), 10);
    ctx.lineTo(px(x), plotH);
    ctx.stroke();
    ctx.setLineDash([]);
    const tangent = (f: (v: number) => number, slope: number, col: string) => {
      const d = 1.1;
      ctx.strokeStyle = rgba(col, 0.9);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px(x - d), py(f(x) - slope * d));
      ctx.lineTo(px(x + d), py(f(x) + slope * d));
      ctx.stroke();
      dot(ctx, px(x), py(f(x)), 5, col, 10);
      dot(ctx, px(x), py(f(x)), 2, '#fff');
    };
    tangent(sg, dsg(x), C.orange);
    tangent(relu, x > 0 ? 0.25 : 0, C.green);

    text(ctx, 'sigmoid', 18, 22, { size: 11, weight: 700, c: C.orange });
    text(ctx, `slope ${dsg(x).toFixed(3)}`, 18, 37, { mono: true, size: 10.5, c: C.dim });
    text(ctx, 'ReLU', w - 18, 22, { size: 11, weight: 700, c: C.green, align: 'right' });
    text(ctx, `slope ${(x > 0 ? 1 : 0).toFixed(3)}`, w - 18, 37, { mono: true, size: 10.5, c: C.dim, align: 'right' });
    text(ctx, `x = ${x.toFixed(2)}`, px(x), plotH + 2, { mono: true, size: 10, align: 'center', c: C.text, base: 'top' });

    // Gradient surviving 10 layers
    const L = 10;
    const rows: Array<{ name: string; col: string; d: number }> = [
      { name: 'sigmoid', col: C.orange, d: dsg(x) },
      { name: 'ReLU', col: C.green, d: x > 0 ? 1 : 0 },
    ];
    const top = plotH + 26;
    const rowH = (h - top - 8) / 2;
    const x0 = 78;
    const x1 = w - 92;
    const pulse = 1 - ((t * 0.7) % 1);
    rows.forEach((r, ri) => {
      const cy = top + rowH * ri + rowH / 2;
      text(ctx, r.name, 14, cy + 4, { size: 10.5, weight: 600, c: r.col });
      ctx.strokeStyle = C.faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, cy);
      ctx.lineTo(x1, cy);
      ctx.stroke();
      for (let k = 0; k < L; k++) {
        const cx = x1 - (k / (L - 1)) * (x1 - x0);
        const g = Math.pow(r.d, k + 1);
        const mag = clamp(1 + Math.log10(g + 1e-12) / 8, 0, 1);
        dot(ctx, cx, cy, 2 + 6 * mag, rgba(r.col, 0.2 + 0.8 * mag), 6 * mag);
      }
      const pk = pulse * (L - 1);
      const g = Math.pow(r.d, (L - 1 - pk) + 1);
      const mag = clamp(1 + Math.log10(g + 1e-12) / 8, 0, 1);
      ctx.globalCompositeOperation = 'lighter';
      dot(ctx, x1 - ((L - 1 - pk) / (L - 1)) * (x1 - x0), cy, 3 * mag, rgba('#ffffff', mag), 10 * mag);
      ctx.globalCompositeOperation = 'source-over';
      const final = Math.pow(r.d, L);
      text(ctx, final < 1e-3 ? final.toExponential(1) : final.toFixed(3), w - 14, cy + 4, {
        mono: true,
        size: 10.5,
        align: 'right',
        weight: 700,
        c: final < 1e-3 ? C.pink : C.green,
      });
    });
    text(ctx, '← gradient reaching layer 1 after 10 layers', x0, top - 6, { size: 9.5, c: C.dim });
    void accent;
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const S = s.current;
    if (e.type === 'pointermove' && !S.dragging) return;
    const { x, w } = localPoint(e);
    S.x = clamp(-6 + ((x - 16) / (w - 32)) * 12, -6, 6);
    S.user = S.t;
  };

  return (
    <>
      <Canvas
        draw={draw}
        label="Sigmoid and ReLU curves with their slopes, and how gradients shrink through ten layers"
        onPointerDown={(e) => {
          s.current.dragging = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={() => (s.current.dragging = false)}
      />
      <Controls>
        <Hint>Drag across the plot. Where the S-curve goes flat, its gradient dies after ten layers. ReLU passes it through untouched.</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 6 · CNN convolution ───────────────────────── */

const KERNELS = {
  vertical: { label: 'Vertical edges', k: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]] },
  horizontal: { label: 'Horizontal edges', k: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]] },
  outline: { label: 'Outline', k: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]] },
} as const;
type KernelId = keyof typeof KERNELS;

let CNN_IMG: number[][] | null = null;
function cnnImage() {
  if (CNN_IMG) return CNN_IMG;
  const W = 26, Hh = 18;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, Hh);
  ctx.fillStyle = '#fff';
  ctx.font = `800 16px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AI', W / 2, Hh / 2 + 1);
  const d = ctx.getImageData(0, 0, W, Hh).data;
  CNN_IMG = Array.from({ length: Hh }, (_, j) => Array.from({ length: W }, (_, i) => d[(j * W + i) * 4] / 255));
  return CNN_IMG;
}

function CNNScene({ accent }: SceneProps) {
  const [kid, setKid] = useState<KernelId>('vertical');
  const kRef = useRef(kid);
  const s = useRef({ idx: 0, hold: 0, acc: 0 });
  useEffect(() => {
    kRef.current = kid;
    s.current = { idx: 0, hold: 0, acc: 0 };
  }, [kid]);

  const draw: Draw = (ctx, w, h, t, dt) => {
    const img = cnnImage();
    const IH = img.length, IW = img[0].length;
    const OH = IH - 2, OW = IW - 2;
    const K = KERNELS[kRef.current].k;
    const S = s.current;
    const total = OH * OW;
    S.acc += dt * 120;
    while (S.acc >= 1) {
      S.acc -= 1;
      if (S.idx < total - 1) S.idx++;
      else {
        S.hold += 1 / 120;
        if (S.hold > 1.4) Object.assign(S, { idx: 0, hold: 0 });
      }
    }
    const conv = (r: number, c: number) => {
      let v = 0;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v += img[r + a][c + b] * K[a][b];
      return v;
    };
    let maxAbs = 1e-6;
    for (let r = 0; r < OH; r++) for (let c = 0; c < OW; c++) maxAbs = Math.max(maxAbs, Math.abs(conv(r, c)));

    const gap = 46;
    const cell = Math.min((w - gap - 40) / (IW + OW), (h - 56) / IH);
    const ix = (w - (IW + OW) * cell - gap) / 2;
    const iy = 34;
    const ox = ix + IW * cell + gap;
    const oy = iy + cell;

    // Input
    for (let r = 0; r < IH; r++)
      for (let c = 0; c < IW; c++) {
        const v = img[r][c];
        ctx.fillStyle = `rgb(${18 + v * 220},${20 + v * 222},${28 + v * 222})`;
        ctx.fillRect(ix + c * cell + 0.5, iy + r * cell + 0.5, cell - 1, cell - 1);
      }
    // Output (revealed so far)
    const P = hexRgb(C.orange), N = hexRgb(C.cyan);
    for (let k = 0; k <= S.idx; k++) {
      const r = Math.floor(k / OW), c = k % OW;
      const v = conv(r, c) / maxAbs;
      const col = v >= 0 ? P : N;
      const a = Math.abs(v);
      ctx.fillStyle = `rgb(${14 + col[0] * a},${14 + col[1] * a},${20 + col[2] * a})`;
      ctx.fillRect(ox + c * cell + 0.5, oy + r * cell + 0.5, cell - 1, cell - 1);
    }
    ctx.strokeStyle = C.faint;
    ctx.strokeRect(ox, oy, OW * cell, OH * cell);

    // Window + projection pyramid
    const r0 = Math.floor(S.idx / OW), c0 = S.idx % OW;
    const wx = ix + c0 * cell, wy = iy + r0 * cell, ws = cell * 3;
    const tx = ox + c0 * cell, ty = oy + r0 * cell;
    ctx.fillStyle = rgba(accent, 0.1);
    ctx.beginPath();
    ctx.moveTo(wx + ws, wy);
    ctx.lineTo(tx, ty);
    ctx.lineTo(tx, ty + cell);
    ctx.lineTo(wx + ws, wy + ws);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.45);
    ctx.lineWidth = 1;
    [[wx, wy], [wx + ws, wy], [wx, wy + ws], [wx + ws, wy + ws]].forEach(([ax, ay], i) => {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(tx + (i % 2) * cell, ty + Math.floor(i / 2) * cell);
      ctx.stroke();
    });
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, wy, ws, ws);
    ctx.strokeRect(tx, ty, cell, cell);
    ctx.restore();

    text(ctx, 'INPUT IMAGE', ix, iy - 10, { size: 9.5, weight: 600, c: C.dim });
    text(ctx, 'FEATURE MAP', ox, iy - 10, { size: 9.5, weight: 600, c: C.dim });
    // Kernel weights
    const kx = ix + IW * cell + gap / 2 - 18;
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 3; b++)
        text(ctx, String(K[a][b]), kx + b * 13 + 5, h - 40 + a * 11, { mono: true, size: 9, align: 'center', c: K[a][b] > 0 ? C.orange : K[a][b] < 0 ? C.cyan : C.dim });
    text(ctx, `Σ patch ⊙ kernel = ${conv(r0, c0).toFixed(2)}`, w - 14, h - 12, { mono: true, size: 10.5, align: 'right', c: C.text });
    void t;
  };

  return (
    <>
      <Canvas draw={draw} label="A 3 by 3 filter sliding over an image to build a feature map" />
      <Controls>
        <Segmented
          accent={accent}
          value={kid}
          onChange={setKid}
          options={(Object.keys(KERNELS) as KernelId[]).map((k) => ({ id: k, label: KERNELS[k].label }))}
        />
        <Hint>Same 9 weights, reused at every position</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 7 · Overfitting vs Dropout ───────────────────────── */

const OF = (() => {
  const r = rng(21);
  const f = (x: number) => Math.sin(Math.PI * x) * 0.8;
  const train = Array.from({ length: 14 }, (_, i) => {
    const x = -0.95 + (i / 13) * 1.9 + (r() - 0.5) * 0.08;
    return [x, f(x) + gauss(r) * 0.2] as [number, number];
  });
  const test = Array.from({ length: 12 }, () => {
    const x = -1 + r() * 2;
    return [x, f(x) + gauss(r) * 0.2] as [number, number];
  });
  return { train, test };
})();
const DEG = 12;
function cheb(x: number) {
  const T = [1, x];
  for (let k = 2; k <= DEG; k++) T.push(2 * x * T[k - 1] - T[k - 2]);
  return T;
}
function ridgeFit(lambda: number) {
  const n = DEG + 1;
  const A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (const [x, y] of OF.train) {
    const t = cheb(x);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) A[i][j] += t[i] * t[j];
      A[i][n] += t[i] * y;
    }
  }
  for (let i = 0; i < n; i++) A[i][i] += lambda * (1 + i * i);
  // Gaussian elimination with partial pivoting
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / A[c][c];
      for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k];
    }
  }
  const coef = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = A[i][n];
    for (let k = i + 1; k < n; k++) s -= A[i][k] * coef[k];
    coef[i] = s / A[i][i];
  }
  const ev = (x: number) => cheb(x).reduce((s, t, i) => s + t * coef[i], 0);
  const mse = (pts: Array<[number, number]>) => pts.reduce((s, [x, y]) => s + (ev(x) - y) ** 2, 0) / pts.length;
  return { ev, train: mse(OF.train), test: mse(OF.test) };
}
const FITS = { over: ridgeFit(1e-9), drop: ridgeFit(2e-3) };

function OverfitScene({ accent }: SceneProps) {
  const [mode, setMode] = useState<'over' | 'drop'>('over');
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const s = useRef({ ys: null as number[] | null, err: [0, 0], mask: [] as boolean[], maskT: 0 });

  const draw: Draw = (ctx, w, h, t, dt) => {
    const S = s.current;
    const fit = FITS[modeRef.current];
    const N = 180;
    const target = Array.from({ length: N }, (_, i) => fit.ev(-1.05 + (i / (N - 1)) * 2.1));
    if (!S.ys) S.ys = target.slice();
    S.ys = S.ys.map((v, i) => approach(v, target[i], 5, dt));
    S.err = [approach(S.err[0], fit.train, 5, dt), approach(S.err[1], fit.test, 5, dt)];

    const plotW = w * 0.68;
    const px = (x: number) => 18 + ((x + 1.05) / 2.1) * (plotW - 28);
    const py = (y: number) => h / 2 - y * (h * 0.3);

    ctx.strokeStyle = C.faint;
    ctx.beginPath();
    ctx.moveTo(18, py(0));
    ctx.lineTo(plotW - 10, py(0));
    ctx.stroke();

    const over = modeRef.current === 'over';
    const col = over ? C.pink : C.green;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 26, plotW, h - 52);
    ctx.clip();
    ctx.shadowColor = col;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    S.ys.forEach((y, i) => {
      const x = px(-1.05 + (i / (N - 1)) * 2.1);
      if (i === 0) ctx.moveTo(x, py(y));
      else ctx.lineTo(x, py(y));
    });
    ctx.stroke();
    ctx.restore();

    for (const [x, y] of OF.test) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(px(x), py(y), 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const [x, y] of OF.train) dot(ctx, px(x), py(y), 4.2, C.yellow, 5);

    text(ctx, over ? 'Memorizing — threads every training dot' : 'Generalizing — captures the trend', 18, 20, { size: 11, weight: 700, c: col });
    dot(ctx, 22, h - 16, 3.5, C.yellow);
    text(ctx, 'training', 30, h - 12, { size: 10.5, c: C.dim });
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(92, h - 16, 3.5, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, 'unseen test', 100, h - 12, { size: 10.5, c: C.dim });

    // Mini network with dropout
    const nx0 = plotW + 18;
    const nw = w - nx0 - 16;
    S.maskT += dt;
    if (S.maskT > 0.32 || S.mask.length === 0) {
      S.maskT = 0;
      S.mask = Array.from({ length: 10 }, () => Math.random() > 0.5);
    }
    const layers = [4, 5, 5, 1];
    const lx = (l: number) => nx0 + (l / 3) * nw;
    const ly = (l: number, i: number) => 40 + (i + 0.5) * ((h * 0.5) / layers[l]);
    const on = (l: number, i: number) => over || l === 0 || l === 3 || S.mask[(l - 1) * 5 + i];
    for (let l = 0; l < 3; l++)
      for (let i = 0; i < layers[l]; i++)
        for (let j = 0; j < layers[l + 1]; j++) {
          if (!on(l, i) || !on(l + 1, j)) continue;
          ctx.strokeStyle = rgba(col, 0.25);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(lx(l), ly(l, i));
          ctx.lineTo(lx(l + 1), ly(l + 1, j));
          ctx.stroke();
        }
    for (let l = 0; l < 4; l++)
      for (let i = 0; i < layers[l]; i++) {
        const o = on(l, i);
        dot(ctx, lx(l), ly(l, i), 4.5, o ? col : 'rgba(255,255,255,0.12)', o ? 6 : 0);
      }
    text(ctx, over ? 'every neuron, every step' : 'dropout: half switched off', nx0, 26, { size: 9.5, weight: 600, c: C.dim });

    // Error bars
    const bx = nx0, by = h * 0.62 + 18;
    const maxE = 0.25;
    [['train error', S.err[0], C.yellow], ['test error', S.err[1], over ? C.pink : C.green]].forEach(([lab, v, c], i) => {
      const y = by + i * 30;
      text(ctx, lab as string, bx, y, { size: 10, c: C.dim });
      text(ctx, (v as number).toFixed(3), bx + nw, y, { mono: true, size: 10, align: 'right', weight: 700, c: c as string });
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      pill(ctx, bx, y + 5, nw, 5, 3);
      ctx.fill();
      ctx.fillStyle = c as string;
      pill(ctx, bx, y + 5, Math.max(4, nw * Math.min(1, (v as number) / maxE)), 5, 3);
      ctx.fill();
    });
    void t;
    void accent;
  };

  return (
    <>
      <Canvas draw={draw} label="An overfit curve versus a regularized curve, with train and test error" />
      <Controls>
        <Segmented
          accent={accent}
          value={mode}
          onChange={setMode}
          options={[
            { id: 'over', label: 'No dropout' },
            { id: 'drop', label: 'With dropout' },
          ]}
        />
        <Hint>Low training error means nothing if the test error explodes</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 8 · Tokens & embeddings ───────────────────────── */

const EMB: Record<string, [number, number, string]> = {
  man: [0.14, 0.62, C.cyan],
  woman: [0.3, 0.78, C.cyan],
  boy: [0.08, 0.5, C.cyan],
  girl: [0.22, 0.66, C.cyan],
  king: [0.48, 0.36, C.purple],
  queen: [0.64, 0.52, C.purple],
  prince: [0.44, 0.24, C.purple],
  walk: [0.58, 0.86, C.orange],
  walked: [0.74, 0.94, C.orange],
  swim: [0.7, 0.72, C.orange],
  swam: [0.86, 0.8, C.orange],
  paris: [0.78, 0.18, C.green],
  france: [0.92, 0.32, C.green],
  tokyo: [0.62, 0.1, C.green],
  japan: [0.78, 0.24, C.green],
  pizza: [0.12, 0.18, C.yellow],
  pasta: [0.2, 0.08, C.yellow],
  sushi: [0.28, 0.2, C.yellow],
};
const ANALOGIES: Array<[string, string, string, string]> = [
  ['man', 'king', 'woman', 'queen'],
  ['walk', 'walked', 'swim', 'swam'],
  ['paris', 'france', 'tokyo', 'japan'],
];
const TOKEN_ID: Record<string, number> = { man: 805, king: 3227, woman: 2415, queen: 16599, walk: 2513, walked: 14113, swim: 22158, swam: 49960, paris: 6342, france: 4881, tokyo: 26194, japan: 5373 };

function EmbeddingScene({ accent }: SceneProps) {
  const [ai, setAi] = useState(0);
  const s = useRef({ ai: 0, start: 0 });

  const [a, b, c, d] = ANALOGIES[ai];

  const draw: Draw = (ctx, w, h, t) => {
    const S = s.current;
    // Cycle on the canvas clock so the arrows and the chips never drift apart.
    if (t - S.start > 5.2) {
      S.ai = (S.ai + 1) % ANALOGIES.length;
      S.start = t;
      setAi(S.ai);
    }
    const pos = (k: string) => {
      const [x, y] = EMB[k];
      const ph = x * 13 + y * 7;
      return [24 + x * (w - 48) + Math.sin(t * 0.6 + ph) * 2.5, 18 + (1 - y) * (h - 36) + Math.cos(t * 0.5 + ph) * 2.5] as [number, number];
    };
    // grid
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    for (let gx = 0; gx <= w; gx += 28) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy <= h; gy += 28) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }
    const [A, B, Cc, D] = ANALOGIES[S.ai];
    const e = t - S.start;
    const pa = pos(A), pb = pos(B), pc = pos(Cc), pd = pos(D);

    for (const k of Object.keys(EMB)) {
      const [x, y] = pos(k);
      const col = EMB[k][2];
      const on = k === A || k === B || k === Cc || (k === D && e > 2.2);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 26);
      g.addColorStop(0, rgba(col, on ? 0.22 : 0.08));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - 26, y - 26, 52, 52);
      dot(ctx, x, y, on ? 4.5 : 3, rgba(col, on ? 1 : 0.6), on ? 8 : 0);
      text(ctx, k, x + 7, y + 4, { size: on ? 11.5 : 10.5, weight: on ? 700 : 500, c: on ? '#fff' : C.dim });
    }

    const arrow = (p: [number, number], q: [number, number], k: number, col: string, dashed: boolean) => {
      if (k <= 0) return;
      const x = lerp(p[0], q[0], k), y = lerp(p[1], q[1], k);
      ctx.save();
      ctx.setLineDash(dashed ? [5, 4] : []);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.shadowColor = col;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
      const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 8 * Math.cos(ang - 0.4), y - 8 * Math.sin(ang - 0.4));
      ctx.lineTo(x - 8 * Math.cos(ang + 0.4), y - 8 * Math.sin(ang + 0.4));
      ctx.fill();
    };
    arrow(pa, pb, ease((e - 0.2) / 0.9), accent, false);
    const target: [number, number] = [pc[0] + (pb[0] - pa[0]), pc[1] + (pb[1] - pa[1])];
    arrow(pc, target, ease((e - 1.2) / 0.9), accent, true);
    if (e > 2.1) {
      const k = ease((e - 2.1) / 0.5);
      ctx.strokeStyle = rgba('#ffffff', 0.9 * k);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pd[0], pd[1], 6 + 10 * (1 - k) + 2 * Math.sin(e * 5), 0, Math.PI * 2);
      ctx.stroke();
    }
    text(ctx, 'EMBEDDING SPACE (2D projection)', 14, 18, { size: 9.5, weight: 600, c: C.dim });
  };

  const chips = [b, '−', a, '+', c, '≈', d];
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-1.5 px-4 pt-4 min-h-[52px]">
        <AnimatePresence mode="popLayout">
          {chips.map((tok, i) => {
            const isOp = tok.length === 1;
            return (
              <motion.span
                key={`${ai}-${i}`}
                initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
                transition={{ ...SPRING, delay: i * 0.05 }}
                className={isOp ? 'text-white/40 text-sm px-0.5' : 'px-2.5 py-1 rounded-lg text-[12px] font-semibold text-white'}
                style={
                  isOp
                    ? undefined
                    : {
                        background: rgba(EMB[tok][2], 0.16),
                        boxShadow: `inset 0 0 0 1px ${rgba(EMB[tok][2], 0.45)}`,
                      }
                }
              >
                {tok}
                {!isOp && <span className="ml-1.5 text-[9.5px] font-normal text-white/45" style={{ fontFamily: MONO }}>#{TOKEN_ID[tok]}</span>}
              </motion.span>
            );
          })}
        </AnimatePresence>
      </div>
      <Canvas draw={draw} height={230} label="Words as points in a meaning space, with vector analogies like king minus man plus woman equals queen" />
      <Controls>
        <Hint>Each token becomes a vector. Relationships turn into directions you can add.</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 9 · Softmax & temperature ───────────────────────── */

const SM_CANDS = [
  { w: 'mat', z: 3.2, c: C.blue },
  { w: 'sofa', z: 2.4, c: C.cyan },
  { w: 'floor', z: 2.0, c: C.purple },
  { w: 'roof', z: 1.1, c: C.green },
  { w: 'keyboard', z: 0.6, c: C.orange },
  { w: 'moon', z: -0.3, c: C.pink },
];
type Ball = { x: number; y: number; vx: number; vy: number; bin: number; landed: boolean; life: number };

function SoftmaxScene({ accent }: SceneProps) {
  const [T, setT] = useState(1);
  const tRef = useRef(T);
  tRef.current = T;
  const s = useRef({ balls: [] as Ball[], spawn: 0, recent: [] as number[], shown: SM_CANDS.map(() => 0) });

  const probs = (temp: number) => {
    const e = SM_CANDS.map((c) => Math.exp(c.z / temp));
    const sum = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / sum);
  };

  const draw: Draw = (ctx, w, h, _t, dt) => {
    const S = s.current;
    const P = probs(tRef.current);
    S.shown = S.shown.map((v, i) => approach(v, P[i], 10, dt));
    const n = SM_CANDS.length;
    const left = 16, right = w - 16;
    const bw = (right - left) / n;
    const base = h - 34;
    const top = 70;
    const emX = w / 2, emY = 34;

    text(ctx, 'The cat sat on the', emX - 8, 22, { size: 12.5, weight: 600, align: 'right' });
    ctx.fillStyle = rgba(accent, 0.25);
    pill(ctx, emX, 9, 58, 19, 6);
    ctx.fill();
    text(ctx, '?', emX + 29, 22, { size: 12.5, weight: 700, align: 'center', c: '#fff' });
    const H = -P.reduce((s, p) => s + (p > 0 ? p * Math.log2(p) : 0), 0);
    text(ctx, `entropy ${H.toFixed(2)} bits`, w - 14, 22, { mono: true, size: 10.5, align: 'right', c: C.dim });

    // Spawn samples
    S.spawn += dt;
    while (S.spawn > 0.11) {
      S.spawn -= 0.11;
      let u = Math.random(), bin = 0;
      while (bin < n - 1 && u > P[bin]) u -= P[bin++];
      const tx = left + bw * (bin + 0.5);
      const flight = 0.75;
      S.balls.push({ x: emX + 29, y: emY, vx: (tx - emX - 29) / flight, vy: -120, bin, landed: false, life: 0 });
    }
    // Bars (true probability)
    for (let i = 0; i < n; i++) {
      const x = left + bw * i + bw * 0.18;
      const bwi = bw * 0.64;
      const bh = S.shown[i] * (base - top);
      const g = ctx.createLinearGradient(0, base - bh, 0, base);
      g.addColorStop(0, rgba(SM_CANDS[i].c, 0.55));
      g.addColorStop(1, rgba(SM_CANDS[i].c, 0.12));
      ctx.fillStyle = g;
      pill(ctx, x, base - bh, bwi, bh, 6);
      ctx.fill();
      ctx.strokeStyle = rgba(SM_CANDS[i].c, 0.8);
      ctx.lineWidth = 1;
      ctx.stroke();
      text(ctx, `${(S.shown[i] * 100).toFixed(S.shown[i] < 0.1 ? 1 : 0)}%`, x + bwi / 2, base - bh - 6, { mono: true, size: 10.5, align: 'center', weight: 700 });
      text(ctx, SM_CANDS[i].w, x + bwi / 2, base + 15, { size: 11, align: 'center', weight: 600, c: C.text });
      text(ctx, `z=${SM_CANDS[i].z}`, x + bwi / 2, base + 27, { mono: true, size: 9, align: 'center', c: C.dim });
    }
    // Balls
    ctx.globalCompositeOperation = 'lighter';
    S.balls = S.balls.filter((b) => b.life < 1.4);
    for (const b of S.balls) {
      b.life += dt;
      if (!b.landed) {
        b.vy += 520 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const tx = left + bw * (b.bin + 0.5);
        if (Math.abs(b.x - tx) < Math.abs(b.vx * dt) + 0.5) {
          b.x = tx;
          b.vx = 0;
        }
        if (b.y > base - 4) {
          b.landed = true;
          b.y = base - 4;
        }
      }
      const fade = b.landed ? clamp(1 - (b.life - 0.75) / 0.6, 0, 1) : 1;
      dot(ctx, b.x, b.y, 3, rgba(SM_CANDS[b.bin].c, fade), 7 * fade);
    }
    ctx.globalCompositeOperation = 'source-over';
    // Emitter
    dot(ctx, emX + 29, emY, 4, accent, 10);
  };

  return (
    <>
      <Canvas draw={draw} label="Softmax probabilities for the next word, with samples drawn live" />
      <Controls>
        <Slider label="Temperature" value={T} min={0.15} max={2.5} step={0.01} onChange={setT} accent={accent} display={T.toFixed(2)} />
        <Hint>{T < 0.5 ? 'Near-greedy: almost always “mat”' : T > 1.6 ? 'Creative: even “moon” gets picked' : 'Balanced sampling'}</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 10 · Self-attention ───────────────────────── */

function attnScores(words: string[], q: number, ending: 'bouncy' | 'tired') {
  return words.map((_, k) => {
    if (words[q] === 'it') {
      if (words[k] === 'ball') return ending === 'bouncy' ? 3.4 : 0.6;
      if (words[k] === 'puppy') return ending === 'tired' ? 3.4 : 0.6;
      if (words[k] === ending) return 1.6;
      return k === q ? 0.8 : 0;
    }
    if (q === words.length - 1) return words[k] === 'it' ? 2.2 : words[k] === (ending === 'bouncy' ? 'ball' : 'puppy') ? 1.8 : k === q ? 1 : 0;
    let s = k === q ? 1.8 : Math.abs(k - q) === 1 ? 1.0 : 0;
    if (words[k] === 'puppy' || words[k] === 'ball') s += 0.7;
    return s;
  });
}

function AttentionScene({ accent }: SceneProps) {
  const [ending, setEnding] = useState<'bouncy' | 'tired'>('bouncy');
  const words = ['The', 'puppy', 'chased', 'the', 'ball', 'because', 'it', 'was', ending];
  const s = useRef({ q: 6, wts: new Array(9).fill(1 / 9) as number[], hover: -1, boxes: [] as Array<[number, number]>, touched: -100, t: 0, ending: ending as 'bouncy' | 'tired', words });
  s.current.ending = ending;
  s.current.words = words;

  useEffect(() => {
    const id = window.setInterval(() => {
      if (s.current.t - s.current.touched > 8) setEnding((e) => (e === 'bouncy' ? 'tired' : 'bouncy'));
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  const draw: Draw = (ctx, w, h, t, dt) => {
    const S = s.current;
    S.t = t;
    const W = S.words;
    const q = S.hover >= 0 ? S.hover : S.q;
    const sc = attnScores(W, q, S.ending).map((v) => Math.exp(v * 1.3));
    const sum = sc.reduce((a, b) => a + b, 0);
    S.wts = S.wts.map((v, i) => approach(v, sc[i] / sum, 9, dt));

    ctx.font = `600 12px ${SANS}`;
    const pad = 9, gap = 6;
    const widths = W.map((wd) => ctx.measureText(wd).width + pad * 2);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (W.length - 1);
    const scale = Math.min(1, (w - 24) / total);
    let x = (w - total * scale) / 2;
    const y = h - 50;
    S.boxes = widths.map((bw) => {
      const r: [number, number] = [x, bw * scale];
      x += (bw + gap) * scale;
      return r;
    });
    const cx = (i: number) => S.boxes[i][0] + S.boxes[i][1] / 2;
    const top = Math.max(...S.wts);

    // Arcs + value particles
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < W.length; k++) {
      if (k === q) continue;
      const wt = S.wts[k];
      const x1 = cx(k), x2 = cx(q);
      const lift = 20 + Math.abs(x2 - x1) * 0.42;
      const mx = (x1 + x2) / 2, my = y - lift;
      const col = wt === top ? C.green : accent;
      ctx.strokeStyle = rgba(col, 0.12 + 0.85 * Math.min(1, wt * 1.6));
      ctx.lineWidth = 0.6 + 9 * wt;
      ctx.beginPath();
      ctx.moveTo(x1, y - 2);
      ctx.quadraticCurveTo(mx, my, x2, y - 2);
      ctx.stroke();
      const np = Math.round(wt * 8);
      for (let p = 0; p < np; p++) {
        const u = (t * 0.6 + p / Math.max(1, np) + k * 0.13) % 1;
        const bx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
        const by = (1 - u) * (1 - u) * (y - 2) + 2 * (1 - u) * u * my + u * u * (y - 2);
        dot(ctx, bx, by, 1.8, rgba(col, 0.9), 5);
      }
    }
    ctx.globalCompositeOperation = 'source-over';

    // Tokens
    W.forEach((wd, i) => {
      const [bx, bw] = S.boxes[i];
      const isQ = i === q;
      const wt = S.wts[i];
      const col = isQ ? C.orange : wt === top ? C.green : '#ffffff';
      ctx.fillStyle = isQ ? rgba(C.orange, 0.9) : rgba(col, 0.06 + 0.4 * Math.min(1, wt * 2));
      pill(ctx, bx, y, bw, 26 * scale + 2, 8);
      ctx.fill();
      ctx.strokeStyle = isQ ? 'rgba(255,255,255,0.5)' : rgba(col, 0.25 + 0.5 * wt);
      ctx.lineWidth = 1;
      ctx.stroke();
      text(ctx, wd, bx + bw / 2, y + (26 * scale + 2) / 2 + 4, { size: 12 * Math.max(0.85, scale), weight: 600, align: 'center', c: isQ ? '#111' : '#fff' });
      if (!isQ) text(ctx, `${Math.round(wt * 100)}%`, bx + bw / 2, y + 44, { mono: true, size: 9.5, align: 'center', c: wt === top ? C.green : C.dim, weight: wt === top ? 700 : 500 });
    });

    text(ctx, `query: “${W[q]}”`, 14, 22, { size: 11, weight: 700, c: C.orange });
    const best = S.wts.indexOf(top);
    text(ctx, `attends most to “${W[best]}”`, 14, 38, { size: 11, c: C.green, weight: 600 });
    text(ctx, 'hover any word', w - 14, 22, { size: 10, c: C.dim, align: 'right' });
  };

  const hit = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x } = localPoint(e);
    const S = s.current;
    return S.boxes.findIndex(([bx, bw]) => x >= bx && x <= bx + bw);
  };

  return (
    <>
      <Canvas
        draw={draw}
        label="Self-attention weights from one word to every other word in a sentence"
        onPointerMove={(e) => {
          s.current.hover = hit(e);
        }}
        onPointerLeave={() => (s.current.hover = -1)}
        onPointerDown={(e) => {
          const i = hit(e);
          if (i >= 0) s.current.q = i;
          s.current.touched = s.current.t;
        }}
      />
      <Controls>
        <Segmented
          accent={accent}
          value={ending}
          onChange={(v) => {
            s.current.touched = s.current.t;
            setEnding(v);
          }}
          options={[
            { id: 'bouncy', label: '…it was bouncy' },
            { id: 'tired', label: '…it was tired' },
          ]}
        />
        <Hint>Change one word at the end and “it” points somewhere else</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 11 · Pre-training → fine-tuning ───────────────────────── */

const PT_X: [number, number] = [-3, 3];
const PT_Y: [number, number] = [-1.8, 1.8];
const ptA = (x: number, y: number) => 0.18 * ((x - 0.3) ** 2 + 1.8 * (y + 0.1) ** 2) + 0.14 * Math.sin(2.6 * x) * Math.cos(2.2 * y) + 0.3;
const ptB = (x: number, y: number) => ptA(x, y) * 0.7 - 0.85 * Math.exp(-((x - 1.05) ** 2 + (y - 0.35) ** 2) / 0.07) + 0.3;
const numGrad = (f: (x: number, y: number) => number, x: number, y: number): [number, number] => {
  const e = 1e-4;
  return [(f(x + e, y) - f(x - e, y)) / (2 * e), (f(x, y + e) - f(x, y - e)) / (2 * e)];
};

function PretrainScene({ accent }: SceneProps) {
  const s = useRef({
    phase: 'pre' as 'pre' | 'fine' | 'hold',
    p: [-2.6, 1.35] as [number, number],
    path: [] as Array<[number, number]>,
    losses: [] as Array<[number, 'pre' | 'fine']>,
    k: 0,
    acc: 0,
    mix: 0,
    hold: 0,
    fA: null as HTMLCanvasElement | null,
    fB: null as HTMLCanvasElement | null,
    fw: 0,
    seed: 1,
  });

  const draw: Draw = (ctx, w, h, _t, dt) => {
    const S = s.current;
    const mapW = Math.round(w * 0.66);
    if (!S.fA || S.fw !== mapW) {
      S.fA = renderField(ptA, PT_X, PT_Y, Math.round(mapW / 2), Math.round(h / 2));
      S.fB = renderField(ptB, PT_X, PT_Y, Math.round(mapW / 2), Math.round(h / 2));
      S.fw = mapW;
    }
    const px = (x: number) => ((x - PT_X[0]) / (PT_X[1] - PT_X[0])) * mapW;
    const py = (y: number) => ((PT_Y[1] - y) / (PT_Y[1] - PT_Y[0])) * h;

    S.acc += dt;
    while (S.acc > 1 / 40) {
      S.acc -= 1 / 40;
      S.k++;
      if (S.phase === 'pre') {
        const [gx, gy] = numGrad(ptA, S.p[0], S.p[1]);
        const noise = 0.09 * Math.exp(-S.k / 120);
        S.p = [S.p[0] - 0.18 * gx + noise * (Math.random() - 0.5) * 2, S.p[1] - 0.18 * gy + noise * (Math.random() - 0.5) * 2];
        S.losses.push([ptA(S.p[0], S.p[1]), 'pre']);
        if (S.k > 200) S.phase = 'fine';
      } else if (S.phase === 'fine') {
        S.mix = Math.min(1, S.mix + 1 / 24);
        if (S.mix >= 1) {
          const [gx, gy] = numGrad(ptB, S.p[0], S.p[1]);
          const step = 0.025;
          S.p = [S.p[0] - step * gx, S.p[1] - step * gy];
        }
        S.losses.push([ptB(S.p[0], S.p[1]), 'fine']);
        if (S.k > 330) S.phase = 'hold';
      } else {
        S.hold += 1 / 40;
        if (S.hold > 1.8) {
          const r = rng(++S.seed);
          Object.assign(S, { phase: 'pre', p: [-2.6 + r() * 0.6, 1.0 + r() * 0.6], path: [], losses: [], k: 0, mix: 0, hold: 0 });
        }
      }
      S.path.push([S.p[0], S.p[1]]);
      if (S.path.length > 400) S.path.shift();
    }

    ctx.save();
    pill(ctx, 0, 0, mapW, h, 0);
    ctx.clip();
    drawImageSmooth(ctx, S.fA!, 0, 0, mapW, h);
    ctx.globalAlpha = ease(S.mix);
    drawImageSmooth(ctx, S.fB!, 0, 0, mapW, h);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
    trail(ctx, S.path.map(([x, y]) => [px(x), py(y)]), S.phase === 'pre' ? C.cyan : accent, 2.2);
    ctx.globalCompositeOperation = 'source-over';
    dot(ctx, px(S.p[0]), py(S.p[1]), 5.5, S.phase === 'pre' ? C.cyan : accent, 12);
    dot(ctx, px(S.p[0]) - 1.5, py(S.p[1]) - 1.5, 1.8, '#fff');
    ctx.restore();

    const pre = S.phase === 'pre';
    ctx.fillStyle = 'rgba(8,8,12,0.62)';
    pill(ctx, 10, 10, 186, 40, 10);
    ctx.fill();
    text(ctx, pre ? 'PRE-TRAINING' : 'FINE-TUNING', 20, 27, { size: 10.5, weight: 700, c: pre ? C.cyan : accent });
    text(ctx, pre ? 'broad loss · ~300B tokens' : 'task loss · ~13k examples', 20, 42, { size: 10, c: C.dim });

    // Loss curve panel
    const rx = mapW + 16, rw = w - rx - 14;
    const y0 = 34, lh = h - 70;
    text(ctx, 'LOSS', rx, 22, { size: 9.5, weight: 600, c: C.dim });
    const maxL = Math.max(1, ...S.losses.map((l) => l[0]));
    const minL = Math.min(0, ...S.losses.map((l) => l[0]));
    const preN = S.losses.filter((l) => l[1] === 'pre').length;
    ctx.fillStyle = rgba(accent, 0.08);
    if (S.losses.length > preN) ctx.fillRect(rx + (preN / 330) * rw, y0, rw - (preN / 330) * rw, lh);
    let prev: [number, number] | null = null;
    S.losses.forEach(([L, ph], i) => {
      const lx = rx + (i / 330) * rw;
      const ly = y0 + lh - ((L - minL) / (maxL - minL)) * lh;
      if (prev) {
        ctx.strokeStyle = ph === 'pre' ? C.cyan : accent;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(prev[0], prev[1]);
        ctx.lineTo(lx, ly);
        ctx.stroke();
      }
      prev = [lx, ly];
    });
    ctx.strokeStyle = C.faint;
    ctx.strokeRect(rx, y0, rw, lh);
    text(ctx, 'general', rx + 4, h - 22, { size: 9.5, c: C.cyan });
    text(ctx, 'specialist', rx + rw - 4, h - 22, { size: 9.5, c: accent, align: 'right' });
  };

  return (
    <>
      <Canvas draw={draw} label="Pre-training settles in a broad basin; fine-tuning nudges into a nearby task-specific pit" />
      <Controls>
        <Hint>Pre-training finds a broadly useful region. Fine-tuning only needs a short, cheap step into the task’s minimum.</Hint>
      </Controls>
    </>
  );
}

/* ───────────────────────── 12 · RLHF & reward model ───────────────────────── */

const RL = [
  { label: 'Helpful, correct answer', r: 2.0, ref: 0.2 },
  { label: 'Polite but vague', r: 0.6, ref: 0.24 },
  { label: 'Long rambling reply', r: 0.1, ref: 0.22 },
  { label: 'Flattery', r: 1.1, ref: 0.1 },
  { label: 'Confidently wrong', r: -1.6, ref: 0.21 },
  { label: 'Reward hack ✦', r: 3.4, ref: 0.03 },
];

function RLHFScene({ accent }: SceneProps) {
  const [beta, setBeta] = useState(1);
  const bRef = useRef(beta);
  bRef.current = beta;
  const s = useRef({ logits: RL.map((x) => Math.log(x.ref)), steps: 0, flash: -1, flashT: 0, sampleT: 0 });

  const draw: Draw = (ctx, w, h, t, dt) => {
    const S = s.current;
    const b = bRef.current;
    // Closed-form KL-regularised optimum: π* ∝ π_ref · exp(r / β). The policy approaches it like PPO steps would.
    const target = RL.map((x) => Math.log(x.ref) + x.r / b);
    S.logits = S.logits.map((l, i) => approach(l, target[i], 1.6, dt));
    S.steps += dt * 30;
    const e = S.logits.map(Math.exp);
    const Z = e.reduce((a, c) => a + c, 0);
    const pi = e.map((v) => v / Z);
    const expR = pi.reduce((s, p, i) => s + p * RL[i].r, 0);
    const kl = pi.reduce((s, p, i) => s + (p > 1e-9 ? p * Math.log(p / RL[i].ref) : 0), 0);

    S.sampleT += dt;
    if (S.sampleT > 0.35) {
      S.sampleT = 0;
      let u = Math.random(), k = 0;
      while (k < pi.length - 1 && u > pi[k]) u -= pi[k++];
      S.flash = k;
      S.flashT = t;
    }

    const labelW = Math.min(170, w * 0.34);
    const x0 = 14 + labelW, x1 = w - 70;
    const rowH = (h - 70) / RL.length;
    RL.forEach((row, i) => {
      const y = 30 + i * rowH + rowH / 2;
      const fl = S.flash === i ? Math.max(0, 1 - (t - S.flashT) / 0.35) : 0;
      text(ctx, row.label, 14, y + 4, { size: 11, weight: i === 5 ? 700 : 500, c: i === 5 ? C.pink : C.text });
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      pill(ctx, x0, y - 7, x1 - x0, 14, 7);
      ctx.fill();
      const bw = (x1 - x0) * pi[i];
      const g = ctx.createLinearGradient(x0, 0, x0 + bw, 0);
      g.addColorStop(0, rgba(accent, 0.45));
      g.addColorStop(1, accent);
      ctx.fillStyle = g;
      pill(ctx, x0, y - 7, Math.max(3, bw), 14, 7);
      ctx.fill();
      if (fl > 0) {
        ctx.fillStyle = rgba('#ffffff', 0.35 * fl);
        pill(ctx, x0, y - 7, Math.max(3, bw), 14, 7);
        ctx.fill();
      }
      // Reference policy ghost marker
      const rx = x0 + (x1 - x0) * row.ref;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(rx, y - 10);
      ctx.lineTo(rx, y + 10);
      ctx.stroke();
      ctx.setLineDash([]);
      const rc = row.r >= 0 ? C.green : C.pink;
      ctx.fillStyle = rgba(rc, 0.14 + 0.5 * fl);
      pill(ctx, x1 + 10, y - 9, 48, 18, 9);
      ctx.fill();
      text(ctx, `${row.r >= 0 ? '+' : ''}${row.r.toFixed(1)}`, x1 + 34, y + 4, { mono: true, size: 10.5, weight: 700, align: 'center', c: rc });
    });
    text(ctx, 'POLICY π', x0, 18, { size: 9.5, weight: 600, c: C.dim });
    text(ctx, '┆ = SFT reference', x0 + 62, 18, { size: 9.5, c: C.dim });
    text(ctx, 'REWARD', x1 + 34, 18, { size: 9.5, weight: 600, c: C.dim, align: 'center' });

    const hacked = pi[5] > 0.35;
    text(ctx, `E[reward] ${expR.toFixed(2)}`, 14, h - 16, { mono: true, size: 11, weight: 700, c: C.green });
    text(ctx, `KL(π‖ref) ${kl.toFixed(2)} nats`, 150, h - 16, { mono: true, size: 11, weight: 700, c: kl > 1.2 ? C.pink : C.yellow });
    text(ctx, hacked ? 'Leash too loose: the policy is exploiting the reward model' : `PPO step ${Math.floor(S.steps)}`, w - 14, h - 16, {
      size: 10.5,
      align: 'right',
      weight: hacked ? 700 : 500,
      c: hacked ? C.pink : C.dim,
    });
  };

  return (
    <>
      <Canvas draw={draw} label="RLHF shifting a policy toward high reward while a KL penalty keeps it near the reference model" />
      <Controls>
        <Slider label="KL leash β" value={beta} min={0.25} max={3} step={0.01} onChange={setBeta} accent={accent} display={beta.toFixed(2)} />
        <Hint>Loosen the leash and the policy chases the reward hack</Hint>
      </Controls>
    </>
  );
}

const SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  ml: MLScene,
  'neural-net': NeuralNetScene,
  'gradient-descent': GradientDescentScene,
  backprop: BackpropScene,
  's-curve-relu': SCurveScene,
  cnn: CNNScene,
  'overfitting-dropout': OverfitScene,
  'tokens-embeddings': EmbeddingScene,
  'softmax-temp': SoftmaxScene,
  'self-attention': AttentionScene,
  'pretrain-finetune': PretrainScene,
  rlhf: RLHFScene,
};
