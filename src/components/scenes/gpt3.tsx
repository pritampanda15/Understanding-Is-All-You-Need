import { useRef, useState, type ReactNode } from 'react';
import {
  C, Canvas, Controls, Hint, Segmented, clamp, dot, ease, lerp, lineChart, pill, rgba, rng, seg, text,
  type Draw, type SceneProps,
} from '../stage';

/** Draws `s` revealed up to fraction k, with a blinking caret while typing. */
function typed(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, k: number, t: number, o: Parameters<typeof text>[4] = {}) {
  const n = Math.floor(s.length * clamp(k, 0, 1));
  const shown = s.slice(0, n);
  text(ctx, shown, x, y, o);
  if (k > 0 && k < 1 && Math.sin(t * 12) > 0) {
    const wpx = ctx.measureText(shown).width;
    ctx.fillStyle = o.c ?? C.text;
    ctx.fillRect(x + wpx + 1, y - (o.size ?? 11) + 2, 1.5, (o.size ?? 11) - 1);
  }
}

/* gpt-p1 · in-context learning, weights frozen */
const ICL = ['Translate English to French:', 'sea otter => loutre de mer', 'peppermint => menthe poivrée', 'plush giraffe => girafe peluche', 'cheese =>'];

function InContextScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const L = 10;
    const lx = 18, ly0 = 40, lh = 26;
    const pw = w * 0.56;
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    pill(ctx, 10, 18, pw, h - 36, 12);
    ctx.fill();
    text(ctx, 'PROMPT  (no fine-tuning)', lx, 32, { size: 9.5, weight: 600, c: C.dim });
    ICL.forEach((line, i) => {
      const k = seg(t, L, 0.3 + i * 0.9, 1.1 + i * 0.9);
      typed(ctx, line, lx, ly0 + 18 + i * lh, k, t, { mono: true, size: 11, c: i === 0 ? C.dim : i === 4 ? '#fff' : C.text });
    });
    const out = seg(t, L, 6.6, 7.4);
    if (out > 0) {
      ctx.font = `500 11px ui-monospace, "SF Mono", Menlo, monospace`;
      const wq = ctx.measureText('cheese =>').width;
      typed(ctx, ' fromage', lx + wq, ly0 + 18 + 4 * lh, out, t, { mono: true, size: 11, weight: 700, c: C.green });
    }
    // attention beams from the query to the demonstrations
    const beam = seg(t, L, 5.0, 6.6);
    if (beam > 0) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 1; i < 4; i++) {
        const y = ly0 + 14 + i * lh;
        const yq = ly0 + 14 + 4 * lh;
        const a = Math.sin(beam * Math.PI) * 0.8;
        ctx.strokeStyle = rgba(accent, a * 0.6);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(lx + 70, yq - 4);
        ctx.quadraticCurveTo(lx + 200 + i * 20, (y + yq) / 2, lx + 100, y - 4);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // Frozen model
    const mx = pw + 30, mw = w - mx - 16;
    text(ctx, 'GPT-3 · 175B weights', mx, 32, { size: 9.5, weight: 600, c: C.dim });
    const r = rng(3);
    const cols = 16, rows = 9;
    const cs = Math.min(mw / cols, (h - 110) / rows);
    for (let a = 0; a < rows; a++)
      for (let b = 0; b < cols; b++) {
        const v = r();
        ctx.fillStyle = `rgba(100,210,255,${0.12 + v * 0.5})`;
        ctx.fillRect(mx + b * cs, 44 + a * cs, cs - 1.5, cs - 1.5);
      }
    const glow = beam > 0 && beam < 1 ? Math.sin(beam * Math.PI) : 0;
    ctx.strokeStyle = rgba(accent, 0.3 + 0.6 * glow);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mx - 3, 41, cols * cs + 4, rows * cs + 4);
    const gy = 44 + rows * cs + 22;
    text(ctx, '∇θ = 0', mx, gy, { size: 15, weight: 800, mono: true, c: C.yellow });
    text(ctx, 'weights never change; the task is', mx, gy + 18, { size: 10, c: C.dim });
    text(ctx, 'inferred from the prompt alone', mx, gy + 32, { size: 10, c: C.dim });
  };
  return <Canvas draw={draw} label="A few-shot translation prompt answered by a frozen GPT-3, with no weight updates" />;
}

/* gpt-p2 · eight models from 125M to 175B, area ∝ parameters */
const SIZES = [
  { n: 'Small', p: 0.125, l: 12, d: 768 },
  { n: 'Medium', p: 0.35, l: 24, d: 1024 },
  { n: 'Large', p: 0.76, l: 24, d: 1536 },
  { n: 'XL', p: 1.3, l: 24, d: 2048 },
  { n: '2.7B', p: 2.7, l: 32, d: 2560 },
  { n: '6.7B', p: 6.7, l: 32, d: 4096 },
  { n: '13B', p: 13, l: 40, d: 5140 },
  { n: '175B', p: 175, l: 96, d: 12288 },
];
const fmtP = (p: number) => (p < 1 ? `${Math.round(p * 1000)}M` : `${p}B`);

function ModelSizesScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const R = Math.min(h * 0.4, w * 0.22);
    const bigX = w - R - 24, base = h - 40;
    const leftW = bigX - R - 40;
    SIZES.forEach((m, i) => {
      const k = ease(seg(t, 11, 0.3 + i * 0.55, 1.1 + i * 0.55));
      const r = R * Math.sqrt(m.p / 175) * k;
      const big = i === 7;
      const x = big ? bigX : 30 + (i / 6) * leftW;
      const y = base - (big ? R : Math.max(r, 2));
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, Math.max(1, r));
      g.addColorStop(0, rgba(accent, 0.85));
      g.addColorStop(1, rgba(accent, 0.25));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, big ? base - r : y, Math.max(r, k > 0 ? 1.5 : 0), 0, Math.PI * 2);
      ctx.fill();
      if (big && k > 0) {
        ctx.strokeStyle = rgba(accent, 0.8);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.globalAlpha = clamp(k * 2, 0, 1);
      text(ctx, fmtP(m.p), x, base + 16, { size: big ? 12 : 10, weight: 700, mono: true, align: 'center', c: big ? '#fff' : C.text });
      text(ctx, `${m.l}L`, x, base + 29, { size: 9, mono: true, align: 'center', c: C.dim });
      if (big && k > 0.6) {
        text(ctx, '96 layers · d_model 12,288', x, base - R * 2 * k + 30, { size: 10.5, weight: 600, align: 'center' });
        text(ctx, '96 heads × 128 · 2048 context', x, base - R * 2 * k + 46, { size: 10, align: 'center', c: C.dim });
      }
      ctx.globalAlpha = 1;
    });
    text(ctx, 'circle area ∝ parameters · same architecture, 1,400× scale', 14, 22, { size: 10.5, weight: 600, c: C.text });
  };
  return <Canvas draw={draw} label="The eight GPT-3 model sizes drawn with area proportional to parameter count" />;
}

/* gpt-p3 · filtering 45 TB of crawl down to a weighted 300B-token mix */
const MIX = [
  { n: 'Common Crawl', w: 0.6, c: '#8e8e93' },
  { n: 'WebText2', w: 0.22, c: C.cyan },
  { n: 'Books1', w: 0.08, c: C.orange },
  { n: 'Books2', w: 0.08, c: C.yellow },
  { n: 'Wikipedia', w: 0.03, c: C.green },
];
type Bit = { x: number; y: number; vy: number; src: number; fate: number; dead: number };

function DataFilterScene({ accent }: SceneProps) {
  const s = useRef({ bits: [] as Bit[], acc: 0, tb: 0 });
  const draw: Draw = (ctx, w, h, _t, dt) => {
    const S = s.current;
    const g1 = w * 0.3, g2 = w * 0.48, end = w * 0.66;
    S.acc += dt;
    while (S.acc > 0.025) {
      S.acc -= 0.025;
      const curated = Math.random() < 0.18;
      const src = curated ? 1 + Math.floor(Math.random() * 4) : 0;
      S.bits.push({ x: curated ? g2 + 4 : 10, y: 40 + Math.random() * (h - 90), vy: 0, src, fate: curated ? 9 : Math.random() < 0.82 ? 1 : Math.random() < 0.3 ? 2 : 9, dead: 0 });
    }
    S.tb = Math.min(45, S.tb + dt * 4);
    ctx.globalCompositeOperation = 'lighter';
    S.bits = S.bits.filter((b) => b.x < end + 4 && b.dead < 1);
    for (const b of S.bits) {
      if ((b.fate === 1 && b.x > g1) || (b.fate === 2 && b.x > g2)) {
        b.dead += dt * 1.6;
        b.vy += 300 * dt;
        b.y += b.vy * dt;
        b.x += 30 * dt;
        dot(ctx, b.x, b.y, 1.8, rgba(C.pink, 0.8 * (1 - b.dead)));
        continue;
      }
      b.x += 150 * dt;
      const clean = b.x > g1;
      const col = b.src === 0 ? (clean ? '#c7c7cc' : '#6e6e73') : MIX[b.src].c;
      dot(ctx, b.x, b.y, 1.8, col, clean ? 3 : 0);
    }
    ctx.globalCompositeOperation = 'source-over';
    [[g1, 'quality classifier'], [g2, 'fuzzy dedup']].forEach(([x, lab]) => {
      const gx = x as number;
      const gr = ctx.createLinearGradient(gx - 6, 0, gx + 6, 0);
      gr.addColorStop(0, rgba(accent, 0));
      gr.addColorStop(0.5, rgba(accent, 0.55));
      gr.addColorStop(1, rgba(accent, 0));
      ctx.fillStyle = gr;
      ctx.fillRect(gx - 6, 34, 12, h - 76);
      text(ctx, lab as string, gx, 26, { size: 9.5, weight: 600, align: 'center', c: accent });
    });
    text(ctx, `raw crawl ${S.tb.toFixed(0)} TB`, 12, 26, { size: 9.5, weight: 600, mono: true, c: C.dim });
    text(ctx, '+ curated', g2 + 8, h - 30, { size: 9.5, c: C.dim });
    // Mixture bar
    const mx = end + 26, mw = w - mx - 14, my = 40, mh = h - 90;
    let y = my;
    text(ctx, 'TRAINING MIX', mx, 26, { size: 9.5, weight: 600, c: C.dim });
    MIX.forEach((m) => {
      const hh = m.w * mh;
      ctx.fillStyle = rgba(m.c, 0.75);
      ctx.fillRect(mx, y, 18, hh - 1.5);
      if (hh > 9) text(ctx, `${m.n} ${Math.round(m.w * 100)}%`, mx + 26, y + Math.min(hh / 2 + 4, hh - 1), { size: 9.5, c: C.text });
      y += hh;
    });
    text(ctx, '45 TB → 570 GB → 300B tokens', 12, h - 12, { size: 10.5, weight: 700, mono: true });
  };
  return <Canvas draw={draw} label="Raw web data filtered by a quality classifier and deduplication into a weighted training mix" />;
}

/* gpt-p4 · few-shot gains grow with scale; arithmetic emerges abruptly */
const PX = [0.125, 0.35, 0.76, 1.3, 2.7, 6.7, 13, 175];
const zip = (ys: number[]) => PX.map((p, i) => [p, ys[i]] as [number, number]);

function ScalingCurvesScene({ accent }: SceneProps) {
  const [mode, setMode] = useState<'lambada' | 'math'>('lambada');
  const mRef = useRef(mode);
  mRef.current = mode;
  const s = useRef({ start: 0, last: mode });
  const draw: Draw = (ctx, w, h, t) => {
    const S = s.current;
    if (S.last !== mRef.current) {
      S.last = mRef.current;
      S.start = t;
    }
    const p = ease((t - S.start) / 4);
    const lam = mRef.current === 'lambada';
    lineChart(ctx, 50, 32, w - 150, h - 80, {
      xr: [0.1, 200],
      yr: [0, 100],
      logX: true,
      progress: p,
      series: lam
        ? [
            { pts: zip([42.7, 54.3, 60.4, 63.6, 67.1, 70.3, 72.5, 76.2]), color: C.cyan, label: 'zero-shot 76.2' },
            { pts: zip([22, 36, 45, 52, 61, 69, 76, 86.4]), color: accent, label: 'few-shot 86.4', width: 2.6 },
          ]
        : [
            { pts: zip([0.8, 1.5, 2, 3, 5, 9, 30, 100]), color: C.green, label: '2-digit + 100%' },
            { pts: zip([0.2, 0.3, 0.4, 0.5, 0.8, 2, 8, 80.4]), color: accent, label: '3-digit + 80.4%', width: 2.6 },
            { pts: zip([0, 0, 0.1, 0.1, 0.2, 0.5, 1.5, 25.5]), color: C.orange, label: '4-digit + 25.5%' },
          ],
      xTicks: [[0.125, '125M'], [1.3, '1.3B'], [13, '13B'], [175, '175B']],
      yTicks: [[0, '0'], [50, '50'], [100, '100']],
      yLabel: lam ? 'LAMBADA ACCURACY %' : 'FEW-SHOT ARITHMETIC ACCURACY %',
      xLabel: 'parameters (log)',
    });
    text(ctx, lam ? 'few-shot overtakes zero-shot only at scale' : 'near zero, then a sudden takeoff', w - 14, h - 10, { size: 10.5, weight: 700, c: C.yellow, align: 'right' });
    text(ctx, '175B values from the paper; smaller sizes approximate', 14, h - 10, { size: 9.5, c: C.dim });
  };
  return (
    <>
      <Canvas draw={draw} label="Accuracy versus model size: few-shot gains widen and arithmetic emerges suddenly at 175B" />
      <Controls>
        <Segmented accent={accent} value={mode} onChange={setMode} options={[{ id: 'lambada', label: 'LAMBADA' }, { id: 'math', label: 'Arithmetic' }]} />
        <Hint>Log scale: each tick is ~10× more parameters</Hint>
      </Controls>
    </>
  );
}

/* gpt-p5 · 13-gram contamination audit */
const Q = 'Which planet in our solar system has the longest day because it rotates backwards very slowly on its axis compared to Earth'.split(' ');
const DIRTY_AT = 7; // the training text contains Q[7..19]

function ContaminationScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const L = Q.length - 13 + 1;
    const pos = Math.floor(t / 0.55) % (L + 3);
    const win = Math.min(pos, L - 1);
    ctx.font = `500 11px -apple-system, system-ui, sans-serif`;
    const xs: number[] = [];
    let x = 14, y = 50;
    const rows: number[] = [];
    Q.forEach((wd) => {
      const ww = ctx.measureText(wd + ' ').width;
      if (x + ww > w - 14) {
        x = 14;
        y += 22;
      }
      xs.push(x);
      rows.push(y);
      x += ww;
    });
    text(ctx, 'BENCHMARK QUESTION · sliding 13-word window', 14, 26, { size: 9.5, weight: 600, c: C.dim });
    const hit = win === DIRTY_AT;
    Q.forEach((wd, i) => {
      const inW = i >= win && i < win + 13;
      if (inW) {
        ctx.fillStyle = hit ? rgba(C.pink, 0.35) : rgba(accent, 0.22);
        ctx.fillRect(xs[i] - 2, rows[i] - 12, ctx.measureText(wd).width + 4, 16);
      }
      text(ctx, wd, xs[i], rows[i], { size: 11, c: inW ? '#fff' : C.dim, weight: inW ? 600 : 500 });
    });
    // Training corpus stream
    const cy = y + 46;
    text(ctx, 'TRAINING CORPUS (Common Crawl)', 14, cy - 14, { size: 9.5, weight: 600, c: C.dim });
    const corpus = `… forum post: fun facts! ${Q.slice(DIRTY_AT, DIRTY_AT + 13).join(' ')} — and Mercury is closest … recipe blog: preheat the oven …`;
    const off = (t * 40) % 400;
    ctx.save();
    ctx.beginPath();
    ctx.rect(14, cy - 2, w - 28, 22);
    ctx.clip();
    text(ctx, corpus, 14 - off + 200, cy + 14, { size: 11, mono: true, c: hit ? C.pink : C.dim });
    ctx.restore();
    // Verdict
    const vy = cy + 50;
    ctx.fillStyle = hit ? rgba(C.pink, 0.15) : rgba(C.green, 0.1);
    pill(ctx, 14, vy, w - 28, 34, 10);
    ctx.fill();
    text(ctx, hit ? '13-gram match found → example flagged “dirty”' : 'no 13-gram overlap yet → “clean”', 28, vy + 21, { size: 11.5, weight: 700, c: hit ? C.pink : C.green });
    text(ctx, 'then: score on clean subset vs. full set', w - 28, vy + 21, { size: 10, c: C.dim, align: 'right' });
  };
  return (
    <>
      <Canvas draw={draw} label="A 13-word window sliding over a benchmark question to check for overlap with training data" />
      <Controls>
        <Hint>If accuracy on clean examples matches the full set, memorization didn’t inflate the score</Hint>
      </Controls>
    </>
  );
}

/* gpt-p6 · next-token objective vs what the user meant */
const PROMPT = 'Explain the moon landing to a 6 year old in a few sentences.';
const RAW = ['Explain the theory of gravity to a 6 year old.', 'Explain the theory of relativity to a 6 year old.', 'Explain the big bang theory to a 6 year old.'];
const WANT = ['People went to the moon in a big rocket,', 'walked around on it, and came back to Earth', 'to share pictures with everyone.'];

function ObjectiveScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const L = 11;
    text(ctx, 'PROMPT', 14, 26, { size: 9.5, weight: 600, c: C.dim });
    text(ctx, PROMPT, 14, 44, { size: 12, weight: 600 });
    const colW = (w - 42) / 2;
    const lanes = [
      { x: 14, title: 'GPT-3: most likely next tokens', lines: RAW, col: C.orange },
      { x: 28 + colW, title: 'What the user actually wanted', lines: WANT, col: C.green },
    ];
    lanes.forEach((ln, li) => {
      ctx.fillStyle = rgba(ln.col, 0.07);
      pill(ctx, ln.x, 60, colW, h - 110, 12);
      ctx.fill();
      ctx.strokeStyle = rgba(ln.col, 0.3);
      ctx.stroke();
      text(ctx, ln.title, ln.x + 12, 80, { size: 10.5, weight: 700, c: ln.col });
      ln.lines.forEach((s, i) => {
        const k = seg(t, L, 0.6 + i * 1.6 + li * 0.2, 2 + i * 1.6 + li * 0.2);
        typed(ctx, s, ln.x + 12, 104 + i * 20, k, t, { size: 10.5, c: C.text });
      });
    });
    text(ctx, 'objective: maximize  Σ log P(next token | text so far)   ≠   “follow the instruction”', 14, h - 18, { size: 10.5, mono: true, c: accent });
  };
  return <Canvas draw={draw} label="GPT-3 continuing a prompt with more similar prompts instead of answering it" />;
}

export const GPT3_SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  'gpt-p1': InContextScene,
  'gpt-p2': ModelSizesScene,
  'gpt-p3': DataFilterScene,
  'gpt-p4': ScalingCurvesScene,
  'gpt-p5': ContaminationScene,
  'gpt-p6': ObjectiveScene,
};
