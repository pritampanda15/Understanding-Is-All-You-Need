import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  C, Canvas, Controls, Hint, Segmented, Slider, approach, clamp, dot, ease, gauss, lerp, pill, rgba, rng, seg, text,
  type Draw, type SceneProps,
} from '../stage';

/* attn-p1 · RNN steps one token at a time; the Transformer touches all tokens at once */
const P1_TOKENS = ['The', 'cat', 'sat', 'on', 'the', 'mat', 'very', 'happily'];

function ParallelScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const L = 5;
    const ph = (t % L) / L;
    const n = P1_TOKENS.length;
    const gw = w * 0.66;
    const cw = (gw - 100) / n;
    const rows = [
      { lab: 'RNN', y: 56, col: C.orange },
      { lab: 'Transformer', y: 56 + (h - 100) / 2 + 10, col: accent },
    ];
    const rnnStep = Math.min(n - 1, Math.floor(ph * n * 1.05));
    rows.forEach((r, ri) => {
      text(ctx, r.lab, 14, r.y + 5, { size: 11.5, weight: 700, c: r.col });
      for (let i = 0; i < n; i++) {
        const x = 96 + i * cw;
        let lit = 0;
        if (ri === 0) lit = i === rnnStep ? 1 : i < rnnStep ? 0.35 : 0;
        else lit = ph < 0.18 ? ease(ph / 0.06) : 0.35;
        ctx.fillStyle = rgba(r.col, 0.08 + 0.5 * lit);
        pill(ctx, x, r.y - 12, cw - 6, 24, 7);
        ctx.fill();
        ctx.strokeStyle = rgba(r.col, 0.3 + 0.7 * lit);
        ctx.lineWidth = 1;
        ctx.stroke();
        text(ctx, P1_TOKENS[i], x + (cw - 6) / 2, r.y + 4, { size: 10.5, weight: 600, align: 'center', c: lit > 0.5 ? '#fff' : C.dim });
        if (ri === 0 && i < n - 1) {
          const done = i < rnnStep;
          ctx.strokeStyle = rgba(r.col, done ? 0.7 : 0.15);
          ctx.beginPath();
          ctx.moveTo(x + cw - 6, r.y);
          ctx.lineTo(x + cw, r.y);
          ctx.stroke();
        }
      }
      if (ri === 1 && ph < 0.25) {
        const a = 1 - ph / 0.25;
        ctx.strokeStyle = rgba(accent, 0.25 * a);
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++) {
            const xi = 96 + i * cw + (cw - 6) / 2, xj = 96 + j * cw + (cw - 6) / 2;
            ctx.beginPath();
            ctx.moveTo(xi, r.y - 12);
            ctx.quadraticCurveTo((xi + xj) / 2, r.y - 12 - (j - i) * 6, xj, r.y - 12);
            ctx.stroke();
          }
      }
      const done = ri === 0 ? (rnnStep + 1) / n : Math.min(1, ph / 0.06);
      text(ctx, ri === 0 ? `step ${rnnStep + 1} of ${n} — each waits for the last` : done >= 1 ? '1 parallel step — done, GPU free' : '1 parallel step', 96, r.y + 30, { size: 10, c: ri === 0 ? C.dim : C.green });
    });
    // GPU core grid
    const gx = gw + 20, gs = Math.min((w - gx - 16) / 8, (h - 70) / 8);
    text(ctx, 'GPU CORES BUSY', gx, 30, { size: 9.5, weight: 600, c: C.dim });
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++) {
        const rnnBusy = c === rnnStep && r < 4;
        const trBusy = ph < 0.18 && r >= 4;
        const col = r < 4 ? C.orange : accent;
        ctx.fillStyle = rnnBusy || trBusy ? rgba(col, 0.85) : 'rgba(255,255,255,0.06)';
        pill(ctx, gx + c * gs, 42 + r * gs + (r >= 4 ? 8 : 0), gs - 3, gs - 3, 2);
        ctx.fill();
      }
    text(ctx, 'RNN', gx + 8 * gs + 2, 42 + 2 * gs, { size: 9, c: C.orange });
    text(ctx, 'Attn', gx + 8 * gs + 2, 50 + 6 * gs, { size: 9, c: accent });
  };
  return <Canvas draw={draw} label="An RNN processing tokens one by one versus a Transformer processing all tokens in parallel" />;
}

/* attn-p2 · 6 encoder + 6 decoder layers translating German → English */
const SRC = ['Das', 'Haus', 'ist', 'klein'];
const TGT = ['The', 'house', 'is', 'small', '⟨eos⟩'];

function EncDecScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const N = 6;
    const ex = w * 0.2, dx = w * 0.62, bw = Math.min(150, w * 0.26);
    const top = 50, bot = h - 46;
    const bh = (bot - top) / N;
    const gen = Math.floor((t % 7) / 1.2);
    for (let i = 0; i < N; i++) {
      const y = bot - (i + 1) * bh;
      for (const [x, col, lab] of [[ex, C.cyan, 'self-attn · FFN'], [dx, accent, 'masked · cross · FFN']] as const) {
        const lit = 0.5 + 0.5 * Math.sin(t * 3 - i * 0.7);
        ctx.fillStyle = rgba(col, 0.07 + 0.12 * lit);
        pill(ctx, x - bw / 2, y + 3, bw, bh - 6, 7);
        ctx.fill();
        ctx.strokeStyle = rgba(col, 0.45);
        ctx.lineWidth = 1;
        ctx.stroke();
        text(ctx, lab, x, y + bh / 2 + 4, { size: 9.5, align: 'center', c: C.text });
        text(ctx, '+LN', x + bw / 2 - 6, y + 13, { size: 8, mono: true, align: 'right', c: C.dim });
      }
      // cross attention from encoder top
      ctx.strokeStyle = rgba(C.yellow, 0.18 + 0.2 * Math.sin(t * 2 + i));
      ctx.beginPath();
      ctx.moveTo(ex + bw / 2, top + 6);
      ctx.bezierCurveTo((ex + dx) / 2, top + 6, (ex + dx) / 2, y + bh / 2, dx - bw / 2, y + bh / 2);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let n = 0; n < 8; n++) {
      const u = (t * 0.25 + n / 8) % 1;
      dot(ctx, ex + ((n % 4) - 1.5) * 18, lerp(bot, top, u), 2, C.cyan, 6);
      dot(ctx, dx + ((n % 4) - 1.5) * 18, lerp(bot, top, u), 2, accent, 6);
    }
    ctx.globalCompositeOperation = 'source-over';
    SRC.forEach((s, i) => text(ctx, s, ex + (i - 1.5) * (bw / 4), bot + 20, { size: 10.5, weight: 600, align: 'center', c: C.cyan }));
    const shown = Math.min(gen + 1, TGT.length);
    for (let i = 0; i < shown; i++) {
      const k = i === gen ? ease(((t % 7) - gen * 1.2) / 0.4) : 1;
      ctx.globalAlpha = k;
      text(ctx, TGT[i], dx + (i - 2) * (bw / 4.5), top - 14 - (1 - k) * 8, { size: 11, weight: 700, align: 'center', c: i === gen ? '#fff' : accent });
      ctx.globalAlpha = 1;
    }
    text(ctx, '⟨bos⟩ ' + TGT.slice(0, Math.max(0, shown - 1)).join(' '), dx, bot + 20, { size: 10, align: 'center', c: C.dim, mono: true });
    text(ctx, 'ENCODER × 6', ex, top - 14, { size: 9.5, weight: 700, align: 'center', c: C.cyan });
    text(ctx, 'd_model = 512  ·  every sub-layer wrapped in x + Sublayer(LN(x))', 14, h - 8, { size: 9.5, c: C.dim });
  };
  return <Canvas draw={draw} height={270} label="Six encoder and six decoder layers translating a German sentence into English word by word" />;
}

/* attn-p3 · Why divide by √d_k: unscaled scores saturate the softmax */
function ScalingScene({ accent }: SceneProps) {
  const [logd, setLogd] = useState(6);
  const [scaled, setScaled] = useState<'on' | 'off'>('off');
  const d = Math.round(Math.pow(2, logd));
  const scores = useMemo(() => {
    const r = rng(42);
    const q = Array.from({ length: d }, () => gauss(r));
    return Array.from({ length: 8 }, () => {
      let s = 0;
      for (let i = 0; i < d; i++) s += q[i] * gauss(r);
      return s;
    });
  }, [d]);
  const st = useRef({ shown: new Array(8).fill(1 / 8) as number[] });
  const live = useRef({ scores, d, scaled });
  live.current = { scores, d, scaled };
  const draw: Draw = (ctx, w, h, _t, dt) => {
    const { scores: sc, d: dd, scaled: on } = live.current;
    const z = sc.map((v) => (on === 'on' ? v / Math.sqrt(dd) : v));
    const m = Math.max(...z);
    const e = z.map((v) => Math.exp(v - m));
    const Z = e.reduce((a, b) => a + b, 0);
    const p = e.map((v) => v / Z);
    st.current.shown = st.current.shown.map((v, i) => approach(v, p[i], 10, dt));
    // score number line
    const lx = 30, lw = w - 60, ly = 52;
    const range = Math.max(4, ...z.map(Math.abs));
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + lw, ly);
    ctx.stroke();
    text(ctx, `scores q·k${on === 'on' ? ' / √d' : ''}   (spread ≈ ${on === 'on' ? '1' : `√${dd} = ${Math.sqrt(dd).toFixed(1)}`})`, lx, 26, { size: 10, weight: 600, c: C.dim });
    text(ctx, `−${range.toFixed(0)}`, lx, ly + 16, { size: 9, mono: true, c: C.dim });
    text(ctx, `+${range.toFixed(0)}`, lx + lw, ly + 16, { size: 9, mono: true, c: C.dim, align: 'right' });
    z.forEach((v, i) => dot(ctx, lx + ((v / range + 1) / 2) * lw, ly, 5, i === z.indexOf(m) ? C.yellow : accent, 6));
    // softmax bars
    const by = ly + 40, bh = h - by - 40;
    const bw = (w - 60) / 8;
    st.current.shown.forEach((v, i) => {
      const x = 30 + i * bw + 6;
      const hh = v * bh;
      ctx.fillStyle = rgba(accent, 0.2 + 0.8 * v);
      pill(ctx, x, by + bh - hh, bw - 12, Math.max(2, hh), 5);
      ctx.fill();
      text(ctx, `${(v * 100).toFixed(0)}%`, x + (bw - 12) / 2, by + bh - hh - 5, { size: 9.5, mono: true, align: 'center', c: C.text });
      text(ctx, `k${i + 1}`, x + (bw - 12) / 2, by + bh + 14, { size: 9.5, mono: true, align: 'center', c: C.dim });
    });
    const pmax = Math.max(...p);
    const grad = pmax * (1 - pmax);
    const sat = grad < 0.02;
    text(ctx, `softmax gradient ≈ ${grad.toFixed(3)}`, w - 30, h - 10, { size: 10.5, mono: true, align: 'right', weight: 700, c: sat ? C.pink : C.green });
    text(ctx, sat ? 'saturated: one-hot, learning stalls' : 'soft weights: gradients flow', 30, h - 10, { size: 10.5, weight: 700, c: sat ? C.pink : C.green });
  };
  return (
    <>
      <Canvas draw={draw} label="Attention scores and their softmax, with and without dividing by the square root of the key dimension" />
      <Controls>
        <Slider label="d_k" value={logd} min={2} max={9} step={1} onChange={setLogd} accent={accent} display={String(d)} />
        <Segmented accent={accent} value={scaled} onChange={setScaled} options={[{ id: 'off', label: 'raw QKᵀ' }, { id: 'on', label: '÷ √d_k' }]} />
      </Controls>
    </>
  );
}

/* attn-p4 · eight heads, eight different attention patterns, concatenated to 512 */
const P4 = ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it'];
const HEADS: Array<{ n: string; f: (q: number, k: number) => number }> = [
  { n: 'previous word', f: (q, k) => (k === q - 1 ? 4 : 0) },
  { n: 'next word', f: (q, k) => (k === q + 1 ? 4 : 0) },
  { n: 'self', f: (q, k) => (k === q ? 4 : 0) },
  { n: 'sentence start', f: (_q, k) => (k === 0 ? 3.5 : 0) },
  { n: 'coreference', f: (q, k) => (q === 7 && k === 1 ? 5 : k === q ? 1.5 : 0) },
  { n: 'broad context', f: () => 0 },
  { n: 'nouns', f: (_q, k) => (k === 1 || k === 5 ? 2.8 : 0) },
  { n: 'verb', f: (q, k) => (k === 3 ? 2.5 : k === q ? 1 : 0) },
];
const HEAD_COLS = [C.cyan, C.blue, C.purple, C.pink, C.orange, C.yellow, C.green, '#AC8E68'];
const HEAD_W = HEADS.map((hd) =>
  P4.map((_, q) => {
    const s = P4.map((_, k) => (k > q && hd.n !== 'next word' && hd.n !== 'broad context' ? -9 : hd.f(q, k)));
    const e = s.map(Math.exp);
    const Z = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / Z);
  })
);

function HeadsScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const q = Math.floor(t / 1.1) % P4.length;
    const area = w * 0.72;
    const cols = 4;
    const cw = (area - 20) / cols;
    const hs = Math.min(cw - 18, (h - 70) / 2 - 22);
    const cell = hs / 8;
    HEADS.forEach((hd, i) => {
      const x = 14 + (i % cols) * cw;
      const y = 30 + Math.floor(i / cols) * (hs + 30);
      const col = HEAD_COLS[i];
      const [r, g, b] = [parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)];
      for (let a = 0; a < 8; a++)
        for (let k = 0; k < 8; k++) {
          const v = HEAD_W[i][a][k];
          const row = a === q;
          ctx.fillStyle = `rgba(${r},${g},${b},${0.05 + v * (row ? 1 : 0.45)})`;
          ctx.fillRect(x + k * cell, y + a * cell, cell - 1, cell - 1);
        }
      ctx.strokeStyle = rgba(col, 0.9);
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 0.5, y + q * cell - 0.5, hs, cell);
      text(ctx, `head ${i + 1} · ${hd.n}`, x, y - 6, { size: 9, weight: 600, c: col });
    });
    // concat vector
    const vx = area + 14, vw = w - vx - 14;
    const vy = 40, vh = h - 90;
    text(ctx, 'concat → W_O', vx, vy - 12, { size: 9.5, weight: 600, c: C.dim });
    for (let i = 0; i < 8; i++) {
      const y = vy + (i * vh) / 8;
      const pulse = 0.5 + 0.5 * Math.sin(t * 3 - i * 0.6);
      ctx.fillStyle = rgba(HEAD_COLS[i], 0.35 + 0.4 * pulse);
      ctx.fillRect(vx, y, vw * 0.4, vh / 8 - 2);
      text(ctx, '64', vx + vw * 0.4 + 6, y + vh / 16 + 3, { size: 9, mono: true, c: C.dim });
    }
    text(ctx, '8 × 64 = 512', vx, vy + vh + 18, { size: 11, weight: 700, mono: true, c: accent });
    text(ctx, `query: “${P4[q]}”`, 14, h - 10, { size: 10.5, weight: 700, c: C.text });
    text(ctx, 'each head looks for a different relationship, in parallel', area - 10, h - 10, { size: 10, c: C.dim, align: 'right' });
  };
  return <Canvas draw={draw} height={270} label="Eight attention heads with different patterns, concatenated into one 512-dimensional vector" />;
}

/* attn-p5 · sinusoidal positional encoding + complexity */
let PE_IMG: HTMLCanvasElement | null = null;
const PE = (pos: number, i: number) => (i % 2 === 0 ? Math.sin(pos / Math.pow(10000, i / 128)) : Math.cos(pos / Math.pow(10000, (i - 1) / 128)));
function peImage() {
  if (PE_IMG) return PE_IMG;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const g = c.getContext('2d')!;
  const img = g.createImageData(128, 64);
  for (let p = 0; p < 64; p++)
    for (let i = 0; i < 128; i++) {
      const v = PE(p, i);
      const k = (p * 128 + i) * 4;
      img.data[k] = v > 0 ? 40 + 215 * v : 20;
      img.data[k + 1] = 30 + 70 * Math.abs(v);
      img.data[k + 2] = v < 0 ? 60 - 195 * v : 40;
      img.data[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  PE_IMG = c;
  return c;
}

function PositionalScene({ accent }: SceneProps) {
  const [mode, setMode] = useState<'pe' | 'cost'>('pe');
  const mRef = useRef(mode);
  mRef.current = mode;
  const draw: Draw = (ctx, w, h, t) => {
    if (mRef.current === 'pe') {
      const iw = w * 0.5, ih = h - 60;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(peImage(), 30, 30, iw, ih);
      ctx.imageSmoothingEnabled = true;
      const pos = Math.floor(t * 6) % 64;
      const ry = 30 + (pos / 64) * ih;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(29, ry - 0.5, iw + 2, ih / 64 + 1);
      text(ctx, 'position ↓', 26, 26, { size: 9.5, c: C.dim });
      text(ctx, 'embedding dimension →', 30 + iw, 26, { size: 9.5, c: C.dim, align: 'right' });
      text(ctx, `pos ${pos}`, 30 + iw + 6, ry + 4, { size: 9.5, mono: true, c: '#fff' });
      const wx = 30 + iw + 54, ww = w - wx - 14;
      const dims = [0, 6, 20, 60];
      const lh = (h - 50) / dims.length;
      dims.forEach((i, k) => {
        const cy = 36 + k * lh + lh / 2;
        const col = [C.pink, C.orange, C.yellow, C.cyan][k];
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let p = 0; p <= 63; p++) {
          const x = wx + (p / 63) * ww;
          const y = cy - PE(p, i) * lh * 0.35;
          if (p === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        dot(ctx, wx + (pos / 63) * ww, cy - PE(pos, i) * lh * 0.35, 3.5, col, 8);
        text(ctx, `dim ${i}`, wx, cy - lh * 0.38, { size: 9, mono: true, c: col });
      });
      text(ctx, 'PE(pos, 2i) = sin(pos / 10000^(2i/d))', 30, h - 10, { size: 10, mono: true, c: C.text });
      return;
    }
    // Cost: self-attention O(n²·d) vs recurrent O(n·d²), d = 512
    const d = 512;
    const n = Math.round(Math.pow(10, 1 + ((Math.sin(t * 0.35 - Math.PI / 2) + 1) / 2) * 2.4));
    const att = n * n * d, rec = n * d * d;
    const lg = (v: number) => Math.log10(v);
    const max = lg(250 * 250 * 512 * 50);
    const bx = 150, bw = w - bx - 90;
    [['self-attention  n²·d', att, accent], ['recurrent  n·d²', rec, C.orange]].forEach(([lab, v, col], i) => {
      const y = 60 + i * 50;
      text(ctx, lab as string, 14, y + 12, { size: 11, weight: 600, mono: true, c: col as string });
      const ww = clamp((lg(v as number) - 3) / (max - 3), 0, 1) * bw;
      ctx.fillStyle = rgba(col as string, 0.75);
      pill(ctx, bx, y, Math.max(4, ww), 16, 8);
      ctx.fill();
      text(ctx, (v as number).toExponential(1), bx + ww + 8, y + 12, { size: 10.5, mono: true, c: C.text });
    });
    text(ctx, `sequence length n = ${n}`, 14, 32, { size: 12, weight: 700, mono: true });
    const cheaper = n < d;
    text(ctx, cheaper ? 'n < d → attention is cheaper per layer' : 'n > d → attention costs more per layer', 14, 180, { size: 11, weight: 700, c: cheaper ? C.green : C.yellow });
    text(ctx, 'max path between any two words:  attention O(1)  vs  RNN O(n)', 14, h - 16, { size: 10.5, c: C.dim });
  };
  return (
    <>
      <Canvas draw={draw} label="Sinusoidal positional encodings, and the per-layer cost of attention versus recurrence" />
      <Controls>
        <Segmented accent={accent} value={mode} onChange={setMode} options={[{ id: 'pe', label: 'Position waves' }, { id: 'cost', label: 'O(n²d) vs O(nd²)' }]} />
        <Hint>{mode === 'pe' ? 'Each position gets a unique fingerprint of waves' : 'Typical sentences are far shorter than d = 512'}</Hint>
      </Controls>
    </>
  );
}

/* attn-p6 · Table 2: BLEU vs training cost */
const T2: Array<{ n: string; b: number; f: number; me?: boolean; dy?: number }> = [
  { n: 'GNMT + RL', b: 24.6, f: 2.3e19 },
  { n: 'ConvS2S', b: 25.16, f: 9.6e18 },
  { n: 'MoE', b: 26.03, f: 2.0e19 },
  { n: 'GNMT + RL ens.', b: 26.3, f: 1.8e20, dy: 14 },
  { n: 'ConvS2S ens.', b: 26.36, f: 7.7e19 },
  { n: 'Transformer base', b: 27.3, f: 3.3e18, me: true },
  { n: 'Transformer big', b: 28.4, f: 2.3e19, me: true },
];

function BleuScene({ accent }: SceneProps) {
  const draw: Draw = (ctx, w, h, t) => {
    const X = 50, Y = 30, W = w * 0.68 - 60, H = h - 80;
    const px = (f: number) => X + ((Math.log10(f) - 18.3) / (20.5 - 18.3)) * W;
    const py = (b: number) => Y + H - ((b - 24) / 5) * H;
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(X, Y);
    ctx.lineTo(X, Y + H);
    ctx.lineTo(X + W, Y + H);
    ctx.stroke();
    [24, 26, 28].forEach((b) => text(ctx, String(b), X - 6, py(b) + 3, { size: 9.5, mono: true, c: C.dim, align: 'right' }));
    [1e19, 1e20].forEach((f) => text(ctx, f.toExponential(0), px(f), Y + H + 14, { size: 9.5, mono: true, c: C.dim, align: 'center' }));
    text(ctx, 'BLEU (WMT14 EN→DE)', X, Y - 10, { size: 9.5, weight: 600, c: C.dim });
    text(ctx, 'training FLOPs (log) →  cheaper is left', X + W, Y + H + 28, { size: 9.5, c: C.dim, align: 'right' });
    T2.forEach((m, i) => {
      const k = ease(seg(t, 10, 0.3 + i * 0.45, 0.8 + i * 0.45));
      if (k <= 0) return;
      const col = m.me ? accent : '#8e8e93';
      dot(ctx, px(m.f), py(m.b), (m.me ? 7 : 5) * k, col, m.me ? 12 * k : 0);
      ctx.globalAlpha = k;
      text(ctx, `${m.n} ${m.b}`, px(m.f) + 9, py(m.b) + 4 + (m.dy ?? 0), { size: 9.5, weight: m.me ? 700 : 500, c: m.me ? '#fff' : C.dim });
      ctx.globalAlpha = 1;
    });
    // Training clock
    const cx = w * 0.68 + (w * 0.32) / 2, cy = h / 2 - 6, r = Math.min(54, w * 0.1);
    const p = ease(seg(t, 10, 0.5, 6));
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
    ctx.stroke();
    ctx.lineCap = 'butt';
    text(ctx, `${(p * 3.5).toFixed(1)}`, cx, cy + 4, { size: 22, weight: 800, mono: true, align: 'center' });
    text(ctx, 'days', cx, cy + 20, { size: 10, c: C.dim, align: 'center' });
    text(ctx, '8 × NVIDIA P100', cx, cy + r + 24, { size: 10.5, weight: 600, align: 'center' });
  };
  return <Canvas draw={draw} label="BLEU score versus training cost: the Transformer is both better and cheaper" />;
}

export const ATTENTION_SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  'attn-p1': ParallelScene,
  'attn-p2': EncDecScene,
  'attn-p3': ScalingScene,
  'attn-p4': HeadsScene,
  'attn-p5': PositionalScene,
  'attn-p6': BleuScene,
};
