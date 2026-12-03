import { lazy, Suspense, useRef, useState, type ReactNode } from 'react';
import {
  C, Canvas, Controls, Hint, Segmented, approach, clamp, dot, ease, gauss, lerp, lineChart, pill, rgba, rng, seg, sigmoid, text,
  type Draw, type SceneProps,
} from '../stage';

// Shared with the RLHF lesson; loaded lazily so the paper view doesn't pull in every lesson animation.
const RLHFLesson = lazy(() => import('../JargonMotionVisual').then((m) => ({ default: m.RLHFScene })));
const RLHFScene = (p: SceneProps) => (
  <Suspense fallback={<div className="aspect-[16/10] rounded-2xl bg-black/80" />}>
    <RLHFLesson {...p} />
  </Suspense>
);

/* rlhf-p1 · a 1.3B InstructGPT is preferred over 175B GPT-3 (approx. after Fig. 1) */
const SZ = [1.3, 6, 175];
const z3 = (ys: number[]) => SZ.map((p, i) => [p, ys[i]] as [number, number]);

function MismatchScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const p = ease(seg(t, 10, 0.3, 5));
    const { px, py } = lineChart(ctx, 50, 32, w - 180, h - 80, {
      xr: [1, 200],
      yr: [0, 0.8],
      logX: true,
      progress: p,
      series: [
        { pts: z3([0.12, 0.18, 0.28]), color: '#8e8e93', label: 'GPT-3' },
        { pts: z3([0.2, 0.29, 0.38]), color: C.cyan, label: 'GPT-3 prompted' },
        { pts: z3([0.36, 0.44, 0.5]), color: C.yellow, label: 'SFT' },
        { pts: z3([0.58, 0.67, 0.72]), color: accent, label: 'InstructGPT', width: 2.8 },
      ],
      xTicks: [[1.3, '1.3B'], [6, '6B'], [175, '175B']],
      yTicks: [[0, '0'], [0.25, '.25'], [0.5, '.50'], [0.75, '.75']],
      yLabel: 'PREFERRED OVER 175B SFT (win rate)',
      xLabel: 'model size (log)',
    });
    const k = ease(seg(t, 10, 5.2, 6));
    if (k > 0) {
      ctx.globalAlpha = k;
      const a: [number, number] = [px(1.3), py(0.58)];
      const b: [number, number] = [px(175), py(0.28)];
      ctx.strokeStyle = C.yellow;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(a[0] + 6, a[1]);
      ctx.lineTo(b[0] - 6, b[1]);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, '100× smaller, yet preferred', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 8, { size: 11, weight: 800, c: C.yellow, align: 'center' });
      ctx.globalAlpha = 1;
    }
    text(ctx, 'approximate values after the paper’s Figure 1', 14, h - 10, { size: 9.5, c: C.dim });
  };
  return <Canvas draw={draw} label="Labeler preference versus model size: a 1.3B InstructGPT beats 175B GPT-3" />;
}

/* rlhf-p2 · SFT on ~13k human demonstrations shifts output style */
const DEMOS = [
  ['Write a haiku about rain', 'Soft drops on the roof…'],
  ['Summarize this email', 'The meeting moved to 3pm.'],
  ['Explain photosynthesis simply', 'Plants turn sunlight into food.'],
  ['List 3 uses for vinegar', '1. Cleaning 2. Pickling 3. …'],
];

function SFTScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const L = 10;
    const p = seg(t, L, 0.2, 8.5);
    // demo cards flowing into the model
    const mx = w * 0.42;
    for (let i = 0; i < 4; i++) {
      const u = ((t * 0.35 + i / 4) % 1);
      const x = lerp(14, mx - 150, ease(u));
      const y = 40 + i * ((h - 90) / 4);
      const a = u < 0.85 ? 1 : (1 - u) / 0.15;
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      pill(ctx, x, y, 140, 38, 8);
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.4);
      ctx.stroke();
      text(ctx, DEMOS[i][0], x + 8, y + 15, { size: 9.5, weight: 600, c: C.text });
      text(ctx, '→ ' + DEMOS[i][1], x + 8, y + 29, { size: 9.5, c: C.green });
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = rgba(accent, 0.12 + 0.1 * Math.sin(t * 3));
    pill(ctx, mx - 6, h / 2 - 34, 70, 68, 14);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.stroke();
    text(ctx, 'GPT-3', mx + 29, h / 2 - 2, { size: 11, weight: 700, align: 'center' });
    text(ctx, '+ SFT', mx + 29, h / 2 + 14, { size: 10, align: 'center', c: accent });
    // style distribution
    const bx = mx + 96, bw = w - bx - 16;
    const styles = [
      { n: 'continues like web text', a: 0.62, b: 0.08, c: C.orange },
      { n: 'follows the instruction', a: 0.18, b: 0.82, c: C.green },
      { n: 'off-topic / other', a: 0.2, b: 0.1, c: '#8e8e93' },
    ];
    text(ctx, 'HOW THE MODEL RESPONDS', bx, 30, { size: 9.5, weight: 600, c: C.dim });
    styles.forEach((s, i) => {
      const v = lerp(s.a, s.b, ease(p));
      const y = 50 + i * 36;
      text(ctx, s.n, bx, y, { size: 10.5, c: C.text });
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      pill(ctx, bx, y + 6, bw, 8, 4);
      ctx.fill();
      ctx.fillStyle = s.c;
      pill(ctx, bx, y + 6, Math.max(4, bw * v), 8, 4);
      ctx.fill();
      text(ctx, `${Math.round(v * 100)}%`, bx + bw, y, { size: 10, mono: true, align: 'right', c: C.dim });
    });
    text(ctx, `${Math.round(13000 * p).toLocaleString()} / 13,000 human demos`, bx, h - 16, { size: 10.5, weight: 700, mono: true, c: accent });
  };
  return <Canvas draw={draw} label="Human-written demonstrations fine-tuning GPT-3 so it follows instructions instead of continuing text" />;
}

/* rlhf-p3 · reward model learned from pairwise rankings, trained live */
function RewardModelScene({ accent }: SceneProps) {
  const s = useRef({ r: [0, 0, 0, 0], order: [0, 1, 2, 3], seed: 1, start: 0, losses: [] as number[], acc: 0 });
  const LABELS = ['A', 'B', 'C', 'D'];
  const COLS = [C.cyan, C.orange, C.purple, C.yellow];
  const draw: Draw = (ctx, w, h, t, dt) => {
    const S = s.current;
    if (t - S.start > 8 || S.losses.length === 0) {
      const rr = rng(++S.seed);
      S.order = [0, 1, 2, 3].sort(() => rr() - 0.5);
      S.r = [0, 1, 2, 3].map(() => gauss(rr) * 0.3);
      S.losses = [];
      S.start = t;
    }
    const e = t - S.start;
    // gradient steps on −log σ(r_w − r_l) over all C(4,2)=6 pairs
    S.acc += dt;
    while (S.acc > 1 / 30) {
      S.acc -= 1 / 30;
      if (e < 1.2) continue;
      const g = [0, 0, 0, 0];
      let loss = 0;
      for (let i = 0; i < 4; i++)
        for (let j = i + 1; j < 4; j++) {
          const wi = S.order[i], li = S.order[j];
          const d = S.r[wi] - S.r[li];
          loss -= Math.log(sigmoid(d) + 1e-9);
          const gr = sigmoid(d) - 1;
          g[wi] += gr;
          g[li] -= gr;
        }
      S.r = S.r.map((v, k) => v - 0.12 * g[k]);
      S.losses.push(loss / 6);
      if (S.losses.length > 200) S.losses.shift();
    }
    // Labeler ranking cards
    text(ctx, 'LABELER RANKS 4 ANSWERS', 14, 26, { size: 9.5, weight: 600, c: C.dim });
    const k = ease(e / 0.8);
    S.order.forEach((resp, rank) => {
      const y = lerp(44 + resp * 34, 44 + rank * 34, k);
      ctx.fillStyle = rgba(COLS[resp], 0.14);
      pill(ctx, 14, y, 110, 26, 8);
      ctx.fill();
      ctx.strokeStyle = rgba(COLS[resp], 0.6);
      ctx.stroke();
      text(ctx, `${rank + 1}.  answer ${LABELS[resp]}`, 24, y + 17, { size: 10.5, weight: 600 });
    });
    text(ctx, '→ 6 pairs', 14, 44 + 4 * 34 + 10, { size: 10, mono: true, c: C.dim });
    // pairs list
    const px0 = 140;
    let n = 0;
    for (let i = 0; i < 4; i++)
      for (let j = i + 1; j < 4; j++) {
        const a = S.order[i], b = S.order[j];
        const ok = S.r[a] > S.r[b];
        const y = 44 + n * 22;
        text(ctx, `${LABELS[a]} ≻ ${LABELS[b]}`, px0, y + 12, { size: 10.5, mono: true, weight: 600, c: ok ? C.green : C.dim });
        n++;
      }
    // reward bars
    const bx = px0 + 80, bw = w * 0.62 - bx;
    text(ctx, 'REWARD MODEL r(x, y)', bx, 26, { size: 9.5, weight: 600, c: C.dim });
    const cx = bx + bw / 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.moveTo(cx, 38);
    ctx.lineTo(cx, 44 + 4 * 34);
    ctx.stroke();
    [0, 1, 2, 3].forEach((resp) => {
      const y = 44 + resp * 34 + 6;
      const v = clamp(S.r[resp] / 4, -1, 1) * (bw / 2 - 20);
      ctx.fillStyle = COLS[resp];
      pill(ctx, Math.min(cx, cx + v), y, Math.max(2, Math.abs(v)), 14, 7);
      ctx.fill();
      text(ctx, LABELS[resp], cx + (v >= 0 ? -10 : 10), y + 11, { size: 10, weight: 700, align: v >= 0 ? 'right' : 'left', c: COLS[resp] });
      text(ctx, S.r[resp].toFixed(2), cx + v + (v >= 0 ? 6 : -6), y + 11, { size: 9.5, mono: true, align: v >= 0 ? 'left' : 'right', c: C.dim });
    });
    // loss curve
    const lx = w * 0.62 + 20, lw = w - lx - 14, ly = 40, lh = h - 90;
    text(ctx, 'PAIRWISE LOSS', lx, 26, { size: 9.5, weight: 600, c: C.dim });
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.strokeRect(lx, ly, lw, lh);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    S.losses.forEach((L, i) => {
      const x = lx + (i / 200) * lw;
      const y = ly + lh - clamp(L / 1.2, 0, 1) * lh;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    text(ctx, 'loss = −log σ(r_win − r_lose)', 14, h - 12, { size: 10.5, mono: true, c: accent });
  };
  return (
    <>
      <Canvas draw={draw} label="A reward model learning scores from a labeler's ranking of four answers" />
      <Controls>
        <Hint>One ranking of K answers yields K·(K−1)/2 training pairs. The 6B judge learns a score for each answer.</Hint>
      </Controls>
    </>
  );
}

/* rlhf-p5 · headline results */
function ResultsScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const k = ease(seg(t, 9, 0.3, 2.3));
    const cx = w * 0.2, cy = h / 2, r = Math.min(66, h * 0.3);
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineCap = 'round';
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + 0.85 * k * Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineCap = 'butt';
    text(ctx, `${Math.round(85 * k)}%`, cx, cy + 8, { size: 26, weight: 800, mono: true, align: 'center' });
    text(ctx, 'preferred over GPT-3 175B', cx, cy + r + 26, { size: 10.5, weight: 600, align: 'center' });
    // hallucination bars
    const bx = w * 0.42, bw = w - bx - 20;
    const q = ease(seg(t, 9, 2, 4));
    text(ctx, 'CLOSED-DOMAIN HALLUCINATION RATE', bx, 36, { size: 9.5, weight: 600, c: C.dim });
    [['GPT-3', 41, '#8e8e93'], ['InstructGPT', lerp(41, 21, q), accent]].forEach(([n, v, col], i) => {
      const y = 52 + i * 34;
      text(ctx, n as string, bx, y + 12, { size: 11, weight: 600, c: col as string });
      ctx.fillStyle = rgba(col as string, 0.8);
      pill(ctx, bx + 96, y, ((v as number) / 50) * (bw - 140), 16, 8);
      ctx.fill();
      text(ctx, `${Math.round(v as number)}%`, bx + 104 + ((v as number) / 50) * (bw - 140), y + 12, { size: 11, mono: true, weight: 700 });
    });
    const chips = ['~2× more truthful (TruthfulQA)', '~25% less toxic when asked to be respectful', 'follows instructions in other languages and code'];
    chips.forEach((c, i) => {
      const a = ease(seg(t, 9, 4 + i * 0.5, 4.6 + i * 0.5));
      ctx.globalAlpha = a;
      ctx.fillStyle = rgba(C.green, 0.1);
      pill(ctx, bx, 130 + i * 30, bw, 22, 11);
      ctx.fill();
      text(ctx, '✓  ' + c, bx + 12, 145 + i * 30, { size: 10.5, c: C.text });
      ctx.globalAlpha = 1;
    });
  };
  return <Canvas draw={draw} label="InstructGPT results: 85 percent preference win rate and hallucinations halved" />;
}

/* rlhf-p6 · whose preferences? the model converges toward whoever labels the data */
type Person = { x: number; y: number; g: number };
const PEOPLE: Person[] = (() => {
  const r = rng(12);
  const out: Person[] = [];
  for (let i = 0; i < 40; i++) out.push({ x: 0.3 + gauss(r) * 0.06, y: 0.35 + gauss(r) * 0.06, g: 0 });
  for (let i = 0; i < 60; i++) out.push({ x: 0.55 + gauss(r) * 0.12, y: 0.55 + gauss(r) * 0.1, g: 1 });
  for (let i = 0; i < 140; i++) out.push({ x: 0.1 + r() * 0.8, y: 0.12 + r() * 0.78, g: 2 });
  return out;
})();
const GROUPS = [
  { id: 'labelers', label: '~40 contract labelers', c: C.orange },
  { id: 'users', label: 'API customers', c: C.cyan },
  { id: 'world', label: 'everyone else', c: '#8e8e93' },
] as const;
type GroupId = (typeof GROUPS)[number]['id'];

function PluralismScene({ accent }: SceneProps) {
  const [target, setTarget] = useState<GroupId>('labelers');
  const tRef = useRef(target);
  tRef.current = target;
  const s = useRef({ x: 0.5, y: 0.5 });
  const draw: Draw = (ctx, w, h, _t, dt) => {
    const gi = GROUPS.findIndex((g) => g.id === tRef.current);
    const members = PEOPLE.filter((p) => (gi === 2 ? true : p.g === gi));
    const tx = members.reduce((a, p) => a + p.x, 0) / members.length;
    const ty = members.reduce((a, p) => a + p.y, 0) / members.length;
    const S = s.current;
    S.x = approach(S.x, tx, 2.5, dt);
    S.y = approach(S.y, ty, 2.5, dt);
    const pw = w * 0.64;
    const px = (v: number) => 14 + v * (pw - 28);
    const py = (v: number) => 20 + v * (h - 40);
    PEOPLE.forEach((p) => {
      const g = GROUPS[p.g];
      const on = gi === 2 || p.g === gi;
      dot(ctx, px(p.x), py(p.y), p.g === 2 ? 2.2 : 3, rgba(g.c, on ? 0.85 : 0.25));
    });
    const mx = px(S.x), my = py(S.y);
    ctx.strokeStyle = rgba(accent, 0.5);
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(mx, my, 18 + 2 * Math.sin(_t * 3), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    dot(ctx, mx, my, 7, accent, 14);
    text(ctx, 'model', mx + 12, my - 10, { size: 10.5, weight: 700, c: accent });
    // distances
    const rx = pw + 16;
    text(ctx, 'AVG. DISTANCE TO EACH GROUP', rx, 30, { size: 9.5, weight: 600, c: C.dim });
    GROUPS.forEach((g, i) => {
      const mem = PEOPLE.filter((p) => (i === 2 ? true : p.g === i));
      const d = mem.reduce((a, p) => a + Math.hypot(p.x - S.x, p.y - S.y), 0) / mem.length;
      const y = 50 + i * 40;
      text(ctx, g.label, rx, y, { size: 10.5, c: g.c, weight: 600 });
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      pill(ctx, rx, y + 7, w - rx - 14, 7, 4);
      ctx.fill();
      ctx.fillStyle = g.c;
      pill(ctx, rx, y + 7, (w - rx - 14) * clamp(d / 0.45, 0.02, 1), 7, 4);
      ctx.fill();
    });
    text(ctx, 'shorter = better represented', rx, 50 + 3 * 40, { size: 10, c: C.dim });
  };
  return (
    <>
      <Canvas draw={draw} label="A model's position in preference space moves toward whichever group provides the feedback" />
      <Controls>
        <Segmented accent={accent} value={target} onChange={setTarget} options={[{ id: 'labelers', label: 'Align to labelers' }, { id: 'users', label: 'to customers' }, { id: 'world', label: 'to everyone' }]} />
        <Hint>InstructGPT was aligned to its labelers’ judgments, not to humanity</Hint>
      </Controls>
    </>
  );
}

export const INSTRUCTGPT_SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  'rlhf-p1': MismatchScene,
  'rlhf-p2': SFTScene,
  'rlhf-p3': RewardModelScene,
  'rlhf-p4': RLHFScene,
  'rlhf-p5': ResultsScene,
  'rlhf-p6': PluralismScene,
};
