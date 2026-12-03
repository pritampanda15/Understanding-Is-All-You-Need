import type { ReactNode } from 'react';
import { C, Story, arrow, dot, ease, gauss, lerp, pill, rgba, rng, text, type SceneProps, type Step, type StoryState } from '../stage';

/*
 * Fourth batch: what the five papers take for granted (residual connections, BPE, scaling laws)
 * plus GANs and retrieval-augmented generation. Numbers are computed live where possible.
 */

type DrawS = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number, s: StoryState) => void;

/* ───────── Residual connections ───────── */

const RES_STEPS: Step[] = [
  { caption: 'A deep network: 12 layers stacked in a line. To learn, an error signal must travel backwards through every one.', dur: 4 },
  { caption: 'Each layer shrinks the signal a little. After 12 layers almost nothing reaches the start, so the early layers barely learn.', dur: 4.5 },
  { caption: 'The ResNet trick: give every block a shortcut. Its output is F(x) + x, so the block only has to learn a correction.', dur: 4.5 },
  { caption: 'Now the signal rides the shortcut highway straight back. Every layer gets a strong learning signal.', dur: 4 },
  { caption: 'Result: deeper finally means better. ResNet trained 152 layers, and every transformer uses this same + x.', dur: 5 },
];

function ResidualScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k }) => {
    const N = 12;
    const skip = step >= 2;
    const x0 = 22, x1 = w - 22, bw = (x1 - x0) / N;
    const cy = h * 0.3;
    // Gradient magnitude reaching each layer when the signal flows back from the output.
    const grad = (i: number) => (skip ? Math.pow(0.97, N - 1 - i) : Math.pow(0.72, N - 1 - i));
    for (let i = 0; i < N; i++) {
      const x = x0 + i * bw + bw * 0.15;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      pill(ctx, x, cy - 18, bw * 0.7, 36, 7);
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.55);
      ctx.lineWidth = 1;
      ctx.stroke();
      if (i < N - 1) arrow(ctx, x + bw * 0.7, cy, x + bw, cy, 'rgba(255,255,255,0.3)', 1);
      if (skip && i % 2 === 0 && i < N - 1) {
        const a = x + bw * 0.35, b = x + bw * 1.35;
        const kk = step === 2 ? ease(Math.min(1, k * 2 - i * 0.05)) : 1;
        if (kk > 0) {
          ctx.strokeStyle = C.green;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(a, cy - 18);
          ctx.quadraticCurveTo((a + b) / 2, cy - 18 - 30 * kk, lerp(a, b, kk), cy - 18);
          ctx.stroke();
        }
      }
    }
    text(ctx, 'input', x0, cy + 32, { size: 10, c: C.dim });
    text(ctx, 'output', x1, cy + 32, { size: 10, align: 'right', c: C.dim });
    if (skip) text(ctx, 'F(x) + x', x0 + bw * 1.35, cy - 56, { size: 11, weight: 800, mono: true, align: 'center', c: C.green });
    // Gradient bars under the layers
    if (step >= 1) {
      const by = h - 30, maxH = h * 0.28;
      text(ctx, 'learning signal reaching each layer', x0, by - maxH - 10, { size: 10.5, weight: 700, c: skip ? C.green : C.orange });
      for (let i = 0; i < N; i++) {
        const sweep = step === 1 || step === 3 ? clamp01((k * 1.6 * N - (N - 1 - i)) / 2) : 1;
        const g = grad(i) * sweep;
        const x = x0 + i * bw + bw * 0.25;
        ctx.fillStyle = skip ? C.green : C.orange;
        ctx.fillRect(x, by - maxH * g, bw * 0.5, maxH * g);
      }
      const first = grad(0);
      text(ctx, `layer 1 gets ${(first * 100).toFixed(first < 0.01 ? 2 : 0)}%`, x0, by + 16, { size: 10.5, mono: true, c: skip ? C.green : C.orange });
    }
    if (step === 4) {
      const pulse = 0.6 + 0.4 * Math.sin(t * 3);
      text(ctx, '152 layers ✓', x1, by0(h) + 16, { size: 12, weight: 800, align: 'right', c: rgba(C.green, pulse) });
    }
  };
  return <Story steps={RES_STEPS} accent={accent} draw={draw} label="Residual connections: a shortcut around each block lets the learning signal reach early layers" />;
}
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const by0 = (h: number) => h - 30;

/* ───────── GANs ───────── */

const GAN = (() => {
  const r = rng(131);
  const real = Array.from({ length: 70 }, (_, i) => (i % 2 ? 0.7 : -0.55) + gauss(r) * 0.13).sort((a, b) => a - b);
  const fake0 = Array.from({ length: 70 }, () => -0.05 + gauss(r) * 0.12).sort((a, b) => a - b);
  return { real, fake0 };
})();
const kde = (xs: number[], x: number, bw = 0.09) => xs.reduce((s, v) => s + Math.exp(-((x - v) ** 2) / (2 * bw * bw)), 0) / xs.length;
const GAN_STEPS: Step[] = [
  { caption: 'Two networks play a game. The generator (orange) forges fake samples. The green dots are real data.', dur: 4 },
  { caption: 'The discriminator is a detective. Its curve says “how real does this look?” High over real data, low over fakes.', dur: 4.5 },
  { caption: 'The generator follows the detective’s curve uphill, moving its fakes to where things look real.', dur: 4.5 },
  { caption: 'Round after round, the forger improves and the detective sharpens. The fakes spread to cover both bumps.', dur: 5 },
  { caption: 'At the end, fakes match reality and the detective can only guess: 50/50 everywhere. That’s how GANs made realistic faces.', dur: 5 },
];

function GanScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k }) => {
    let p = 0;
    if (step === 2) p = 0.3 * ease(k);
    if (step === 3) p = lerp(0.3, 0.85, ease(k));
    if (step === 4) p = lerp(0.85, 1, ease(k * 1.5));
    const fake = GAN.fake0.map((v, i) => lerp(v, GAN.real[i], p));
    const X = (v: number) => w / 2 + v * w * 0.4;
    const base = h * 0.72;
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.moveTo(14, base);
    ctx.lineTo(w - 14, base);
    ctx.stroke();
    // Density humps
    const hump = (xs: number[], col: string) => {
      ctx.fillStyle = rgba(col, 0.18);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(14, base);
      for (let px = 14; px <= w - 14; px += 3) ctx.lineTo(px, base - kde(xs, (px - w / 2) / (w * 0.4)) * h * 0.2);
      ctx.lineTo(w - 14, base);
      ctx.fill();
      ctx.stroke();
    };
    hump(GAN.real, C.green);
    hump(fake, C.orange);
    GAN.real.forEach((v, i) => dot(ctx, X(v), base + 10 + (i % 3) * 5, 2.2, C.green));
    fake.forEach((v, i) => dot(ctx, X(v), base + 30 + (i % 3) * 5, 2.2, C.orange));
    if (step >= 1) {
      // D(x) = p_real / (p_real + p_fake): the optimal detective for these two samples
      const top = 30, hh = h * 0.3;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let px = 14; px <= w - 14; px += 3) {
        const x = (px - w / 2) / (w * 0.4);
        const pr = kde(GAN.real, x) + 1e-3, pf = kde(fake, x) + 1e-3;
        const d = step === 4 && k > 0.6 ? lerp(pr / (pr + pf), 0.5, ease((k - 0.6) * 2.5)) : pr / (pr + pf);
        const y = top + hh * (1 - d);
        if (px === 14) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(14, top + hh / 2);
      ctx.lineTo(w - 14, top + hh / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, 'detective: “real?”', 14, top - 8, { size: 10.5, weight: 700, c: accent });
      text(ctx, '50%', w - 14, top + hh / 2 - 4, { size: 9.5, align: 'right', mono: true, c: C.dim });
    }
    if (step >= 2 && step < 4) {
      // Nudge arrows on a few fakes, pointing toward the nearest real bump
      fake.forEach((v, i) => {
        if (i % 9) return;
        const dir = Math.sign(GAN.real[i] - v);
        if (Math.abs(GAN.real[i] - v) < 0.05) return;
        const x = X(v), y = base + 30 + (i % 3) * 5 - 12;
        arrow(ctx, x, y, x + dir * (12 + 3 * Math.sin(t * 4)), y, C.orange, 1.3);
      });
    }
    text(ctx, 'real', w - 14, base + 14, { size: 9.5, align: 'right', c: C.green });
    text(ctx, 'fake', w - 14, base + 34, { size: 9.5, align: 'right', c: C.orange });
  };
  return <Story steps={GAN_STEPS} accent={accent} draw={draw} label="A GAN: a generator moves fake samples toward real data while a discriminator tries to tell them apart" />;
}

/* ───────── Byte-pair encoding ───────── */

const BPE = (() => {
  const corpus: Array<[string, number]> = [['low', 5], ['lower', 2], ['lowest', 2], ['newer', 6], ['newest', 3], ['wider', 3]];
  let words = corpus.map(([wd, f]) => ({ syms: [...wd], f }));
  const merges: Array<{ pair: string; count: number; words: string[][] }> = [];
  for (let m = 0; m < 7; m++) {
    const counts = new Map<string, number>();
    words.forEach(({ syms, f }) => {
      for (let i = 0; i < syms.length - 1; i++) counts.set(syms[i] + '|' + syms[i + 1], (counts.get(syms[i] + '|' + syms[i + 1]) ?? 0) + f);
    });
    const [pair, count] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    const [a, b] = pair.split('|');
    words = words.map(({ syms, f }) => {
      const out: string[] = [];
      for (let i = 0; i < syms.length; i++) {
        if (syms[i] === a && syms[i + 1] === b) {
          out.push(a + b);
          i++;
        } else out.push(syms[i]);
      }
      return { syms: out, f };
    });
    merges.push({ pair: a + ' + ' + b, count, words: words.map((x) => x.syms) });
  }
  const initial = corpus.map(([wd]) => [...wd]);
  const top3 = (() => {
    const counts = new Map<string, number>();
    corpus.forEach(([wd, f]) => {
      for (let i = 0; i < wd.length - 1; i++) counts.set(wd[i] + wd[i + 1], (counts.get(wd[i] + wd[i + 1]) ?? 0) + f);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  })();
  return { corpus, initial, merges, top3 };
})();
const BPE_STEPS: Step[] = [
  { caption: 'Models can’t read letters directly. Start by splitting every word into single characters.', dur: 3.5 },
  { caption: 'Count which neighbouring pairs show up most often across all the text.', dur: 4 },
  { caption: 'Merge the most common pair into one new token, then count again. Repeat. Common chunks grow.', dur: 7 },
  { caption: 'After a few merges, frequent pieces like “er” and “est” are single tokens. Each word needs fewer tokens.', dur: 4 },
  { caption: 'GPT-3 ran this until it had 50,257 tokens. Common words are one token, and rare words split into known pieces.', dur: 5 },
];

function BpeScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, lt }) => {
    let words = BPE.initial;
    let nMerged = 0;
    if (step === 2) nMerged = Math.min(BPE.merges.length, Math.floor(lt / 0.9) + 1);
    if (step >= 3) nMerged = BPE.merges.length;
    if (nMerged) words = BPE.merges[nMerged - 1].words;
    const rowH = Math.min(30, (h - 40) / BPE.corpus.length);
    const lx = 14;
    let tokens = 0;
    words.forEach((syms, r) => {
      const y = 22 + r * rowH;
      text(ctx, `×${BPE.corpus[r][1]}`, lx, y + rowH * 0.55, { size: 10, mono: true, c: C.dim });
      let x = lx + 30;
      syms.forEach((sym) => {
        const tw = 9 + sym.length * 8;
        const merged = sym.length > 1;
        ctx.fillStyle = merged ? rgba(accent, 0.3) : 'rgba(255,255,255,0.08)';
        pill(ctx, x, y + 3, tw, rowH - 8, 6);
        ctx.fill();
        if (merged) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        text(ctx, sym, x + tw / 2, y + rowH * 0.6, { size: 11.5, weight: 700, mono: true, align: 'center', c: merged ? '#fff' : C.text });
        x += tw + 3;
      });
      tokens += syms.length * BPE.corpus[r][1];
    });
    const rx = w * 0.62;
    if (step === 1) {
      text(ctx, 'most common pairs', rx, 30, { size: 11, weight: 700, c: accent });
      BPE.top3.forEach(([pr, c], i) => text(ctx, `${pr[0]} ${pr[1]}  ×${c}`, rx, 54 + i * 20, { size: 12, mono: true, c: i ? C.text : '#fff', weight: i ? 500 : 800 }));
    }
    if (step >= 2) {
      text(ctx, 'merges so far', rx, 30, { size: 11, weight: 700, c: accent });
      BPE.merges.slice(0, nMerged).forEach((m, i) => text(ctx, `${i + 1}. ${m.pair}`, rx, 50 + i * 16, { size: 10.5, mono: true, c: i === nMerged - 1 ? '#fff' : C.dim }));
    }
    text(ctx, `${tokens} tokens in total`, rx, h - 14, { size: 11, weight: 700, mono: true, c: step >= 2 ? C.green : C.text });
    if (step === 4) {
      ctx.fillStyle = 'rgba(11,11,16,0.97)';
      ctx.fillRect(0, h * 0.58, w, h * 0.42);
      text(ctx, 'a rare word, split into pieces the model knows:', 14, h * 0.58 + 22, { size: 10.5, c: C.dim });
      let x = 14;
      ['un', 'believ', 'ably'].forEach((p) => {
        const tw = 14 + p.length * 9;
        ctx.fillStyle = rgba(accent, 0.3);
        pill(ctx, x, h * 0.58 + 34, tw, 26, 7);
        ctx.fill();
        text(ctx, p, x + tw / 2, h * 0.58 + 52, { size: 13, weight: 800, mono: true, align: 'center' });
        x += tw + 5;
      });
      text(ctx, '(illustrative split)', x + 6, h * 0.58 + 52, { size: 9.5, c: C.dim });
    }
  };
  return <Story steps={BPE_STEPS} accent={accent} draw={draw} label="Byte-pair encoding: repeatedly merging the most frequent pair of symbols to build a token vocabulary" />;
}

/* ───────── Scaling laws ───────── */

// Kaplan et al. (2020): L(N) ≈ (N / 8.8e13)^−0.076 for non-embedding parameters N.
const SL_N = [1e6, 1e7, 1e8, 1e9, 1e10];
const SL_GPT3 = 1.75e11;
const lossAt = (n: number) => Math.pow(n / 8.8e13, -0.076);
const SL_STEPS: Step[] = [
  { caption: 'Train a small language model and measure its loss (how wrong its next-word guesses are).', dur: 3.5 },
  { caption: 'Train bigger and bigger ones, 10× more parameters each time. Each one does a bit better.', dur: 4.5 },
  { caption: 'Now stretch the size axis so each 10× takes equal space (a log scale). The points fall on a straight line!', dur: 4.5 },
  { caption: 'A straight line can be extended. Researchers predicted how good a 175-billion-parameter model would be before building it.', dur: 5 },
  { caption: 'That prediction justified GPT-3. Later work (Chinchilla) showed data must grow too: about 20 tokens per parameter.', dur: 5 },
];

function ScalingScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k }) => {
    const L = 40, R = w - 20, T = 24, B = h - 34;
    const logMix = step < 2 ? 0 : step === 2 ? ease(k * 1.4) : 1;
    const maxN = step >= 3 ? SL_GPT3 * 2 : SL_N[SL_N.length - 1] * 1.1;
    const xOf = (n: number) => {
      const lin = n / maxN;
      const lg = (Math.log10(n) - 5.5) / (Math.log10(maxN) - 5.5);
      return L + (R - L) * lerp(lin, lg, logMix);
    };
    const lo = 1.4, hi = 4.2;
    const yOf = (l: number) => B - ((l - lo) / (hi - lo)) * (B - T);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(L, T);
    ctx.lineTo(L, B);
    ctx.lineTo(R, B);
    ctx.stroke();
    text(ctx, 'loss ↓ better', L - 4, T - 8, { size: 10, c: C.dim });
    text(ctx, logMix > 0.5 ? 'parameters (log scale)' : 'parameters', R, B + 26, { size: 10, align: 'right', c: C.dim });
    const shown = step === 0 ? 1 : step === 1 ? Math.min(SL_N.length, 1 + Math.floor(k * 1.2 * SL_N.length)) : SL_N.length;
    if (step >= 2) {
      ctx.strokeStyle = rgba(accent, 0.8 * logMix);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const n = Math.pow(10, 6 + (i / 60) * (Math.log10(SL_N[SL_N.length - 1]) - 6));
        const x = xOf(n), y = yOf(lossAt(n));
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    if (step >= 3) {
      const kk = step === 3 ? ease(k * 1.3) : 1;
      const n1 = SL_N[SL_N.length - 1], n2 = Math.pow(10, lerp(Math.log10(n1), Math.log10(SL_GPT3), kk));
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = rgba(accent, 0.9);
      ctx.beginPath();
      ctx.moveTo(xOf(n1), yOf(lossAt(n1)));
      ctx.lineTo(xOf(n2), yOf(lossAt(n2)));
      ctx.stroke();
      ctx.setLineDash([]);
      if (kk > 0.95) {
        text(ctx, '★', xOf(SL_GPT3), yOf(lossAt(SL_GPT3)) + 7, { size: 20, align: 'center', c: C.yellow });
        text(ctx, `GPT-3 (175B) predicted: ${lossAt(SL_GPT3).toFixed(2)}`, R, T + 4, { size: 10.5, weight: 800, align: 'right', mono: true, c: C.yellow });
      }
    }
    const labels = ['1M', '10M', '100M', '1B', '10B'];
    SL_N.slice(0, shown).forEach((n, i) => {
      const x = xOf(n), y = yOf(lossAt(n));
      dot(ctx, x, y, 5, '#fff', 8);
      if (logMix > 0.5 || i >= 3) text(ctx, labels[i], x, B + 14, { size: 9.5, align: 'center', mono: true, c: C.dim });
      text(ctx, lossAt(n).toFixed(2), x + 7, y - 8, { size: 9.5, mono: true, c: C.text });
    });
    if (step === 4) text(ctx, 'L ∝ N^−0.076', R, T + 24, { size: 12, weight: 800, align: 'right', mono: true, c: accent });
  };
  return <Story steps={SL_STEPS} accent={accent} draw={draw} label="Scaling laws: language-model loss falls on a straight line against model size on a log scale, which predicted GPT-3" />;
}

/* ───────── Retrieval-augmented generation ───────── */

const RAG_DOCS = [
  { t: 'Vacation: new staff get 20 days', x: 0.72, y: 0.3 },
  { t: 'Vacation days roll over (max 5)', x: 0.8, y: 0.42 },
  { t: 'Holidays: office closed Dec 25', x: 0.62, y: 0.2 },
  { t: 'Parking: level B for visitors', x: 0.18, y: 0.75 },
  { t: 'Wi-Fi password changes monthly', x: 0.3, y: 0.82 },
  { t: 'Expenses: submit within 30 days', x: 0.2, y: 0.5 },
  { t: 'Laptops are replaced every 3 years', x: 0.4, y: 0.6 },
  { t: 'Sick leave: tell your manager', x: 0.58, y: 0.55 },
];
const RAG_Q = { x: 0.74, y: 0.36 };
const RAG_TOP = RAG_DOCS.map((d, i) => ({ i, d: Math.hypot(d.x - RAG_Q.x, d.y - RAG_Q.y) }))
  .sort((a, b) => a.d - b.d)
  .slice(0, 3)
  .map((v) => v.i);
const RAG_STEPS: Step[] = [
  { caption: '“How many vacation days do new staff get?” A plain LLM never saw your company handbook, so it guesses confidently. That’s a hallucination.', dur: 4.5 },
  { caption: 'Retrieval-augmented generation: first, split the handbook into chunks and turn each into an embedding, a point on a map of meaning.', dur: 4.5 },
  { caption: 'Embed the question too. The nearest chunks (closest in meaning) are the most relevant ones.', dur: 4 },
  { caption: 'Paste those chunks into the prompt. The model’s context window holds the question plus the retrieved facts.', dur: 4.5 },
  { caption: 'Now the answer is grounded in the documents, with a source to check. No retraining needed when the handbook changes.', dur: 5 },
];

function RagScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k }) => {
    if (step === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      pill(ctx, 16, 26, w * 0.7, 34, 14);
      ctx.fill();
      text(ctx, 'How many vacation days do new staff get?', 28, 47, { size: 12, weight: 600 });
      ctx.fillStyle = rgba(C.pink, 0.16);
      pill(ctx, w * 0.25, 80, w * 0.7, 34, 14);
      ctx.fill();
      text(ctx, '“New staff get 15 days.”', w * 0.25 + 12, 101, { size: 12, weight: 700, c: C.pink });
      text(ctx, '✕ made up: no access to your handbook', w * 0.25 + 12, 132, { size: 10.5, c: C.dim });
      return;
    }
    const mapW = step >= 3 ? w * 0.5 : w - 28, mapH = h - 40;
    const M = (x: number, y: number): [number, number] => [14 + x * mapW, 22 + y * mapH];
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.strokeRect(14, 22, mapW, mapH);
    text(ctx, 'embedding map of the handbook', 14, 14, { size: 10, c: C.dim });
    RAG_DOCS.forEach((d, i) => {
      const lit = step >= 2 && RAG_TOP.includes(i);
      const [x, y] = M(d.x, d.y);
      if (lit) {
        ctx.strokeStyle = rgba(accent, 0.7);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(...M(RAG_Q.x, RAG_Q.y));
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      dot(ctx, x, y, lit ? 6 : 4.5, lit ? accent : '#8e8e93', lit ? 8 : 0);
      if (step === 1) text(ctx, d.t, d.x > 0.55 ? x - 8 : x + 8, y + 4, { size: 9.5, align: d.x > 0.55 ? 'right' : 'left', c: C.dim });
    });
    if (step >= 2) {
      const [qx, qy] = M(RAG_Q.x, RAG_Q.y);
      dot(ctx, qx, qy, 6, C.yellow, 12);
      if (step < 3) {
        text(ctx, 'question', qx, qy + 20, { size: 10, weight: 700, align: 'center', c: C.yellow });
        text(ctx, 'nearest chunks:', 24, 40, { size: 10, weight: 700, c: accent });
        RAG_TOP.forEach((i, j) => text(ctx, `${j + 1}. ${RAG_DOCS[i].t}`, 24, 56 + j * 14, { size: 9.5, c: '#fff' }));
      }
    }
    if (step >= 3) {
      const bx = w * 0.5 + 30, bw = w - bx - 14;
      text(ctx, 'context window', bx, 30, { size: 11, weight: 700, c: accent });
      const blocks: Array<[string, string]> = [
        ['instructions', '#8e8e93'],
        ...RAG_TOP.map((i) => [RAG_DOCS[i].t, accent] as [string, string]),
        ['question', C.yellow],
      ];
      const shown = step === 3 ? Math.ceil(ease(k * 1.4) * blocks.length) : blocks.length;
      blocks.slice(0, shown).forEach(([lbl, col], i) => {
        const y = 42 + i * 24;
        ctx.fillStyle = rgba(col, 0.22);
        pill(ctx, bx, y, bw, 20, 6);
        ctx.fill();
        text(ctx, lbl.length > 24 && bw < 200 ? lbl.slice(0, 22) + '…' : lbl, bx + 8, y + 14, { size: 9.5, c: '#fff' });
      });
      if (step === 4) {
        const y = 42 + blocks.length * 24 + 10;
        ctx.fillStyle = rgba(C.green, 0.18);
        pill(ctx, bx, y, bw, 40, 10);
        ctx.fill();
        text(ctx, '“New staff get 20 days.”', bx + 8, y + 17, { size: 11, weight: 800, c: C.green });
        text(ctx, 'source: Vacation policy', bx + 8, y + 32, { size: 9.5, c: C.dim });
      }
    }
  };
  return <Story steps={RAG_STEPS} accent={accent} draw={draw} label="Retrieval-augmented generation: find the most relevant documents by embedding similarity and put them in the model's context" />;
}

export const BASICS4_SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  residual: ResidualScene,
  gan: GanScene,
  bpe: BpeScene,
  'scaling-laws': ScalingScene,
  rag: RagScene,
};
