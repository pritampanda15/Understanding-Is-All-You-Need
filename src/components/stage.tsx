import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

/** Shared canvas engine for every live diagram: DPR-aware, pauses off-screen, frame-rate independent. */

export type SceneProps = { accent: string };
export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => void;

export const SPRING = { type: 'spring' as const, bounce: 0, duration: 0.4 };
export const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
export const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';
export const C = {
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

/* ───────────────────────── Shared engine ───────────────────────── */

/** When true, every stage below freezes on its current frame (a real pause, not a blank). */
export const PausedContext = createContext(false);

export function useStage(draw: Draw) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const pausedRef = useRef(false);
  pausedRef.current = useContext(PausedContext);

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
    let drawn = false;

    const resize = () => {
      const r = c.getBoundingClientRect();
      const d = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      c.width = Math.round(w * d);
      c.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      drawn = false;
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const hold = pausedRef.current && drawn;
      if (!hold && w > 0 && h > 0) {
        t += pausedRef.current ? 0 : dt;
        ctx.clearRect(0, 0, w, h);
        drawRef.current(ctx, w, h, t, pausedRef.current ? 0 : dt);
        drawn = true;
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

export function Canvas({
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

export function Controls({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-3 border-t border-white/[0.07] bg-white/[0.02]">
      {children}
    </div>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <span className="text-[11px] text-white/45 tracking-[0.01em]">{children}</span>;
}

export function Segmented<T extends string>({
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

export function Slider({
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

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
export const ease = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
/** Frame-rate independent exponential approach. */
export const approach = (cur: number, target: number, rate: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());

export function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgba = (hex: string, a: number) => {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};

export function text(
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

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, glow = 0) {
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

export function pill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export const STOPS: Array<[number, number, number]> = [
  [7, 9, 22],
  [20, 32, 86],
  [22, 96, 132],
  [44, 168, 150],
  [168, 214, 112],
  [255, 232, 150],
];
export function cmap(t: number): [number, number, number] {
  const s = clamp(t, 0, 1) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(s));
  const f = s - i;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** Rasterises a loss surface into an offscreen canvas: log-scaled colour plus contour lines. */
export function renderField(f: (x: number, y: number) => number, X: [number, number], Y: [number, number], cw: number, ch: number) {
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

export function drawImageSmooth(ctx: CanvasRenderingContext2D, img: CanvasImageSource, x: number, y: number, w: number, h: number) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, x, y, w, h);
}

export function localPoint(e: React.PointerEvent<HTMLCanvasElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
}

export function trail(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>, color: string, width: number) {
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


/* ───────────────────────── Charts ───────────────────────── */

export type Series = { pts: Array<[number, number]>; color: string; label?: string; dash?: number[]; width?: number };

/**
 * Line chart revealed left→right by `progress` (0..1), with a glowing tip on each series.
 * Interpolates linearly between points (in log space when logX), so sparse paper data still reads smoothly.
 */
export function lineChart(
  ctx: CanvasRenderingContext2D,
  X: number,
  Y: number,
  W: number,
  Hh: number,
  o: {
    xr: [number, number];
    yr: [number, number];
    logX?: boolean;
    series: Series[];
    progress: number;
    xTicks?: Array<[number, string]>;
    yTicks?: Array<[number, string]>;
    xLabel?: string;
    yLabel?: string;
    hlines?: Array<{ y: number; label: string; color: string }>;
  }
) {
  const tx = (v: number) => (o.logX ? Math.log10(v) : v);
  const x0 = tx(o.xr[0]);
  const x1 = tx(o.xr[1]);
  const px = (v: number) => X + ((tx(v) - x0) / (x1 - x0)) * W;
  const py = (v: number) => Y + Hh - ((v - o.yr[0]) / (o.yr[1] - o.yr[0])) * Hh;
  ctx.lineWidth = 1;
  for (const [v, lab] of o.yTicks ?? []) {
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.moveTo(X, py(v));
    ctx.lineTo(X + W, py(v));
    ctx.stroke();
    text(ctx, lab, X - 6, py(v) + 3.5, { size: 9.5, c: C.dim, align: 'right', mono: true });
  }
  for (const [v, lab] of o.xTicks ?? []) text(ctx, lab, px(v), Y + Hh + 14, { size: 9.5, c: C.dim, align: 'center', mono: true });
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(X, Y);
  ctx.lineTo(X, Y + Hh);
  ctx.lineTo(X + W, Y + Hh);
  ctx.stroke();
  if (o.xLabel) text(ctx, o.xLabel, X + W, Y + Hh + 28, { size: 9.5, c: C.dim, align: 'right' });
  if (o.yLabel) text(ctx, o.yLabel, X, Y - 8, { size: 9.5, c: C.dim, weight: 600 });
  for (const hl of o.hlines ?? []) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = rgba(hl.color, 0.7);
    ctx.beginPath();
    ctx.moveTo(X, py(hl.y));
    ctx.lineTo(X + W, py(hl.y));
    ctx.stroke();
    ctx.restore();
    text(ctx, hl.label, X + W - 2, py(hl.y) - 5, { size: 9.5, c: hl.color, align: 'right', weight: 600 });
  }
  const limit = x0 + (x1 - x0) * clamp(o.progress, 0, 1);
  const tips: Array<[number, number, Series]> = [];
  ctx.save();
  ctx.beginPath();
  ctx.rect(X - 2, Y - 2, W + 4, Hh + 4);
  ctx.clip();
  for (const s of o.series) {
    let tip: [number, number] | null = null;
    ctx.save();
    ctx.setLineDash(s.dash ?? []);
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width ?? 2.2;
    ctx.lineJoin = 'round';
    ctx.shadowColor = s.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    for (let i = 0; i < s.pts.length; i++) {
      const [vx, vy] = s.pts[i];
      if (tx(vx) > limit) {
        if (i > 0) {
          const [ax, ay] = s.pts[i - 1];
          const k = (limit - tx(ax)) / (tx(vx) - tx(ax));
          const iy = ay + (vy - ay) * k;
          const ix = X + ((limit - x0) / (x1 - x0)) * W;
          ctx.lineTo(ix, py(iy));
          tip = [ix, py(iy)];
        }
        break;
      }
      if (i === 0) ctx.moveTo(px(vx), py(vy));
      else ctx.lineTo(px(vx), py(vy));
      tip = [px(vx), py(vy)];
    }
    ctx.stroke();
    ctx.restore();
    if (tip) tips.push([tip[0], tip[1], s]);
  }
  ctx.restore();
  // Tips and labels sit outside the clip so a label at the right edge is never cut off.
  for (const [x, y, s] of tips) {
    dot(ctx, x, y, 3.5, s.color, 9);
    if (s.label) {
      ctx.font = `700 10px ${SANS}`;
      const fits = x + 9 + ctx.measureText(s.label).width < ctx.canvas.clientWidth - 6;
      text(ctx, s.label, fits ? x + 9 : x - 8, fits ? y + 4 : y - 8, { size: 10, weight: 700, c: s.color, align: fits ? 'left' : 'right' });
    }
  }
  return { px, py };
}

/** Linear interpolation over sorted [x, y] knots — evaluates a curve described by a few paper data points. */
export function knots(pts: Array<[number, number]>, x: number) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++)
    if (x <= pts[i][0]) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      return ay + ((by - ay) * (x - ax)) / (bx - ax);
    }
  return pts[pts.length - 1][1];
}

/** Phase helper for looping storyboards: returns local progress 0..1 of segment [a, b] within a loop of length `len`. */
export const seg = (t: number, len: number, a: number, b: number) => clamp(((t % len) - a) / (b - a), 0, 1);

export function StageFrame({ accent, children }: { accent: string; children: ReactNode }) {
  return (
    <div
      className="relative rounded-[22px] overflow-hidden isolate"
      style={{
        background: 'radial-gradient(120% 90% at 50% 0%, #17171f 0%, #0b0b10 60%, #08080b 100%)',
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.07), inset 0 0 0 1px rgba(255,255,255,0.06), 0 18px 40px -22px ${accent}80`,
      }}
    >
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[70%] h-48 rounded-full blur-3xl opacity-30 -z-10"
        style={{ background: accent }}
      />
      {children}
    </div>
  );
}

/* ───────────────────────── Storyboards ───────────────────────── */

export type Step = { caption: string; dur: number };
export type StoryState = { step: number; lt: number; k: number; entered: boolean };

/**
 * Narrated, looping step sequence driven by the canvas clock (so it pauses with the stage).
 * `entered` is true on the first frame of a step, for scenes that need to reset or recompute.
 */
export function useStory(steps: Step[]) {
  const [i, setI] = useState(0);
  const r = useRef({ i: 0, t0: 0, jump: -1, last: -1 });
  const at = (t: number): StoryState => {
    const R = r.current;
    if (R.jump >= 0) {
      R.i = R.jump;
      R.t0 = t;
      R.jump = -1;
    }
    let lt = t - R.t0;
    if (lt > steps[R.i].dur) {
      R.i = (R.i + 1) % steps.length;
      R.t0 = t;
      lt = 0;
      setI(R.i);
    }
    const entered = R.last !== R.i || lt === 0;
    R.last = R.i;
    return { step: R.i, lt, k: clamp(lt / steps[R.i].dur, 0, 1), entered };
  };
  const go = (n: number) => {
    r.current.jump = n;
    r.current.last = -1;
    setI(n);
  };
  return { i, at, go };
}

export function StoryBar({ steps, i, go, accent }: { steps: Step[]; i: number; go: (n: number) => void; accent: string }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 border-t border-white/[0.07] bg-white/[0.02] min-h-[66px]">
      <span className="shrink-0 mt-[3px] text-[11px] font-semibold tabular-nums text-white/40" style={{ fontFamily: MONO }}>
        {i + 1}/{steps.length}
      </span>
      <div className="flex-1 min-w-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
            transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-[13.5px] leading-[1.5] text-white/90"
          >
            {steps[i].caption}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="flex items-center gap-1.5 shrink-0 mt-[7px]" role="tablist" aria-label="Story steps">
        {steps.map((_, n) => (
          <button
            key={n}
            role="tab"
            aria-selected={n === i}
            aria-label={`Step ${n + 1}`}
            onClick={() => go(n)}
            className="h-1.5 rounded-full cursor-pointer transition-all duration-300"
            style={{ width: n === i ? 18 : 6, background: n === i ? accent : 'rgba(255,255,255,0.25)' }}
          />
        ))}
      </div>
    </div>
  );
}

/** Canvas + caption bar. `draw` receives the current story state as its last argument. */
export function Story({
  steps,
  accent,
  label,
  height,
  draw,
}: {
  steps: Step[];
  accent: string;
  label: string;
  height?: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number, s: StoryState) => void;
}) {
  const story = useStory(steps);
  return (
    <>
      <Canvas draw={(ctx, w, h, t, dt) => draw(ctx, w, h, t, dt, story.at(t))} label={label} height={height} />
      <StoryBar steps={steps} i={story.i} go={story.go} accent={accent} />
    </>
  );
}

export function arrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: string, width = 3) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 1) return;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hs = Math.min(12, len * 0.4);
  ctx.save();
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.shadowColor = col;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(a) * hs * 0.8, y2 - Math.sin(a) * hs * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - hs * Math.cos(a - 0.45), y2 - hs * Math.sin(a - 0.45));
  ctx.lineTo(x2 - hs * Math.cos(a + 0.45), y2 - hs * Math.sin(a + 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Coordinate grid centred on (ox, oy) with `u` pixels per unit. */
export function grid(ctx: CanvasRenderingContext2D, ox: number, oy: number, u: number, w: number, h: number) {
  ctx.lineWidth = 1;
  for (let x = ox % u; x < w; x += u) {
    ctx.strokeStyle = Math.abs(x - ox) < 1 ? 'rgba(255,255,255,0.32)' : 'rgba(100,160,255,0.09)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = oy % u; y < h; y += u) {
    ctx.strokeStyle = Math.abs(y - oy) < 1 ? 'rgba(255,255,255,0.32)' : 'rgba(100,160,255,0.09)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}
