import { useRef, type ReactNode } from 'react';
import {
  C, Story, approach, arrow, clamp, dot, drawImageSmooth, ease, gauss, grid, hexRgb, lerp, pill, rgba, rng, sigmoid, text,
  type SceneProps, type Step, type StoryState,
} from '../stage';

/*
 * Intuition-first lessons: each concept is a short narrated storyboard.
 * Every number on screen is computed (dot products, k-NN votes, k-means, gradient descent on MSE, −log p).
 */

type DrawS = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number, s: StoryState) => void;

/* ───────── Vectors & dot product ───────── */

const VEC_STEPS: Step[] = [
  { caption: 'A vector is just an arrow. The list [3, 2] means: 3 steps right, 2 steps up.', dur: 4 },
  { caption: 'In ML, everything becomes arrows: words, photos, songs. Similar things end up pointing in similar directions.', dur: 4.5 },
  { caption: 'The dot product asks one question: how much does b point along a? Shine a light and look at b’s shadow on a.', dur: 4.5 },
  { caption: 'Same direction gives a big positive number. At a right angle it’s zero. Opposite directions give a negative number.', dur: 7 },
  { caption: 'Computing it is easy: multiply matching numbers, then add. Search engines and attention use exactly this to score similarity.', dur: 5 },
];

function VectorsScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k }) => {
    const u = Math.min(h / 6.6, w / 12.6);
    const ox = step >= 3 ? w * 0.32 : w * 0.4, oy = h * 0.68;
    grid(ctx, ox, oy, u, w, h);
    const P = (x: number, y: number): [number, number] => [ox + x * u, oy - y * u];
    const ka = step === 0 ? ease(k * 1.8) : 1;
    const a: [number, number] = [3 * ka, 2 * ka];
    if (step === 0) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.moveTo(...P(0, 0));
      ctx.lineTo(...P(a[0], 0));
      ctx.lineTo(...P(a[0], a[1]));
      ctx.stroke();
      ctx.restore();
      text(ctx, '3 right', ...P(a[0] / 2, -0.35), { size: 11, align: 'center', c: C.dim });
      text(ctx, '2 up', P(a[0] + 0.15, a[1] / 2)[0], P(0, a[1] / 2)[1], { size: 11, c: C.dim });
    }
    arrow(ctx, ...P(0, 0), ...P(a[0], a[1]), C.yellow, 3.5);
    text(ctx, 'a = [3, 2]', P(a[0], a[1])[0] + 6, P(a[0], a[1])[1] + (step >= 3 ? 16 : -6), { size: 12, weight: 700, c: C.yellow, mono: true });

    if (step >= 1) {
      let ang = 1.1;
      if (step === 1) ang = lerp(2.4, 1.1, ease(k));
      if (step === 3) ang = 0.588 + k * Math.PI * 2;
      if (step === 4) ang = 0.9 + 0.35 * Math.sin(t * 0.8);
      const sc = step === 1 ? ease(k * 2) : 1;
      const b: [number, number] = [2.7 * Math.cos(ang) * sc, 2.7 * Math.sin(ang) * sc];
      const d = a[0] * b[0] + a[1] * b[1];
      if (step >= 2) {
        const f = d / (a[0] * a[0] + a[1] * a[1]);
        const pr: [number, number] = [a[0] * f, a[1] * f];
        const al = step === 2 ? ease(k * 2) : 1;
        ctx.save();
        ctx.globalAlpha = al;
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.moveTo(...P(b[0], b[1]));
        ctx.lineTo(...P(pr[0], pr[1]));
        ctx.stroke();
        ctx.setLineDash([]);
        const col = d > 0.5 ? C.green : d < -0.5 ? C.pink : '#ffffff';
        ctx.strokeStyle = col;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.shadowColor = col;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(...P(0, 0));
        ctx.lineTo(...P(pr[0], pr[1]));
        ctx.stroke();
        ctx.restore();
        if (step === 2) text(ctx, 'shadow', ...P(pr[0] / 2 + 0.2, pr[1] / 2 - 0.5), { size: 11, weight: 600, c: C.green });
      }
      arrow(ctx, ...P(0, 0), ...P(b[0], b[1]), C.cyan, 3.5);
      text(ctx, `b = [${b[0].toFixed(1)}, ${b[1].toFixed(1)}]`, P(b[0], b[1])[0] + 8, P(b[0], b[1])[1] - 8, { size: 12, weight: 700, c: C.cyan, mono: true });
      if (step >= 3) {
        const col = d > 0.5 ? C.green : d < -0.5 ? C.pink : '#ffffff';
        const mood = d > 4 ? 'same direction' : d > 0.5 ? 'somewhat aligned' : d < -4 ? 'opposite' : d < -0.5 ? 'somewhat opposite' : 'at a right angle';
        const rx = w - 20;
        text(ctx, 'a · b', rx, 34, { size: 12, align: 'right', c: C.dim, mono: true });
        text(ctx, d.toFixed(1), rx, 66, { size: 30, weight: 800, align: 'right', c: col, mono: true });
        text(ctx, mood, rx, 88, { size: 12, weight: 600, align: 'right', c: col });
        if (step === 4)
          text(ctx, `3×${b[0].toFixed(1)} + 2×${b[1].toFixed(1)}`, rx, 110, { size: 11.5, align: 'right', c: C.text, mono: true });
      }
    }
    void accent;
  };
  return <Story steps={VEC_STEPS} accent={accent} draw={draw} label="Vectors as arrows and the dot product as a shadow" height={270} />;
}

/* ───────── Matrices transform space ───────── */

const MAT_STEPS: Step[] = [
  { caption: 'Picture space as a grid with two little arrows: î (green) points right, ĵ (red) points up.', dur: 3.5 },
  { caption: 'A matrix is just a note saying where î and ĵ should land. First column: the new î. Second column: the new ĵ.', dur: 4.5 },
  { caption: 'Move î and ĵ, and the whole grid follows. Lines stay straight, parallel, and evenly spaced.', dur: 4 },
  { caption: 'Every arrow comes along for the ride: v = [2, 1] becomes 2 × (new î) + 1 × (new ĵ).', dur: 5 },
  { caption: 'Every layer in a neural network starts with exactly this: a matrix reshaping space.', dur: 5 },
];
const M1 = [1.2, -0.4, 0.7, 1.1]; // [îx, îy, ĵx, ĵy]
const M2 = [0.7, 0.9, -1.0, 0.6];

function MatrixScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k }) => {
    const u = Math.min(h / 7, w / 13);
    const ox = w * 0.42, oy = h * 0.58;
    const s = step < 2 ? 0 : step === 2 ? ease(k) : 1;
    const m = step === 4 ? M1.map((v, i) => lerp(v, M2[i], ease(k))) : M1;
    const L = [lerp(1, m[0], s), lerp(0, m[1], s), lerp(0, m[2], s), lerp(1, m[3], s)];
    const T = (x: number, y: number): [number, number] => [ox + (x * L[0] + y * L[2]) * u, oy - (x * L[1] + y * L[3]) * u];
    // faint original grid
    grid(ctx, ox, oy, u, w, h);
    ctx.save();
    ctx.globalAlpha = 0.6;
    for (let g = -10; g <= 10; g++) {
      ctx.strokeStyle = g === 0 ? 'rgba(255,255,255,0.75)' : rgba(accent, 0.45);
      ctx.lineWidth = g === 0 ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(...T(g, -10));
      ctx.lineTo(...T(g, 10));
      ctx.moveTo(...T(-10, g));
      ctx.lineTo(...T(10, g));
      ctx.stroke();
    }
    ctx.restore();
    arrow(ctx, ...T(0, 0), ...T(1, 0), C.green, 3.5);
    arrow(ctx, ...T(0, 0), ...T(0, 1), C.pink, 3.5);
    text(ctx, 'î', T(1, 0)[0] + 6, T(1, 0)[1] + 16, { size: 15, weight: 800, c: C.green });
    text(ctx, 'ĵ', T(0, 1)[0] - 16, T(0, 1)[1] - 4, { size: 15, weight: 800, c: C.pink });
    if (step >= 3) {
      const kv = step === 3 ? ease(k * 1.5) : 1;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.globalAlpha = 0.8;
      arrow(ctx, ...T(0, 0), ...T(2 * kv, 0), C.green, 2);
      arrow(ctx, ...T(2 * kv, 0), ...T(2 * kv, kv), C.pink, 2);
      ctx.restore();
      arrow(ctx, ...T(0, 0), ...T(2 * kv, kv), C.yellow, 4);
      text(ctx, 'v', T(2, 1)[0] + 8, T(2, 1)[1] - 6, { size: 14, weight: 800, c: C.yellow });
    }
    if (step >= 1) {
      const al = step === 1 ? ease(k * 2) : 1;
      ctx.globalAlpha = al;
      const bx = w - 128, by = 22;
      ctx.fillStyle = 'rgba(8,8,12,0.75)';
      pill(ctx, bx - 10, by - 4, 124, 70, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx + 6, by + 4);
      ctx.lineTo(bx, by + 4);
      ctx.lineTo(bx, by + 58);
      ctx.lineTo(bx + 6, by + 58);
      ctx.moveTo(bx + 98, by + 4);
      ctx.lineTo(bx + 104, by + 4);
      ctx.lineTo(bx + 104, by + 58);
      ctx.lineTo(bx + 98, by + 58);
      ctx.stroke();
      text(ctx, m[0].toFixed(1), bx + 30, by + 26, { size: 14, weight: 700, mono: true, align: 'center', c: C.green });
      text(ctx, m[1].toFixed(1), bx + 30, by + 50, { size: 14, weight: 700, mono: true, align: 'center', c: C.green });
      text(ctx, m[2].toFixed(1), bx + 74, by + 26, { size: 14, weight: 700, mono: true, align: 'center', c: C.pink });
      text(ctx, m[3].toFixed(1), bx + 74, by + 50, { size: 14, weight: 700, mono: true, align: 'center', c: C.pink });
      ctx.globalAlpha = 1;
    }
  };
  return <Story steps={MAT_STEPS} accent={accent} draw={draw} label="A matrix moving the basis arrows and warping the whole grid" height={270} />;
}

/* ───────── k-Nearest Neighbours ───────── */

const KNN_PTS = (() => {
  const r = rng(31);
  return Array.from({ length: 44 }, (_, i) => {
    const c = i % 2;
    return { x: (c ? 0.55 : -0.6) + gauss(r) * 0.55, y: (c ? 0.3 : -0.25) + gauss(r) * 0.42, c };
  });
})();
const MYSTERY: Array<[number, number]> = [[0.05, 0.05], [-0.9, 0.5], [0.9, -0.4]];
const KNN_STEPS: Step[] = [
  { caption: 'Every dot is an example we already know the answer to: blue dots are cats, orange dots are dogs.', dur: 3.5 },
  { caption: 'A new, unlabeled point shows up. Is it a cat or a dog?', dur: 2.5 },
  { caption: 'Find its 5 nearest neighbours: the 5 known dots closest to it.', dur: 3.5 },
  { caption: 'Let those neighbours vote. The majority wins, and that’s our answer.', dur: 3.5 },
  { caption: 'Ask that question at every spot and you get a whole map of answers. No equations: it learns by remembering examples.', dur: 5 },
];
const knnVote = (x: number, y: number, kk = 5) => {
  const near = KNN_PTS.map((p) => ({ p, d: Math.hypot(p.x - x, p.y - y) })).sort((a, b) => a.d - b.d).slice(0, kk);
  const dogs = near.filter((n) => n.p.c === 1).length;
  return { near, dogs, cats: kk - dogs, win: dogs > kk / 2 ? 1 : 0 };
};

function KNNScene({ accent }: SceneProps) {
  const s = useRef({ loop: 0, field: null as HTMLCanvasElement | null });
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k, entered }) => {
    const S = s.current;
    if (entered && step === 0) S.loop++;
    const X: [number, number] = [-2, 2], Y: [number, number] = [-1.2, 1.2];
    // Inset so edge dots never clip on narrow screens
    const px = (x: number) => 12 + ((x - X[0]) / (X[1] - X[0])) * (w - 24);
    const py = (y: number) => 12 + ((Y[1] - y) / (Y[1] - Y[0])) * (h - 24);
    if (step === 4) {
      if (!S.field) {
        const c = document.createElement('canvas');
        c.width = 100;
        c.height = 60;
        const g = c.getContext('2d')!;
        const img = g.createImageData(100, 60);
        const A = hexRgb(C.cyan), B = hexRgb(C.orange);
        for (let j = 0; j < 60; j++)
          for (let i = 0; i < 100; i++) {
            const v = knnVote(X[0] + ((i + 0.5) / 100) * 4, Y[1] - ((j + 0.5) / 60) * 2.4);
            const col = v.win ? B : A;
            const q = (j * 100 + i) * 4;
            img.data[q] = col[0] * 0.35;
            img.data[q + 1] = col[1] * 0.35;
            img.data[q + 2] = col[2] * 0.35;
            img.data[q + 3] = 255;
          }
        g.putImageData(img, 0, 0);
        S.field = c;
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w * ease(k * 1.6), h);
      ctx.clip();
      drawImageSmooth(ctx, S.field, 12, 12, w - 24, h - 24);
      ctx.restore();
    }
    const [qx, qy] = MYSTERY[S.loop % MYSTERY.length];
    const v = knnVote(qx, qy);
    const nearSet = new Set(v.near.map((n) => n.p));
    KNN_PTS.forEach((p) => {
      const hl = step >= 2 && step <= 3 && nearSet.has(p);
      dot(ctx, px(p.x), py(p.y), hl ? 6 : 4.5, p.c ? C.orange : C.cyan, hl ? 10 : 0);
    });
    if (step >= 1 && step <= 3) {
      const R = v.near[4].d;
      if (step >= 2) {
        const kr = step === 2 ? ease(k * 1.4) : 1;
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.ellipse(px(qx), py(qy), (R / 4) * w * kr, (R / 2.4) * h * kr, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        v.near.forEach((n, i) => {
          if (i / 5 > kr) return;
          ctx.strokeStyle = rgba(n.p.c ? C.orange : C.cyan, 0.7);
          ctx.beginPath();
          ctx.moveTo(px(qx), py(qy));
          ctx.lineTo(px(n.p.x), py(n.p.y));
          ctx.stroke();
        });
      }
      const col = step === 3 ? (v.win ? C.orange : C.cyan) : '#ffffff';
      dot(ctx, px(qx), py(qy), 7 + (step === 1 ? 2 * Math.sin(t * 6) : 0), col, 14);
      if (step === 1) text(ctx, '?', px(qx), py(qy) - 14, { size: 16, weight: 800, align: 'center' });
      if (step === 3) {
        text(ctx, `${v.dogs} dog${v.dogs === 1 ? '' : 's'}  vs  ${v.cats} cat${v.cats === 1 ? '' : 's'}`, w - 16, 30, { size: 13, weight: 700, align: 'right', mono: true });
        text(ctx, `→ it’s a ${v.win ? 'dog' : 'cat'}`, w - 16, 52, { size: 15, weight: 800, align: 'right', c: v.win ? C.orange : C.cyan });
      }
    }
    dot(ctx, 18, h - 16, 4, C.cyan);
    text(ctx, 'cat', 27, h - 12, { size: 11, c: C.dim });
    dot(ctx, 62, h - 16, 4, C.orange);
    text(ctx, 'dog', 71, h - 12, { size: 11, c: C.dim });
    void accent;
  };
  return <Story steps={KNN_STEPS} accent={accent} draw={draw} label="k-nearest neighbours classifying a new point by majority vote" />;
}

/* ───────── k-Means clustering ───────── */

const KM_PTS = (() => {
  const r = rng(77);
  const centres = [[-1.1, 0.5], [1.0, 0.55], [0.0, -0.6]];
  return Array.from({ length: 75 }, (_, i) => {
    const c = centres[i % 3];
    return { x: c[0] + gauss(r) * 0.32, y: c[1] + gauss(r) * 0.28 };
  });
})();
const KM_COLS = [C.cyan, C.orange, C.purple];
const KM_STEPS: Step[] = [
  { caption: 'No answers this time, just dots. Can the computer find the groups all by itself?', dur: 3 },
  { caption: 'Drop 3 “centers” at random spots. They start out in bad places, and that’s fine.', dur: 3 },
  { caption: 'Every dot joins the team of the center nearest to it.', dur: 3 },
  { caption: 'Each center walks to the middle of its team.', dur: 3 },
  { caption: 'Repeat: re-join, re-center, again and again until nothing moves. The groups appear with zero labels.', dur: 7 },
];

function KMeansScene({ accent }: SceneProps) {
  const s = useRef({ cen: [] as number[][], from: [] as number[][], to: [] as number[][], asg: [] as number[], iter: 0, sub: 0, seed: 1 });
  const assign = (cen: number[][]) => KM_PTS.map((p) => {
    let b = 0, bd = Infinity;
    cen.forEach((c, i) => {
      const d = (p.x - c[0]) ** 2 + (p.y - c[1]) ** 2;
      if (d < bd) {
        bd = d;
        b = i;
      }
    });
    return b;
  });
  const means = (asg: number[], cen: number[][]) => cen.map((c, i) => {
    const m = KM_PTS.filter((_, j) => asg[j] === i);
    return m.length ? [m.reduce((a, p) => a + p.x, 0) / m.length, m.reduce((a, p) => a + p.y, 0) / m.length] : c;
  });
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k, lt, entered }) => {
    const S = s.current;
    const X: [number, number] = [-2, 2], Y: [number, number] = [-1.2, 1.2];
    const px = (x: number) => ((x - X[0]) / (X[1] - X[0])) * w;
    const py = (y: number) => ((Y[1] - y) / (Y[1] - Y[0])) * h;
    if (entered) {
      if (step <= 1 || !S.cen.length) {
        const r = rng(++S.seed);
        S.cen = [0, 1, 2].map(() => [-1.6 + r() * 1.2, -0.9 + r() * 1.8]);
        S.asg = [];
        S.iter = 0;
      }
      if (step === 2) S.asg = assign(S.cen);
      if (step === 3 || step === 4) {
        if (!S.asg.length) S.asg = assign(S.cen);
        S.from = S.cen.map((c) => c.slice());
        S.to = means(S.asg, S.cen);
        S.sub = 0;
        S.iter = 1;
      }
    }
    if (step === 4) {
      const n = Math.floor(lt / 0.9);
      if (n > S.sub) {
        S.sub = n;
        S.cen = S.to.map((c) => c.slice());
        S.asg = assign(S.cen);
        S.from = S.cen.map((c) => c.slice());
        S.to = means(S.asg, S.cen);
        S.iter++;
      }
    }
    let cen = S.cen;
    if (step === 3) cen = S.from.map((c, i) => [lerp(c[0], S.to[i][0], ease(k * 1.3)), lerp(c[1], S.to[i][1], ease(k * 1.3))]);
    if (step === 4) {
      const f = ease(((lt % 0.9) / 0.9) * 1.6);
      cen = S.from.map((c, i) => [lerp(c[0], S.to[i][0], f), lerp(c[1], S.to[i][1], f)]);
    }
    // Voronoi territory
    if (step >= 2 && cen.length) {
      const al = step === 2 ? ease(k * 2) : 1;
      const cell = 10;
      for (let y = 0; y < h; y += cell)
        for (let x = 0; x < w; x += cell) {
          const wx = X[0] + ((x + cell / 2) / w) * 4, wy = Y[1] - ((y + cell / 2) / h) * 2.4;
          let b = 0, bd = Infinity;
          cen.forEach((c, i) => {
            const d = (wx - c[0]) ** 2 + (wy - c[1]) ** 2;
            if (d < bd) {
              bd = d;
              b = i;
            }
          });
          ctx.fillStyle = rgba(KM_COLS[b], 0.09 * al);
          ctx.fillRect(x, y, cell, cell);
        }
    }
    KM_PTS.forEach((p, i) => {
      const a = S.asg[i];
      const col = step >= 2 && a !== undefined ? KM_COLS[a] : 'rgba(255,255,255,0.7)';
      dot(ctx, px(p.x), py(p.y), 4, col);
    });
    if (step >= 1)
      cen.forEach((c, i) => {
        const sc = step === 1 ? ease(k * 2) : 1;
        const x = px(c[0]), y = py(c[1]);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.shadowColor = KM_COLS[i];
        ctx.shadowBlur = 14;
        ctx.fillStyle = KM_COLS[i];
        ctx.fillRect(-7 * sc, -7 * sc, 14 * sc, 14 * sc);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(-7 * sc, -7 * sc, 14 * sc, 14 * sc);
        ctx.restore();
      });
    if (step >= 3) text(ctx, `iteration ${S.iter}`, w - 16, 28, { size: 12, weight: 700, mono: true, align: 'right' });
    void accent;
  };
  return <Story steps={KM_STEPS} accent={accent} draw={draw} label="k-means clustering: centers move to the middle of their groups until they settle" />;
}

/* ───────── Linear regression ───────── */

const HOUSES = (() => {
  const r = rng(5);
  return Array.from({ length: 16 }, () => {
    const x = 0.5 + r() * 3;
    return { x, y: 0.8 + 1.2 * x + gauss(r) * 0.28 };
  });
})();
const LR_STEPS: Step[] = [
  { caption: 'Here’s some data: house size along the bottom, price up the side. Bigger houses tend to cost more.', dur: 3.5 },
  { caption: 'Let’s guess a straight line: price = w × size + b. Our first guess is pretty bad.', dur: 3.5 },
  { caption: 'Measure each miss: the vertical gap between a house’s real price and our line.', dur: 3.5 },
  { caption: 'Now nudge w and b, a tiny bit at a time, so the misses shrink. That nudging is gradient descent.', dur: 5 },
  { caption: 'That’s the line of best fit. Slide along it to predict the price of any house, even one we’ve never seen.', dur: 5 },
];

function LinRegScene({ accent }: SceneProps) {
  const s = useRef({ w: 0.15, b: 3.6 });
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k, entered }) => {
    const S = s.current;
    if (entered && step <= 1) Object.assign(S, { w: 0.15, b: 3.6 });
    if (step >= 3) {
      for (let it = 0; it < 4; it++) {
        let gw = 0, gb = 0;
        for (const p of HOUSES) {
          const e = S.w * p.x + S.b - p.y;
          gw += e * p.x;
          gb += e;
        }
        S.w -= (0.03 * 2 * gw) / HOUSES.length;
        S.b -= (0.03 * 2 * gb) / HOUSES.length;
      }
    }
    const X0 = 50, Y0 = 20, W = w - 70, H = h - 56;
    const px = (x: number) => X0 + (x / 4) * W;
    const py = (y: number) => Y0 + H - (y / 6) * H;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(X0, Y0);
    ctx.lineTo(X0, Y0 + H);
    ctx.lineTo(X0 + W, Y0 + H);
    ctx.stroke();
    text(ctx, 'size (1000 sq ft)', X0 + W, Y0 + H + 18, { size: 10.5, c: C.dim, align: 'right' });
    text(ctx, 'price ($100k)', X0 + 6, Y0 + 10, { size: 10.5, c: C.dim });
    [1, 2, 3].forEach((v) => text(ctx, String(v), px(v), Y0 + H + 14, { size: 9.5, mono: true, c: C.dim, align: 'center' }));
    [2, 4].forEach((v) => text(ctx, String(v), X0 - 8, py(v) + 3, { size: 9.5, mono: true, c: C.dim, align: 'right' }));
    HOUSES.forEach((p, i) => {
      const kk = step === 0 ? ease(k * 2.2 - i * 0.06) : 1;
      if (kk <= 0) return;
      if (step >= 2) {
        const ky = step === 2 ? ease(k * 1.6) : 1;
        const ly = S.w * p.x + S.b;
        ctx.strokeStyle = rgba(C.pink, 0.85);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px(p.x), py(p.y));
        ctx.lineTo(px(p.x), py(lerp(p.y, ly, ky)));
        ctx.stroke();
      }
      dot(ctx, px(p.x), py(p.y), 5 * kk, C.yellow, 6);
    });
    if (step >= 1) {
      const kl = step === 1 ? ease(k * 1.6) : 1;
      ctx.save();
      ctx.beginPath();
      ctx.rect(X0, Y0, W * kl, H);
      ctx.clip();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(px(0), py(S.b));
      ctx.lineTo(px(4), py(S.w * 4 + S.b));
      ctx.stroke();
      ctx.restore();
      const mse = HOUSES.reduce((a, p) => a + (S.w * p.x + S.b - p.y) ** 2, 0) / HOUSES.length;
      text(ctx, `price = ${S.w.toFixed(2)} × size + ${S.b.toFixed(2)}`, w - 16, 30, { size: 12.5, weight: 700, mono: true, align: 'right', c: accent });
      if (step >= 2) text(ctx, `average miss² = ${mse.toFixed(3)}`, w - 16, 50, { size: 11.5, mono: true, align: 'right', c: C.pink });
    }
    if (step === 4) {
      const qx = 2 + 1.5 * Math.sin(t * 0.9);
      const qy = S.w * qx + S.b;
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.moveTo(px(qx), py(0));
      ctx.lineTo(px(qx), py(qy));
      ctx.lineTo(px(0), py(qy));
      ctx.stroke();
      ctx.setLineDash([]);
      dot(ctx, px(qx), py(qy), 6, '#fff', 12);
      text(ctx, `${(qx * 1000).toFixed(0)} sq ft → $${(qy * 100).toFixed(0)}k`, px(qx) + 10, py(qy) - 10, { size: 12, weight: 700, mono: true });
    }
  };
  return <Story steps={LR_STEPS} accent={accent} draw={draw} label="Fitting a straight line to house prices by shrinking the misses" />;
}

/* ───────── Loss function as squares ───────── */

const LOSS_PTS = (() => {
  const r = rng(8);
  return [0.6, 1.1, 1.6, 2.1, 2.6, 3.1].map((x) => ({ x, y: 0.4 + 0.85 * x + gauss(r) * 0.3 }));
})();
const LOSS_B = 0.4;
const BEST_M = LOSS_PTS.reduce((a, p) => a + p.x * (p.y - LOSS_B), 0) / LOSS_PTS.reduce((a, p) => a + p.x * p.x, 0);
const lossAt = (m: number) => LOSS_PTS.reduce((a, p) => a + (m * p.x + LOSS_B - p.y) ** 2, 0) / LOSS_PTS.length;
const LOSS_STEPS: Step[] = [
  { caption: 'How wrong is a line? We want ONE number that answers that. That number is called the loss.', dur: 3.5 },
  { caption: 'Take each miss and build a square on it. A miss twice as long makes a square four times the area.', dur: 4 },
  { caption: 'Add up all the square areas and take the average. That’s the loss, called Mean Squared Error.', dur: 4 },
  { caption: 'Tilt the line. Worse fit, more area. Better fit, less area. Each tilt becomes one point on the loss curve.', dur: 6 },
  { caption: 'Training just means finding the bottom of that bowl: the tilt with the smallest total area.', dur: 5 },
];

function LossScene({ accent }: SceneProps) {
  const s = useRef({ m: BEST_M + 0.4 });
  const draw: DrawS = (ctx, w, h, _t, dt, { step, lt }) => {
    const S = s.current;
    if (step <= 2) S.m = BEST_M + 0.4;
    if (step === 3) S.m = BEST_M + 0.4 * Math.cos(lt * 1.6);
    if (step === 4) S.m = approach(S.m, BEST_M, 2.5, dt);
    const pw = w * 0.58;
    const u = Math.min((pw - 50) / 3.8, (h - 40) / 4.2);
    const ox = 34, oy = h - 22;
    const px = (x: number) => ox + x * u;
    const py = (y: number) => oy - y * u;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(ox, 10);
    ctx.lineTo(ox, oy);
    ctx.lineTo(pw, oy);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, 0, pw - ox, oy);
    ctx.clip();
    LOSS_PTS.forEach((p, i) => {
      const ly = S.m * p.x + LOSS_B;
      const r = ly - p.y;
      if (step >= 1) {
        const ks = step === 1 ? ease(clamp((lt - i * 0.35) / 0.8, 0, 1)) : 1;
        const side = Math.abs(r) * u * ks;
        const top = Math.min(py(p.y), py(ly));
        ctx.fillStyle = rgba(accent, 0.22);
        ctx.strokeStyle = rgba(accent, 0.8);
        ctx.lineWidth = 1.2;
        ctx.fillRect(px(p.x), r > 0 ? top : top + (Math.abs(r) * u - side), side, side);
        ctx.strokeRect(px(p.x), r > 0 ? top : top + (Math.abs(r) * u - side), side, side);
      }
      ctx.strokeStyle = C.pink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px(p.x), py(p.y));
      ctx.lineTo(px(p.x), py(ly));
      ctx.stroke();
    });
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px(0), py(LOSS_B));
    ctx.lineTo(px(4), py(S.m * 4 + LOSS_B));
    ctx.stroke();
    ctx.restore();
    LOSS_PTS.forEach((p) => dot(ctx, px(p.x), py(p.y), 4.5, C.yellow, 5));
    // Loss readout and bowl
    const L = lossAt(S.m);
    const rx = pw + 30, rw = w - rx - 16;
    if (step >= 2) {
      text(ctx, 'loss (MSE)', rx, 28, { size: 11, c: C.dim });
      text(ctx, L.toFixed(3), rx, 56, { size: 26, weight: 800, mono: true, c: accent });
    }
    if (step >= 3) {
      const cy0 = 80, ch = h - cy0 - 30;
      const mr: [number, number] = [BEST_M - 0.5, BEST_M + 0.5];
      const maxL = lossAt(mr[1]);
      const bx = (m: number) => rx + ((m - mr[0]) / (mr[1] - mr[0])) * rw;
      const by = (l: number) => cy0 + ch - (l / maxL) * ch;
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const m = mr[0] + (i / 60) * (mr[1] - mr[0]);
        if (i === 0) ctx.moveTo(bx(m), by(lossAt(m)));
        else ctx.lineTo(bx(m), by(lossAt(m)));
      }
      ctx.stroke();
      dot(ctx, bx(S.m), by(L), 6, accent, 12);
      text(ctx, 'tilt of the line →', rx + rw, cy0 + ch + 18, { size: 10, c: C.dim, align: 'right' });
      if (step === 4) text(ctx, 'bottom of the bowl', bx(BEST_M), by(0) + 16, { size: 10.5, weight: 700, c: C.green, align: 'center' });
    }
  };
  return <Story steps={LOSS_STEPS} accent={accent} draw={draw} label="Mean squared error drawn as literal squares on each miss, and the bowl-shaped loss curve" height={260} />;
}

/* ───────── Train / test split ───────── */

const TT_TEST = (() => {
  const r = rng(13);
  const ids = Array.from({ length: 100 }, (_, i) => i).sort(() => r() - 0.5);
  return new Set(ids.slice(0, 20));
})();
const TT_WRONG = new Set([...TT_TEST].slice(0, 6)); // 14 / 20 right = 70%
const TT_STEPS: Step[] = [
  { caption: 'We have 100 examples with known answers. Think of them as practice questions that come with an answer key.', dur: 3.5 },
  { caption: 'Before studying, lock 20 of them away. That’s the test set. The model never gets to peek.', dur: 3.5 },
  { caption: 'The model studies the other 80, over and over. Its practice score climbs toward 100%.', dur: 4 },
  { caption: 'Exam day: unlock the 20 hidden questions. The score on these is the honest one.', dur: 4 },
  { caption: 'Practice 99%, exam 70%? That gap means it memorized the answers instead of learning the pattern.', dur: 5 },
];

function TrainTestScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k, lt }) => {
    const cell = Math.min((w * 0.46) / 10, (h - 40) / 10);
    const gx = 18, gy = 24;
    const boxX = w * 0.56, boxY = 24, bc = cell * 0.95;
    const testList = [...TT_TEST];
    ctx.strokeStyle = rgba(C.yellow, step >= 1 ? 0.7 : 0.15);
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(boxX - 8, boxY - 8, bc * 5 + 16, bc * 4 + 16);
    ctx.setLineDash([]);
    text(ctx, step >= 3 ? 'TEST SET · unlocked' : 'TEST SET · locked 🔒', boxX - 8, boxY - 13, { size: 10, weight: 700, c: C.yellow });
    for (let i = 0; i < 100; i++) {
      const isTest = TT_TEST.has(i);
      let x = gx + (i % 10) * cell, y = gy + Math.floor(i / 10) * cell;
      if (isTest && step >= 1) {
        const ti = testList.indexOf(i);
        const tx = boxX + (ti % 5) * bc, ty = boxY + Math.floor(ti / 5) * bc;
        const f = step === 1 ? ease(clamp(k * 1.5 - ti * 0.02, 0, 1)) : 1;
        x = lerp(x, tx, f);
        y = lerp(y, ty, f);
      }
      let col = i % 3 === 0 ? C.orange : C.cyan;
      let a = 0.8;
      if (!isTest && step === 2) a = 0.45 + 0.45 * Math.abs(Math.sin(lt * 3 + i));
      if (isTest && step >= 3) {
        const ti = testList.indexOf(i);
        const revealed = step === 4 || ti / 20 < k * 1.3;
        if (revealed) col = TT_WRONG.has(i) ? C.pink : C.green;
        else a = 0.35;
      } else if (isTest && step >= 1) a = 0.35;
      ctx.fillStyle = rgba(col, a);
      pill(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 3);
      ctx.fill();
    }
    // Scores
    const sx = boxX - 8, sy = boxY + bc * 4 + 34, sw = w - sx - 18;
    const prac = step >= 2 ? (step === 2 ? lerp(0.5, 0.99, ease(k)) : 0.99) : 0;
    const exam = step >= 3 ? (step === 3 ? 0.7 * ease(k * 1.3) : 0.7) : 0;
    [['practice score (80 seen)', prac, accent], ['exam score (20 unseen)', exam, exam < 0.8 && step === 4 ? C.pink : C.green]].forEach(([lab, v, col], i) => {
      const y = sy + i * 34;
      text(ctx, lab as string, sx, y, { size: 10.5, c: C.dim });
      text(ctx, `${Math.round((v as number) * 100)}%`, sx + sw, y, { size: 11, weight: 700, mono: true, align: 'right', c: col as string });
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      pill(ctx, sx, y + 6, sw, 7, 4);
      ctx.fill();
      ctx.fillStyle = col as string;
      pill(ctx, sx, y + 6, Math.max(2, sw * (v as number)), 7, 4);
      ctx.fill();
    });
    if (step === 4) text(ctx, 'gap = memorizing', sx + sw, sy + 76, { size: 12, weight: 800, align: 'right', c: C.pink });
  };
  return <Story steps={TT_STEPS} accent={accent} draw={draw} label="Splitting 100 examples into 80 for training and 20 locked away for testing" />;
}

/* ───────── Mini-batches & epochs ───────── */

const MB_STEPS: Step[] = [
  { caption: 'Our dataset has 64 examples. Real ones have millions, far too many to look at for every single step.', dur: 3.5 },
  { caption: 'So we grab a small handful: a mini-batch of 8 examples.', dur: 3 },
  { caption: 'Measure the error on just those 8, then take one small step downhill.', dur: 3 },
  { caption: 'Next batch, next step. Each step is a bit noisy, but there are lots of them and they’re quick.', dur: 5 },
  { caption: 'Once all 64 examples have been used, that’s one epoch. Training usually runs for many epochs.', dur: 6 },
];

function BatchScene({ accent }: SceneProps) {
  const s = useRef({ batches: 0, losses: [] as number[], acc: 0 });
  const draw: DrawS = (ctx, w, h, _t, dt, { step, k, entered }) => {
    const S = s.current;
    if (entered && step <= 1) Object.assign(S, { batches: 0, losses: [], acc: 0 });
    if (entered && step === 2 && S.losses.length === 0) {
      S.batches = 1;
      S.losses.push(1.0);
    }
    if (step >= 3) {
      S.acc += dt;
      while (S.acc > 0.3) {
        S.acc -= 0.3;
        S.batches++;
        const n = S.losses.length;
        S.losses.push(Math.max(0.05, 0.12 + 0.88 * Math.exp(-n / 14) + (Math.random() - 0.5) * 0.16 * Math.exp(-n / 40)));
        if (S.losses.length > 80) S.losses.shift();
      }
    }
    const cell = Math.min((w * 0.4) / 8, (h - 50) / 8);
    const gx = 18, gy = 30;
    const cur = (S.batches - (step >= 2 ? 1 : 0) + 8) % 8;
    const mx = gx + 8 * cell + 30;
    for (let i = 0; i < 64; i++) {
      const r = Math.floor(i / 8), c = i % 8;
      const inBatch = step >= 1 && r === (step === 1 ? 0 : cur);
      let x = gx + c * cell, y = gy + r * cell;
      if (inBatch && step >= 2) {
        const f = step === 2 ? ease(k * 1.5) : ease(clamp((S.acc / 0.3) * 1.4, 0, 1));
        x = lerp(x, mx + 4, f * 0.85);
        y = lerp(y, h / 2 - cell / 2, f * 0.85);
      }
      const lift = inBatch && step === 1 ? -4 * ease(k * 2) : 0;
      ctx.fillStyle = inBatch ? rgba(accent, 0.9) : 'rgba(255,255,255,0.14)';
      pill(ctx, x + 1.5, y + 1.5 + lift, cell - 3, cell - 3, 3);
      ctx.fill();
    }
    text(ctx, 'DATASET · 64 examples', gx, 20, { size: 9.5, weight: 600, c: C.dim });
    // model box
    ctx.fillStyle = rgba(accent, 0.12);
    pill(ctx, mx, h / 2 - 26, 58, 52, 12);
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.6);
    ctx.stroke();
    text(ctx, 'model', mx + 29, h / 2 + 4, { size: 11, weight: 700, align: 'center' });
    // loss curve
    const lx = mx + 84, lw = w - lx - 16, ly = 34, lh = h - 84;
    text(ctx, 'LOSS AFTER EACH STEP', lx, 22, { size: 9.5, weight: 600, c: C.dim });
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.strokeRect(lx, ly, lw, lh);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    S.losses.forEach((L, i) => {
      const x = lx + (i / 80) * lw, y = ly + lh - (L / 1.1) * lh;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    S.losses.forEach((L, i) => dot(ctx, lx + (i / 80) * lw, ly + lh - (L / 1.1) * lh, 2, accent));
    text(ctx, `step ${S.batches}`, lx + lw, h - 40, { size: 11, mono: true, weight: 700, align: 'right', c: C.dim });
    const ep = Math.floor(S.batches / 8);
    const inEp = S.batches % 8;
    text(ctx, `epoch ${ep + (step >= 1 ? 1 : 0)}  ·  batch ${step >= 1 ? inEp || (S.batches ? 8 : 1) : 0}/8`, lx + lw, h - 22, {
      size: 11,
      mono: true,
      weight: 700,
      align: 'right',
      c: step === 4 ? C.yellow : C.text,
    });
  };
  return <Story steps={MB_STEPS} accent={accent} draw={draw} label="Training in mini-batches of 8, with each pass through all data counted as an epoch" />;
}

/* ───────── A single neuron ───────── */

const NEU_W = [2.6, 1.4];
const NEU_B = -2.0;
const NEU_STEPS: Step[] = [
  { caption: 'A neuron takes a few numbers in. Say x₁ is how sweet a fruit is, and x₂ is how crunchy it is.', dur: 3.5 },
  { caption: 'Each input is multiplied by a weight: how much that clue matters. Here sweetness matters most.', dur: 4 },
  { caption: 'Add the results together, plus one extra number called the bias. That’s the neuron’s raw score.', dur: 4 },
  { caption: 'Squash the score through an S-curve into a 0-to-1 confidence: “how sure am I this is an apple?”', dur: 4 },
  { caption: 'Seen from above, a neuron just draws a line: apple on one side, not-apple on the other. Training moves that line.', dur: 5.5 },
];

function NeuronScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step }) => {
    const x1 = 0.5 + 0.42 * Math.sin(t * 0.7), x2 = 0.5 + 0.42 * Math.cos(t * 0.53);
    const z = NEU_W[0] * x1 + NEU_W[1] * x2 + NEU_B;
    const p = sigmoid(z * 2.2);
    const dw = w * 0.6;
    const inX = 60, sumX = dw * 0.48, outX = dw * 0.82;
    const iy = [h * 0.32, h * 0.68];
    const cy = h / 2;
    const xs = [x1, x2];
    ['sweet x₁', 'crunchy x₂'].forEach((lab, i) => {
      if (step >= 1) {
        ctx.strokeStyle = rgba(accent, 0.3 + 0.2 * NEU_W[i]);
        ctx.lineWidth = 1 + NEU_W[i] * 1.6;
        ctx.beginPath();
        ctx.moveTo(inX, iy[i]);
        ctx.lineTo(sumX, cy);
        ctx.stroke();
        const mx = (inX + sumX) / 2, my = (iy[i] + cy) / 2;
        text(ctx, `× ${NEU_W[i]}`, mx - 6, my + (i ? 20 : -10), { size: 12, weight: 700, mono: true, align: 'center', c: accent });
        const u = (t * 0.8 + i * 0.5) % 1;
        ctx.globalCompositeOperation = 'lighter';
        dot(ctx, lerp(inX, sumX, u), lerp(iy[i], cy, u), 3, accent, 8);
        ctx.globalCompositeOperation = 'source-over';
      }
      dot(ctx, inX, iy[i], 18, '#14141c');
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      text(ctx, xs[i].toFixed(2), inX, iy[i] + 4, { size: 11, weight: 700, mono: true, align: 'center' });
      text(ctx, lab, inX, iy[i] + 34, { size: 10.5, align: 'center', c: C.dim });
    });
    if (step >= 2) {
      dot(ctx, sumX, cy, 24, '#14141c', 10);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ctx, 'Σ', sumX, cy - 4, { size: 15, weight: 800, align: 'center' });
      text(ctx, z.toFixed(2), sumX, cy + 13, { size: 10.5, mono: true, align: 'center', c: C.text });
      text(ctx, `+ bias ${NEU_B}`, sumX, cy + 44, { size: 10.5, mono: true, align: 'center', c: C.dim });
    }
    if (step >= 3) {
      ctx.strokeStyle = rgba(accent, 0.6);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sumX + 24, cy);
      ctx.lineTo(outX - 40, cy);
      ctx.stroke();
      const gx = outX - 40, gw = 80, gh = 54, gy = cy - gh / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      pill(ctx, gx, gy, gw, gh, 10);
      ctx.fill();
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const zz = -3 + (i / 40) * 6;
        const x = gx + 6 + (i / 40) * (gw - 12), y = gy + gh - 6 - sigmoid(zz * 2.2) * (gh - 12);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const zc = clamp(z, -3, 3);
      dot(ctx, gx + 6 + ((zc + 3) / 6) * (gw - 12), gy + gh - 6 - p * (gh - 12), 4, '#fff', 8);
      text(ctx, `apple: ${Math.round(p * 100)}%`, outX, gy + gh + 20, { size: 13, weight: 800, align: 'center', c: p > 0.5 ? C.green : C.pink });
    }
    // Decision plane
    const al = step === 4 ? 1 : 0.22;
    const px0 = dw + 16, ps = Math.min(w - px0 - 16, h - 44), py0 = (h - ps) / 2 + 6;
    ctx.save();
    ctx.globalAlpha = al;
    const cells = 24;
    for (let i = 0; i < cells; i++)
      for (let j = 0; j < cells; j++) {
        const a = (i + 0.5) / cells, b = 1 - (j + 0.5) / cells;
        const q = sigmoid((NEU_W[0] * a + NEU_W[1] * b + NEU_B) * 2.2);
        ctx.fillStyle = rgba(q > 0.5 ? C.green : C.pink, 0.08 + 0.3 * Math.abs(q - 0.5));
        ctx.fillRect(px0 + (i * ps) / cells, py0 + (j * ps) / cells, ps / cells + 0.5, ps / cells + 0.5);
      }
    // boundary: w1 a + w2 b + bias = 0
    const b0 = -NEU_B / NEU_W[1], b1 = -(NEU_W[0] + NEU_B) / NEU_W[1];
    ctx.save();
    ctx.beginPath();
    ctx.rect(px0, py0, ps, ps);
    ctx.clip();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px0, py0 + (1 - b0) * ps);
    ctx.lineTo(px0 + ps, py0 + (1 - b1) * ps);
    ctx.stroke();
    ctx.restore();
    dot(ctx, px0 + x1 * ps, py0 + (1 - x2) * ps, 6, p > 0.5 ? C.green : C.pink, 10);
    text(ctx, 'sweet →', px0 + ps, py0 + ps + 14, { size: 9.5, c: C.dim, align: 'right' });
    text(ctx, 'crunchy ↑', px0, py0 - 6, { size: 9.5, c: C.dim });
    text(ctx, 'apple', px0 + ps - 8, py0 + 16, { size: 10.5, weight: 700, c: C.green, align: 'right' });
    ctx.restore();
  };
  return <Story steps={NEU_STEPS} accent={accent} draw={draw} label="A single neuron weighing two inputs, summing them, and squashing to a confidence" />;
}

/* ───────── Layers bend space ───────── */

const WARP_F = (x: number) => 0.85 * Math.sin(1.6 * x);
const WARP_PTS = (() => {
  const r = rng(19);
  return Array.from({ length: 70 }, (_, i) => {
    const c = i % 2;
    const x = -2.8 + r() * 5.6;
    const off = 0.18 + r() * 0.75;
    return { x, y: WARP_F(x) + (c ? off : -off), c };
  });
})();
const WARP_STEPS: Step[] = [
  { caption: 'Two groups, tangled along a wavy border. Try any straight line: some dots always end up on the wrong side.', dur: 4 },
  { caption: 'A neural-network layer can bend and stretch space itself, like a rubber sheet.', dur: 4 },
  { caption: 'Watch the grid. The dots ride along with it, and the wavy border flattens out.', dur: 3 },
  { caption: 'Now one plain straight line separates them perfectly. Zero mistakes.', dur: 3.5 },
  { caption: 'Each layer bends space a bit more, until a hard problem becomes an easy one. That’s what depth buys you.', dur: 6 },
];

function WarpScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k, lt }) => {
    let s = 0;
    if (step === 1) s = ease(k);
    if (step === 2 || step === 3) s = 1;
    if (step === 4) s = 0.5 + 0.5 * Math.cos(lt * 1.2);
    const X: [number, number] = [-3, 3], Y: [number, number] = [-2, 2];
    const px = (x: number) => ((x - X[0]) / (X[1] - X[0])) * w;
    const py = (y: number) => ((Y[1] - y) / (Y[1] - Y[0])) * h;
    const T = (x: number, y: number): [number, number] => [px(x), py(y - s * WARP_F(x))];
    ctx.lineWidth = 1;
    for (let g = -4; g <= 4; g += 0.5) {
      ctx.strokeStyle = g === 0 ? 'rgba(255,255,255,0.3)' : rgba(accent, 0.22);
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const x = X[0] + (i / 80) * 6;
        const [a, b] = T(x, g);
        if (i === 0) ctx.moveTo(a, b);
        else ctx.lineTo(a, b);
      }
      ctx.stroke();
    }
    for (let g = -3; g <= 3; g += 0.5) {
      ctx.strokeStyle = rgba(accent, 0.22);
      ctx.beginPath();
      ctx.moveTo(px(g), 0);
      ctx.lineTo(px(g), h);
      ctx.stroke();
    }
    // True border
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = X[0] + (i / 80) * 6;
      const [a, b] = T(x, WARP_F(x));
      if (i === 0) ctx.moveTo(a, b);
      else ctx.lineTo(a, b);
    }
    ctx.stroke();
    ctx.restore();
    let wrong = 0;
    WARP_PTS.forEach((p) => {
      const [a, b] = T(p.x, p.y);
      const yy = p.y - s * WARP_F(p.x);
      const bad = (step === 0 && (yy > 0 ? 1 : 0) !== p.c) || false;
      if (bad) wrong++;
      dot(ctx, a, b, 4.5, p.c ? C.orange : C.cyan, bad ? 0 : 3);
      if (bad) {
        ctx.strokeStyle = C.pink;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(a, b, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    if (step === 0 || step === 3) {
      const kl = step === 3 ? ease(k * 1.5) : 1;
      ctx.save();
      ctx.strokeStyle = step === 3 ? C.green : C.pink;
      ctx.lineWidth = 3;
      ctx.shadowColor = ctx.strokeStyle as string;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(px(X[0]), py(0));
      ctx.lineTo(px(X[0] + 6 * kl), py(0));
      ctx.stroke();
      ctx.restore();
      text(ctx, step === 0 ? `straight line: ${wrong} mistakes` : 'straight line: 0 mistakes', w - 16, 28, { size: 13, weight: 800, align: 'right', c: step === 0 ? C.pink : C.green });
    }
    text(ctx, 'illustrative warp', 14, h - 12, { size: 9.5, c: C.dim });
  };
  return <Story steps={WARP_STEPS} accent={accent} draw={draw} label="A layer bending space so that tangled classes become separable by a straight line" height={260} />;
}

/* ───────── Cross-entropy ───────── */

const CE_STEPS: Step[] = [
  { caption: 'A classifier looks at a photo and says: cat 70%, dog 20%, fox 10%. The right answer is cat.', dur: 3.5 },
  { caption: 'The loss asks: how surprised should you be by the right answer? Surprise = −log(the chance you gave it).', dur: 4.5 },
  { caption: 'Confident and right (cat 95%): hardly any surprise. Tiny loss, about 0.05.', dur: 3.5 },
  { caption: 'Confident and WRONG (cat 2%): huge surprise. Huge loss, about 3.9.', dur: 3.5 },
  { caption: 'The curve shoots up near zero, so being confidently wrong costs far more than being unsure. That keeps models honest.', dur: 6 },
];

function CrossEntropyScene({ accent }: SceneProps) {
  const s = useRef({ p: [0.7, 0.2, 0.1] });
  const draw: DrawS = (ctx, w, h, _t, dt, { step, lt }) => {
    const S = s.current;
    let target = [0.7, 0.2, 0.1];
    if (step === 2) target = [0.95, 0.035, 0.015];
    if (step === 3) target = [0.02, 0.9, 0.08];
    if (step === 4) {
      const pc = 0.5 + 0.48 * Math.sin(lt * 0.9);
      target = [pc, (1 - pc) * 0.67, (1 - pc) * 0.33];
    }
    S.p = S.p.map((v, i) => approach(v, target[i], 6, dt));
    const loss = -Math.log(S.p[0]);
    const names = ['cat ✓', 'dog', 'fox'];
    const bw = w * 0.42;
    S.p.forEach((v, i) => {
      const y = 44 + i * 46;
      text(ctx, names[i], 18, y + 13, { size: 13, weight: i === 0 ? 800 : 500, c: i === 0 ? C.green : C.text });
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      pill(ctx, 80, y, bw - 80, 18, 9);
      ctx.fill();
      ctx.fillStyle = i === 0 ? C.green : '#8e8e93';
      pill(ctx, 80, y, Math.max(4, (bw - 80) * v), 18, 9);
      ctx.fill();
      text(ctx, `${(v * 100).toFixed(v < 0.1 ? 1 : 0)}%`, 80 + Math.max(4, (bw - 80) * v) + 8, y + 13, { size: 11.5, weight: 700, mono: true });
    });
    if (step >= 1) {
      text(ctx, '−log(p_cat) =', 18, h - 24, { size: 13, mono: true, c: C.dim });
      text(ctx, loss.toFixed(2), 128, h - 22, { size: 24, weight: 800, mono: true, c: loss > 1.5 ? C.pink : loss < 0.2 ? C.green : accent });
      // curve
      const X = bw + 60, Y = 24, W = w - X - 20, H = h - 64;
      const px = (p: number) => X + p * W;
      const py = (l: number) => Y + H - (Math.min(l, 4.6) / 4.6) * H;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(X, Y);
      ctx.lineTo(X, Y + H);
      ctx.lineTo(X + W, Y + H);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let i = 1; i <= 100; i++) {
        const p = i / 100;
        if (i === 1) ctx.moveTo(px(p), py(-Math.log(p)));
        else ctx.lineTo(px(p), py(-Math.log(p)));
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      dot(ctx, px(S.p[0]), py(loss), 7, '#fff', 14);
      text(ctx, 'chance given to the right answer →', X + W, Y + H + 18, { size: 10, c: C.dim, align: 'right' });
      text(ctx, 'surprise (loss)', X + 6, Y + 8, { size: 10, c: C.dim });
      text(ctx, '0', X, Y + H + 14, { size: 9.5, mono: true, c: C.dim, align: 'center' });
      text(ctx, '100%', X + W, Y + H + 32, { size: 9.5, mono: true, c: C.dim, align: 'right' });
    }
  };
  return <Story steps={CE_STEPS} accent={accent} draw={draw} label="Cross-entropy loss as surprise: minus the log of the probability given to the correct answer" />;
}

export const BASICS_SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  'vectors-dot': VectorsScene,
  'matrix-transform': MatrixScene,
  knn: KNNScene,
  kmeans: KMeansScene,
  'linear-regression': LinRegScene,
  'loss-function': LossScene,
  'train-test-split': TrainTestScene,
  'minibatch-epoch': BatchScene,
  neuron: NeuronScene,
  'layers-warp': WarpScene,
  'cross-entropy': CrossEntropyScene,
};
