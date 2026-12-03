import { useRef, type ReactNode } from 'react';
import { C, Story, approach, arrow, dot, ease, gauss, lerp, pill, rgba, rng, text, type SceneProps, type Step, type StoryState } from '../stage';

/*
 * Third batch: classic ML (Bayes, SVM, ensembles, RL), sequence and generative models, and modern LLM mechanics.
 * Numbers are computed live (Bayes counts, max-margin search, forest votes, Q-learning, RNN states, diffusion noise, LoRA sizes).
 */

type DrawS = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number, s: StoryState) => void;

/* ───────── Bayes' theorem ───────── */

const BAYES = (() => {
  const r = rng(61);
  const P = Array.from({ length: 1000 }, (_, i) => ({ sick: i % 100 === 37, roll: r(), pos: false }));
  // Exact counts so the captions hold: 9 of 10 sick test positive, 89 of 990 healthy (9%) are false alarms.
  P.filter((p) => p.sick).forEach((p, i) => (p.pos = i < 9));
  const healthy = P.filter((p) => !p.sick).sort((a, b) => a.roll - b.roll);
  healthy.forEach((p, i) => {
    p.pos = i < 89;
    p.roll = i / healthy.length; // rank, used to stagger the false alarms lighting up
  });
  const tp = P.filter((p) => p.sick && p.pos).length, fp = P.filter((p) => !p.sick && p.pos).length;
  return { P, tp, fp };
})();
const BAYES_STEPS: Step[] = [
  { caption: '1,000 people. A rare disease affects 1% of them: the 10 red dots. That 1% is the prior.', dur: 3.5 },
  { caption: 'A test catches 90% of sick people. 9 of the 10 light up as positive.', dur: 3.5 },
  { caption: 'But it also wrongly flags 9% of healthy people, and 9% of 990 is a LOT of false alarms.', dur: 4 },
  { caption: 'You test positive. Look only at the glowing dots: how many are actually red? Only about 1 in 10.', dur: 4.5 },
  { caption: 'Bayes: new belief = old belief × how well the evidence fits. A rare prior keeps the posterior low.', dur: 5 },
];

function BayesScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k }) => {
    const gw = step >= 4 ? w * 0.55 : w;
    const cols = 50, rowsN = 20;
    const cell = Math.min((gw - 24) / cols, (h - 30) / rowsN);
    const ox = (gw - cell * cols) / 2, oy = 14;
    BAYES.P.forEach((p, i) => {
      const x = ox + (i % cols) * cell + cell / 2, y = oy + Math.floor(i / cols) * cell + cell / 2;
      const lit = (step >= 1 && p.sick && p.pos) || (step >= 2 && !p.sick && p.pos && (step > 2 || p.roll / 0.09 < k * 1.3));
      let col = p.sick ? C.pink : 'rgba(255,255,255,0.28)';
      let rr = cell * 0.32;
      if (step >= 3 && !p.pos) col = 'rgba(255,255,255,0.08)';
      if (lit) rr = cell * 0.42;
      dot(ctx, x, y, rr, lit && !p.sick ? C.yellow : col, lit ? 4 : 0);
    });
    if (step >= 3) {
      const pct = Math.round((100 * BAYES.tp) / (BAYES.tp + BAYES.fp));
      text(ctx, step >= 4 ? `${BAYES.tp} / ${BAYES.tp + BAYES.fp} = ${pct}%` : `${BAYES.tp} sick of ${BAYES.tp + BAYES.fp} positives = ${pct}%`, gw / 2, h - 6, {
        size: 12.5,
        weight: 800,
        align: 'center',
        mono: true,
        c: accent,
      });
    }
    if (step >= 4) {
      const bx = gw + 16, bw = w - bx - 16;
      const bars: Array<[string, number, string]> = [
        ['prior: before testing', 0.01, C.dim],
        ['test catches the sick', 0.9, C.green],
        ['posterior: after a +', BAYES.tp / (BAYES.tp + BAYES.fp), accent],
      ];
      bars.forEach(([lbl, v, col], i) => {
        const y = 46 + i * 58;
        text(ctx, lbl, bx, y - 14, { size: 10, c: C.text });
        text(ctx, `${Math.round(v * 100)}%`, bx, y + 2, { size: 12, weight: 800, mono: true, c: col === C.dim ? '#fff' : col });
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        pill(ctx, bx, y + 8, bw, 8, 4);
        ctx.fill();
        ctx.fillStyle = col === C.dim ? '#8e8e93' : col;
        pill(ctx, bx, y + 8, Math.max(4, bw * v * ease(k * 1.5)), 8, 4);
        ctx.fill();
      });
    }
  };
  return <Story steps={BAYES_STEPS} accent={accent} draw={draw} label="Bayes' theorem with 1000 people: a rare disease, a good test, and why a positive result is still probably a false alarm" />;
}

/* ───────── Support Vector Machine ───────── */

const SVM_PTS = (() => {
  const r = rng(73);
  return Array.from({ length: 34 }, (_, i) => {
    const c = i % 2;
    return { x: (c ? 0.5 : -0.55) + gauss(r) * 0.28, y: (c ? -0.25 : 0.3) + gauss(r) * 0.3, c };
  });
})();
const SVM = (() => {
  let best = { m: -Infinity, a: 0, b: 0 };
  for (let i = 0; i < 360; i++) {
    const a = (i / 360) * Math.PI * 2;
    const nx = Math.cos(a), ny = Math.sin(a);
    const p1 = SVM_PTS.filter((p) => p.c).map((p) => p.x * nx + p.y * ny);
    const p0 = SVM_PTS.filter((p) => !p.c).map((p) => p.x * nx + p.y * ny);
    const m = (Math.min(...p1) - Math.max(...p0)) / 2;
    if (m > best.m) best = { m, a, b: (Math.min(...p1) + Math.max(...p0)) / 2 };
  }
  const nx = Math.cos(best.a), ny = Math.sin(best.a);
  const sv = SVM_PTS.filter((p) => Math.abs(Math.abs(p.x * nx + p.y * ny - best.b) - best.m) < 0.03);
  return { ...best, nx, ny, sv };
})();
const SVM_STEPS: Step[] = [
  { caption: 'Two groups of points. Lots of straight lines could separate them. Which one is best?', dur: 3.5 },
  { caption: 'All of these lines get the training data right, but some pass dangerously close to the points.', dur: 4 },
  { caption: 'An SVM picks the line with the widest empty “street” on both sides. A wide street means new points are less likely to land on the wrong side.', dur: 5 },
  { caption: 'Only the points touching the street edges matter. They’re the support vectors that hold the line in place.', dur: 4 },
  { caption: 'Every other point could move (as long as it stays off the street) and the line wouldn’t budge.', dur: 4.5 },
];

function SVMScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k }) => {
    const u = Math.min(w / 3.6, h / 2.6);
    const P = (x: number, y: number): [number, number] => [w / 2 + x * u, h / 2 - y * u];
    const lineAt = (nx: number, ny: number, b: number, off: number, col: string, width: number, dash = false) => {
      const tx = -ny, ty = nx;
      const cx = nx * (b + off), cy = ny * (b + off);
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.setLineDash(dash ? [6, 5] : []);
      ctx.beginPath();
      ctx.moveTo(...P(cx - tx * 4, cy - ty * 4));
      ctx.lineTo(...P(cx + tx * 4, cy + ty * 4));
      ctx.stroke();
      ctx.setLineDash([]);
    };
    if (step === 1) {
      [-0.35, 0, 0.3].forEach((da, i) => {
        const a = SVM.a + da + 0.08 * Math.sin(t + i);
        const nx = Math.cos(a), ny = Math.sin(a);
        const p1 = SVM_PTS.filter((p) => p.c).map((p) => p.x * nx + p.y * ny);
        const p0 = SVM_PTS.filter((p) => !p.c).map((p) => p.x * nx + p.y * ny);
        const lo = Math.max(...p0), hi = Math.min(...p1);
        const b = hi > lo ? lerp(lo, hi, 0.2 + 0.6 * i * 0.5) : (lo + hi) / 2;
        lineAt(nx, ny, b, 0, 'rgba(255,255,255,0.55)', 1.5);
      });
    }
    if (step >= 2) {
      const m = SVM.m * (step === 2 ? ease(k * 1.4) : 1);
      const tx = -SVM.ny, ty = SVM.nx;
      ctx.fillStyle = rgba(accent, 0.14);
      ctx.beginPath();
      const c1 = [SVM.nx * (SVM.b - m), SVM.ny * (SVM.b - m)], c2 = [SVM.nx * (SVM.b + m), SVM.ny * (SVM.b + m)];
      ctx.moveTo(...P(c1[0] - tx * 4, c1[1] - ty * 4));
      ctx.lineTo(...P(c1[0] + tx * 4, c1[1] + ty * 4));
      ctx.lineTo(...P(c2[0] + tx * 4, c2[1] + ty * 4));
      ctx.lineTo(...P(c2[0] - tx * 4, c2[1] - ty * 4));
      ctx.fill();
      lineAt(SVM.nx, SVM.ny, SVM.b, -m, rgba(accent, 0.7), 1.2, true);
      lineAt(SVM.nx, SVM.ny, SVM.b, m, rgba(accent, 0.7), 1.2, true);
      lineAt(SVM.nx, SVM.ny, SVM.b, 0, '#fff', 2.5);
      text(ctx, `street width ${(2 * SVM.m).toFixed(2)}`, w - 14, 22, { size: 12, weight: 800, mono: true, align: 'right', c: accent });
    }
    SVM_PTS.forEach((p) => {
      let { x, y } = p;
      const isSV = SVM.sv.includes(p);
      if (step === 4 && !isSV) {
        // Drift non-support points away from the street: the line doesn't move
        const d = p.x * SVM.nx + p.y * SVM.ny - SVM.b;
        const push = 0.12 * (1 + Math.sin(t * 1.5 + p.x * 9));
        x += SVM.nx * Math.sign(d) * push;
        y += SVM.ny * Math.sign(d) * push;
      }
      dot(ctx, ...P(x, y), 5, p.c ? C.orange : C.cyan, 4);
      if (step >= 3 && isSV) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(...P(x, y), 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    if (step >= 3) text(ctx, `${SVM.sv.length} support vectors`, w - 14, 40, { size: 11, align: 'right', mono: true });
  };
  return <Story steps={SVM_STEPS} accent={accent} draw={draw} label="A support vector machine choosing the separating line with the widest margin, held by its support vectors" />;
}

/* ───────── Ensembles: random forest ───────── */

const RF = (() => {
  const r = rng(83);
  const truth = (x: number, y: number) => ((x - 0.5) ** 2 + (y - 0.5) ** 2 < 0.09 ? 1 : 0);
  const pts = Array.from({ length: 140 }, () => {
    const x = r(), y = r();
    let c = truth(x, y);
    if (r() < 0.07) c = 1 - c;
    return { x, y, c };
  });
  type Pt = (typeof pts)[number];
  type TNode = { cls: number; axis?: number; t?: number; l?: TNode; r?: TNode };
  const gini = (q: Pt[]) => {
    const p = q.filter((v) => v.c).length / (q.length || 1);
    return 2 * p * (1 - p);
  };
  // Randomized deep tree (extra-trees style): best of a few random cuts per node, so trees differ and overfit.
  const grow = (q: Pt[], depth: number): TNode => {
    const node: TNode = { cls: q.filter((v) => v.c).length * 2 >= q.length ? 1 : 0 };
    if (depth === 7 || q.length < 3 || gini(q) === 0) return node;
    let best = { g: Infinity, axis: 0, t: 0 };
    for (let i = 0; i < 6; i++) {
      const axis = r() < 0.5 ? 0 : 1, t = r();
      const L = q.filter((v) => (axis ? v.y : v.x) < t), R = q.filter((v) => (axis ? v.y : v.x) >= t);
      if (!L.length || !R.length) continue;
      const g = L.length * gini(L) + R.length * gini(R);
      if (g < best.g) best = { g, axis, t };
    }
    if (best.g === Infinity) return node;
    const { axis, t } = best;
    return { ...node, axis, t, l: grow(q.filter((v) => (axis ? v.y : v.x) < t), depth + 1), r: grow(q.filter((v) => (axis ? v.y : v.x) >= t), depth + 1) };
  };
  const predict = (n: TNode, x: number, y: number): number => (n.axis === undefined ? n.cls : (n.axis ? y : x) < n.t! ? predict(n.l!, x, y) : predict(n.r!, x, y));
  const trees = Array.from({ length: 25 }, () => grow(Array.from({ length: pts.length }, () => pts[Math.floor(r() * pts.length)]), 0));
  const G = 30;
  const grid = (ts: TNode[]) =>
    Array.from({ length: G * G }, (_, i) => {
      const x = ((i % G) + 0.5) / G, y = (Math.floor(i / G) + 0.5) / G;
      return ts.reduce((s, tr) => s + predict(tr, x, y), 0) / ts.length;
    });
  const acc = (g: number[]) => g.reduce((s, v, i) => s + ((v >= 0.5 ? 1 : 0) === truth(((i % G) + 0.5) / G, (Math.floor(i / G) + 0.5) / G) ? 1 : 0), 0) / g.length;
  const single = grid([trees[0]]);
  const forest = grid(trees);
  return { pts, trees, G, grid, single, forest, accSingle: acc(single), accForest: acc(forest) };
})();
const RF_STEPS: Step[] = [
  { caption: 'Green dots form a round blob, with a few mislabeled dots as noise. Trees can only cut in straight lines.', dur: 3.5 },
  { caption: 'One decision tree gives a blocky, overconfident answer that gets fooled by the noise.', dur: 3.5 },
  { caption: 'Now train 25 trees, each on a random resample of the data. Every tree makes different mistakes.', dur: 5 },
  { caption: 'Let them vote. The mistakes cancel out and the blob’s true shape comes through. That’s a random forest.', dur: 4 },
  { caption: 'Many weak models beat one strong one. Ensembles (forests, boosting) still win on spreadsheet-style data.', dur: 4.5 },
];

function EnsembleScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, lt }) => {
    const ps = Math.min(w * 0.6, h - 20);
    const ox = 14, oy = (h - ps) / 2;
    let g: number[] | null = null;
    let label = '';
    if (step === 1) {
      g = RF.single;
      label = 'one tree';
    } else if (step === 2) {
      const i = Math.floor(lt * 5) % RF.trees.length;
      g = RF.grid([RF.trees[i]]);
      label = `tree ${i + 1} of 25`;
    } else if (step >= 3) {
      g = RF.forest;
      label = 'forest vote';
    }
    if (g) {
      const cs = ps / RF.G;
      g.forEach((v, i) => {
        const x = ox + (i % RF.G) * cs, y = oy + ps - (Math.floor(i / RF.G) + 1) * cs;
        ctx.fillStyle = v >= 0.5 ? rgba(C.green, 0.12 + 0.3 * v) : rgba('#8e8e93', 0.1 + 0.18 * (1 - v));
        ctx.fillRect(x, y, cs + 0.5, cs + 0.5);
      });
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.strokeRect(ox, oy, ps, ps);
    RF.pts.forEach((p) => dot(ctx, ox + p.x * ps, oy + (1 - p.y) * ps, 3, p.c ? C.green : '#aeaeb2'));
    const rx = ox + ps + 16;
    if (label) text(ctx, label, rx, 30, { size: 12.5, weight: 800, c: accent });
    if (step >= 1) {
      const rows: Array<[string, number]> = [['1 tree', RF.accSingle]];
      if (step >= 3) rows.push(['25 trees', RF.accForest]);
      rows.forEach(([lbl, v], i) => {
        const y = 62 + i * 40;
        text(ctx, lbl, rx, y, { size: 10.5, c: C.dim });
        text(ctx, `${Math.round(v * 100)}%`, rx, y + 20, { size: 18, weight: 800, mono: true, c: i ? C.green : '#fff' });
      });
    }
  };
  return <Story steps={RF_STEPS} accent={accent} draw={draw} label="A random forest: many decision trees trained on resampled data vote to recover a circular boundary" />;
}

/* ───────── Reinforcement learning ───────── */

const RL_N = 5;
const RL_GOAL = [4, 0], RL_PIT = [3, 2], RL_WALL = [[1, 1], [2, 3]];
const RL_STEPS: Step[] = [
  { caption: 'An agent (white) lives in a small world. It can move up, down, left or right. The star gives +10, the pit gives −10.', dur: 4 },
  { caption: 'At first it knows nothing and wanders randomly. Rewards are rare, so most moves feel like nothing happened.', dur: 4 },
  { caption: 'Each time it finds a reward, it updates how good the squares leading there are. Watch the value spread backwards from the star.', dur: 6 },
  { caption: 'Now each square knows its best move (arrows). The agent walks straight to the star and avoids the pit.', dur: 4 },
  { caption: 'That’s reinforcement learning: learn from rewards, not answers. In RLHF, a reward model plays the part of the star.', dur: 4.5 },
];
const ACTS = [[0, -1], [0, 1], [-1, 0], [1, 0]];

function RLScene({ accent }: SceneProps) {
  const s = useRef({ Q: Array.from({ length: RL_N * RL_N }, () => [0, 0, 0, 0]), pos: [0, 4], r: rng(5), acc: 0, n: 0 });
  const isWall = (x: number, y: number) => RL_WALL.some(([a, b]) => a === x && b === y);
  const stepEnv = (x: number, y: number, a: number) => {
    let nx = x + ACTS[a][0], ny = y + ACTS[a][1];
    if (nx < 0 || ny < 0 || nx >= RL_N || ny >= RL_N || isWall(nx, ny)) [nx, ny] = [x, y];
    if (nx === RL_GOAL[0] && ny === RL_GOAL[1]) return { nx, ny, r: 10, done: true };
    if (nx === RL_PIT[0] && ny === RL_PIT[1]) return { nx, ny, r: -10, done: true };
    return { nx, ny, r: -0.1, done: false };
  };
  const draw: DrawS = (ctx, w, h, _t, dt, { step, entered }) => {
    const S = s.current;
    if (entered && step <= 1) Object.assign(S, { Q: Array.from({ length: RL_N * RL_N }, () => [0, 0, 0, 0]), pos: [0, 4], r: rng(5), acc: 0, n: 0 });
    const greedy = (x: number, y: number) => {
      const q = S.Q[y * RL_N + x];
      return q.indexOf(Math.max(...q));
    };
    const learn = (randomOnly: boolean) => {
      const [x, y] = S.pos;
      const a = randomOnly || S.r() < 0.3 ? Math.floor(S.r() * 4) : greedy(x, y);
      const e = stepEnv(x, y, a);
      if (!randomOnly) {
        const q = S.Q[y * RL_N + x];
        const target = e.r + (e.done ? 0 : 0.9 * Math.max(...S.Q[e.ny * RL_N + e.nx]));
        q[a] += 0.5 * (target - q[a]);
      }
      S.pos = e.done ? [0, 4] : [e.nx, e.ny];
      if (!randomOnly) S.n++;
    };
    S.acc += dt;
    if (step === 1) while (S.acc > 0.18) { S.acc -= 0.18; learn(true); }
    if (step === 2) {
      // Fast-forward learning: hundreds of moves per second
      for (let i = 0; i < 60; i++) learn(false);
      S.acc = 0;
    }
    // Opened a later step directly: finish learning first so the policy is real.
    if (step >= 3 && S.n < 4000) {
      while (S.n < 4000) learn(false);
      S.pos = [0, 4];
    }
    if (step >= 3) while (S.acc > 0.3) {
      S.acc -= 0.3;
      const [x, y] = S.pos;
      const e = stepEnv(x, y, greedy(x, y));
      S.pos = e.done ? [0, 4] : [e.nx, e.ny];
    }
    const cs = Math.min((w * 0.62) / RL_N, (h - 24) / RL_N);
    const ox = (w * 0.62 - cs * RL_N) / 2 + 6, oy = (h - cs * RL_N) / 2;
    const vmax = 10;
    for (let y = 0; y < RL_N; y++)
      for (let x = 0; x < RL_N; x++) {
        const X = ox + x * cs, Y = oy + y * cs;
        const v = Math.max(...S.Q[y * RL_N + x]);
        ctx.fillStyle = isWall(x, y) ? '#3a3a3c' : v > 0.05 ? rgba(C.green, Math.min(0.75, v / vmax)) : v < -0.05 ? rgba(C.pink, Math.min(0.6, -v / vmax)) : 'rgba(255,255,255,0.04)';
        pill(ctx, X + 2, Y + 2, cs - 4, cs - 4, 6);
        ctx.fill();
        if (step >= 3 && !isWall(x, y) && !(x === RL_GOAL[0] && y === RL_GOAL[1]) && !(x === RL_PIT[0] && y === RL_PIT[1])) {
          const a = ACTS[greedy(x, y)];
          arrow(ctx, X + cs / 2 - a[0] * cs * 0.18, Y + cs / 2 - a[1] * cs * 0.18, X + cs / 2 + a[0] * cs * 0.22, Y + cs / 2 + a[1] * cs * 0.22, 'rgba(255,255,255,0.75)', 1.5);
        }
      }
    text(ctx, '★', ox + (RL_GOAL[0] + 0.5) * cs, oy + (RL_GOAL[1] + 0.5) * cs + 7, { size: 20, align: 'center', c: C.yellow });
    text(ctx, '✕', ox + (RL_PIT[0] + 0.5) * cs, oy + (RL_PIT[1] + 0.5) * cs + 6, { size: 18, weight: 800, align: 'center', c: C.pink });
    dot(ctx, ox + (S.pos[0] + 0.5) * cs, oy + (S.pos[1] + 0.5) * cs, cs * 0.18, '#fff', 10);
    const rx = w * 0.64 + 10;
    text(ctx, step <= 1 ? 'exploring' : step === 2 ? 'learning…' : 'policy', rx, 30, { size: 12, weight: 800, c: accent });
    text(ctx, 'bright =', rx, 52, { size: 10.5, c: C.green });
    text(ctx, 'more reward', rx, 68, { size: 10.5, c: C.green });
    text(ctx, 'ahead', rx, 84, { size: 10.5, c: C.green });
    if (step >= 2 && w > 420) text(ctx, 'Q ← Q + α(r + γ·max Q′ − Q)', rx, h - 16, { size: 10, mono: true, c: C.dim });
  };
  return <Story steps={RL_STEPS} accent={accent} draw={draw} label="Q-learning in a grid world: values spread back from the goal and arrows show the learned policy" />;
}

/* ───────── Recurrent neural network ───────── */

const RNN_WORDS = ['The', 'cat', 'that', 'ate', 'the', 'fish', 'was', 'full'];
const RNN = (() => {
  const r = rng(91);
  const H = 8;
  const W = Array.from({ length: H }, () => Array.from({ length: H }, () => gauss(r) * 0.45));
  const emb = RNN_WORDS.map(() => Array.from({ length: H }, () => gauss(r)));
  const states: number[][] = [];
  let h = new Array(H).fill(0);
  emb.forEach((x) => {
    h = h.map((_, i) => Math.tanh(W[i].reduce((s, wv, j) => s + wv * h[j], 0) + 0.8 * x[i]));
    states.push(h);
  });
  return { states, H };
})();
const RNN_STEPS: Step[] = [
  { caption: 'Sentences arrive one word at a time. To understand “was full”, you must remember the cat from earlier.', dur: 3.5 },
  { caption: 'An RNN reads a word, then updates a small memory: the hidden state (the coloured bar).', dur: 4 },
  { caption: 'The same little network is reused at every step, passing its memory forward like a relay baton.', dur: 4 },
  { caption: 'The problem: memories fade as they’re passed along. By the end, “cat” has almost no influence left.', dur: 4.5 },
  { caption: 'LSTMs add gates that protect important memories. Transformers drop the relay entirely and use attention to look back directly.', dur: 5 },
];

function RNNScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, lt }) => {
    const n = RNN_WORDS.length;
    const bw = (w - 30) / n;
    const shown = step === 0 ? 0 : step === 1 ? Math.min(n, 1 + Math.floor(lt * 0.9)) : n;
    const cy = h * 0.45;
    RNN_WORDS.forEach((wd, i) => {
      const x = 15 + i * bw + bw / 2;
      const on = i < shown;
      text(ctx, wd, x, h - 14, { size: 12, weight: i === 1 ? 800 : 600, align: 'center', c: i === 1 ? C.orange : on ? '#fff' : C.dim });
      if (!on) return;
      arrow(ctx, x, h - 30, x, cy + 36, 'rgba(255,255,255,0.35)', 1.2);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      pill(ctx, x - bw * 0.4, cy - 30, bw * 0.8, 62, 10);
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.6);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      const st = RNN.states[i];
      const ch = 52 / RNN.H;
      st.forEach((v, j) => {
        ctx.fillStyle = v > 0 ? rgba(C.cyan, Math.abs(v)) : rgba(C.pink, Math.abs(v));
        ctx.fillRect(x - bw * 0.22, cy - 26 + j * ch, bw * 0.44, ch - 1);
      });
      if (i > 0 && step >= 2) arrow(ctx, x - bw + bw * 0.4, cy, x - bw * 0.4, cy, accent, 2);
      if (step >= 3) {
        const infl = Math.pow(0.55, Math.max(0, i - 1));
        if (i >= 1) {
          ctx.fillStyle = rgba(C.orange, 0.9);
          ctx.fillRect(x - bw * 0.35, cy - 46, bw * 0.7 * infl, 6);
          if (step === 3 && (i === 1 || i === n - 1)) text(ctx, `${Math.round(infl * 100)}%`, x, cy - 52, { size: 10, weight: 700, align: 'center', mono: true, c: C.orange });
        }
      }
    });
    if (step === 3) text(ctx, 'how much “cat” still matters', 15, 18, { size: 11, weight: 700, c: C.orange });
    if (step >= 2 && step < 3) text(ctx, 'same weights at every step', w - 14, 18, { size: 11, weight: 700, align: 'right', c: accent });
    if (step === 4) {
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      const x0 = 15 + bw * 1.5, x1 = 15 + bw * (n - 0.5);
      ctx.beginPath();
      ctx.moveTo(x1, cy - 34);
      ctx.quadraticCurveTo((x0 + x1) / 2, cy - 110, x0, cy - 34);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, 'attention: look straight back', (x0 + x1) / 2, cy - 76, { size: 11, weight: 700, align: 'center', c: C.green });
    }
  };
  return <Story steps={RNN_STEPS} accent={accent} draw={draw} label="A recurrent neural network passing a hidden state word by word, and how early words fade" />;
}

/* ───────── Autoencoder & latent space ───────── */

const AE_PROTOS = (() => {
  const N = 16;
  const mk = (f: (x: number, y: number) => boolean) => Array.from({ length: N * N }, (_, i) => (f((i % N) / (N - 1) - 0.5, Math.floor(i / N) / (N - 1) - 0.5) ? 1 : 0));
  return {
    N,
    shapes: [
      { name: 'circle', px: mk((x, y) => Math.abs(Math.hypot(x, y) - 0.33) < 0.08) },
      { name: 'square', px: mk((x, y) => Math.max(Math.abs(x), Math.abs(y)) < 0.36 && Math.max(Math.abs(x), Math.abs(y)) > 0.24) },
      { name: 'cross', px: mk((x, y) => Math.abs(x - y) < 0.09 || Math.abs(x + y) < 0.09) },
      { name: 'plus', px: mk((x, y) => (Math.abs(x) < 0.07 && Math.abs(y) < 0.4) || (Math.abs(y) < 0.07 && Math.abs(x) < 0.4)) },
    ],
  };
})();
const AE_CORNERS: Array<[number, number]> = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
const decode = (zx: number, zy: number) => {
  const wts = AE_CORNERS.map(([cx, cy]) => Math.exp(-((zx - cx) ** 2 + (zy - cy) ** 2) * 1.6));
  const s = wts.reduce((a, b) => a + b, 0);
  return AE_PROTOS.shapes[0].px.map((_, i) => AE_PROTOS.shapes.reduce((acc, sh, k) => acc + (sh.px[i] * wts[k]) / s, 0));
};
const AE_STEPS: Step[] = [
  { caption: 'A small picture is 256 numbers (16×16 pixels). Most of those numbers are redundant.', dur: 3.5 },
  { caption: 'The encoder squeezes the picture through a narrow bottleneck: just 2 numbers.', dur: 4 },
  { caption: 'The decoder tries to rebuild the picture from only those 2 numbers. Training makes the copy match.', dur: 4 },
  { caption: 'Those 2 numbers form a map called latent space. Similar pictures land close together.', dur: 4 },
  { caption: 'Walk across the map and the pictures morph smoothly. Generating new things starts exactly here.', dur: 6 },
];

function AutoencoderScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k }) => {
    const N = AE_PROTOS.N;
    const img = (px: number[], x: number, y: number, size: number, col: string) => {
      const c = size / N;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(x, y, size, size);
      px.forEach((v, i) => {
        if (v < 0.04) return;
        ctx.fillStyle = rgba(col, Math.min(1, v));
        ctx.fillRect(x + (i % N) * c, y + Math.floor(i / N) * c, c - 0.5, c - 0.5);
      });
    };
    const si = Math.floor(t / 2.2) % 4;
    const z = AE_CORNERS[si];
    let zx = z[0] * 0.95, zy = z[1] * 0.95;
    if (step === 4) {
      zx = Math.cos(t * 0.6) * 1.05;
      zy = Math.sin(t * 0.9) * 1.05;
    }
    const size = Math.min(84, h * 0.36);
    const iy = h * 0.3;
    if (step <= 3) img(AE_PROTOS.shapes[si].px, 16, iy, size, '#ffffff');
    text(ctx, step === 4 ? '' : 'input · 256 numbers', 16 + size / 2, iy + size + 16, { size: 9.5, align: 'center', c: C.dim });
    if (step >= 1 && step <= 3) {
      const x0 = 16 + size + 10, x1 = w * 0.5, x2 = w * 0.5 + (w * 0.5 - size - 40) * 0.6;
      const mid = iy + size / 2;
      const ke = step === 1 ? ease(k * 1.5) : 1;
      ctx.fillStyle = rgba(accent, 0.18);
      ctx.beginPath();
      ctx.moveTo(x0, iy);
      ctx.lineTo(lerp(x0, x1, ke), mid - 8);
      ctx.lineTo(lerp(x0, x1, ke), mid + 8);
      ctx.lineTo(x0, iy + size);
      ctx.fill();
      text(ctx, 'encoder', x1 - 4, iy - 8, { size: 10.5, weight: 700, align: 'right', c: accent });
      if (ke > 0.95) {
        text(ctx, `z = (${zx.toFixed(1)}, ${zy.toFixed(1)})`, x1, mid + 30, { size: 11, weight: 800, align: 'center', mono: true, c: C.yellow });
        dot(ctx, x1, mid - 4, 4, C.yellow, 6);
        dot(ctx, x1, mid + 6, 4, C.yellow, 6);
      }
      if (step >= 2) {
        const kd = step === 2 ? ease(k * 1.5) : 1;
        ctx.fillStyle = rgba(C.green, 0.18);
        ctx.beginPath();
        ctx.moveTo(x1, mid - 8);
        ctx.lineTo(lerp(x1, x2, kd), iy);
        ctx.lineTo(lerp(x1, x2, kd), iy + size);
        ctx.lineTo(x1, mid + 8);
        ctx.fill();
        text(ctx, 'decoder', x1 + 4, iy - 8, { size: 10.5, weight: 700, c: C.green });
        if (kd > 0.95) {
          img(decode(zx, zy), x2 + 6, iy, size, C.green);
          text(ctx, 'rebuilt', x2 + 6 + size / 2, iy + size + 16, { size: 9.5, align: 'center', c: C.dim });
        }
      }
    }
    if (step >= 3) {
      const ms = Math.min(w * 0.42, h - 30);
      const mx = step === 4 ? 20 : w - ms - 14, my = (h - ms) / 2;
      if (step === 3) {
        ctx.fillStyle = 'rgba(8,8,12,0.85)';
        ctx.fillRect(mx - 4, my - 4, ms + 8, ms + 8);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.strokeRect(mx, my, ms, ms);
      const M = (a: number, b: number): [number, number] => [mx + ((a + 1.3) / 2.6) * ms, my + ((1.3 - b) / 2.6) * ms];
      const r = rng(4);
      AE_CORNERS.forEach(([cx, cy], i) => {
        for (let j = 0; j < 12; j++) dot(ctx, ...M(cx + gauss(r) * 0.16, cy + gauss(r) * 0.16), 2.5, [C.cyan, C.orange, C.purple, C.green][i]);
        const [lx, ly] = M(cx, cy);
        text(ctx, AE_PROTOS.shapes[i].name, lx, ly + (cy > 0 ? 24 : -14), { size: 10, weight: 700, align: 'center', c: [C.cyan, C.orange, C.purple, C.green][i] });
      });
      dot(ctx, ...M(zx, zy), 6, '#fff', 12);
      text(ctx, 'latent space', mx + ms / 2, my - 6, { size: 10, align: 'center', c: C.dim });
      if (step === 4) {
        const s2 = Math.min(w - mx - ms - 40, h * 0.6);
        img(decode(zx, zy), mx + ms + 20, (h - s2) / 2, s2, C.green);
        text(ctx, 'decoded from the white dot', mx + ms + 20 + s2 / 2, (h + s2) / 2 + 16, { size: 10, align: 'center', c: C.dim });
      }
    }
  };
  return <Story steps={AE_STEPS} accent={accent} draw={draw} label="An autoencoder squeezing a picture into a 2-number latent code and decoding it, then morphing through latent space" />;
}

/* ───────── Diffusion ───────── */

const DIFF = (() => {
  const r = rng(101);
  const pts: number[][] = [];
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    pts.push([Math.cos(a), Math.sin(a)]);
  }
  for (let i = 0; i < 16; i++) pts.push([-0.38 + gauss(r) * 0.04, 0.35 + gauss(r) * 0.04], [0.38 + gauss(r) * 0.04, 0.35 + gauss(r) * 0.04]);
  for (let i = 0; i < 36; i++) {
    const a = Math.PI * (0.15 + (0.7 * i) / 35);
    pts.push([0.55 * Math.cos(a), -0.1 - 0.5 * Math.sin(a)]);
  }
  const eps = pts.map(() => [gauss(r), gauss(r)]);
  const eps2 = pts.map(() => [gauss(r), gauss(r)]);
  return { pts, eps, eps2 };
})();
const abar = (tt: number) => Math.cos(((tt + 0.008) / 1.008) * (Math.PI / 2)) ** 2;
const DIFF_STEPS: Step[] = [
  { caption: 'Here is some data: a smiley face drawn with dots. Think of it as an image.', dur: 3 },
  { caption: 'Add a little random noise. Then a little more. Step by step, the picture dissolves.', dur: 4.5 },
  { caption: 'After enough steps, there is nothing but pure random static. This direction is easy: just add noise.', dur: 3.5 },
  { caption: 'Train a network on one job: “given a noisy picture, guess the noise that was added.”', dur: 4 },
  { caption: 'Now start from brand-new static and remove the predicted noise step by step. A picture appears. That’s how image generators work.', dur: 6 },
];

function DiffusionScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, _t, _dt, { step, k }) => {
    let tt = 0;
    if (step === 1) tt = ease(k) * 0.75;
    if (step === 2) tt = lerp(0.75, 1, ease(k * 1.5));
    if (step === 3) tt = 0.5;
    if (step === 4) tt = 1 - ease(k * 1.2);
    const E = step === 4 ? DIFF.eps2 : DIFF.eps;
    const a = abar(tt);
    const u = Math.min(w * 0.34, h * 0.36) * (step === 3 ? 0.55 : 1);
    const cx = step === 3 ? w * 0.22 : w * 0.42, cy = h / 2;
    ctx.save();
    if (step === 3) {
      ctx.beginPath();
      ctx.rect(0, 0, w * 0.62 - 50, h);
      ctx.clip();
    }
    DIFF.pts.forEach((p, i) => {
      const x = Math.sqrt(a) * p[0] + Math.sqrt(1 - a) * E[i][0];
      const y = Math.sqrt(a) * p[1] + Math.sqrt(1 - a) * E[i][1];
      dot(ctx, cx + x * u, cy - y * u, 2.6, step === 4 ? C.green : accent, 2);
    });
    ctx.restore();
    if (step === 3) {
      const nx = w * 0.62;
      ctx.fillStyle = rgba(accent, 0.15);
      pill(ctx, nx - 40, cy - 30, 80, 60, 12);
      ctx.fill();
      text(ctx, 'network', nx, cy + 4, { size: 11, weight: 700, align: 'center' });
      
      arrow(ctx, nx + 46, cy, w - 30, cy, C.pink, 2);
      text(ctx, 'predicted noise', w - 14, cy + 50, { size: 10.5, weight: 700, align: 'right', c: C.pink });
    }
    // Noise-level gauge
    const gx = w - 26, gy = 30, gh = h - 70;
    if (step !== 3) {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      pill(ctx, gx, gy, 8, gh, 4);
      ctx.fill();
      ctx.fillStyle = step === 4 ? C.green : accent;
      pill(ctx, gx, gy + gh * (1 - tt), 8, gh * tt, 4);
      ctx.fill();
      text(ctx, 'noise', gx + 4, gy + gh + 16, { size: 9.5, align: 'center', c: C.dim });
      text(ctx, `t = ${Math.round(tt * 1000)}`, gx - 10, 22, { size: 11, weight: 700, align: 'right', mono: true });
    }
    if (step === 4) text(ctx, 'illustrative: reverse steps shown, not a trained model', 14, h - 10, { size: 9.5, c: C.dim });
  };
  return <Story steps={DIFF_STEPS} accent={accent} draw={draw} label="Diffusion: a smiley face dissolving into noise step by step, and a new one emerging by removing noise" />;
}

/* ───────── Positional encoding ───────── */

const PE_STEPS: Step[] = [
  { caption: 'Attention looks at all words at once, like a bag. “Dog bites man” and “man bites dog” would look identical!', dur: 4 },
  { caption: 'Fix: give every position its own fingerprint, built from waves.', dur: 3.5 },
  { caption: 'Some waves wiggle fast and some slowly, like the second, minute and hour hands of a clock. Together they never repeat.', dur: 5 },
  { caption: 'Stack the fingerprints and you get a pattern. Each row is one position’s unique code.', dur: 4 },
  { caption: 'Each word’s vector becomes “what the word means” + “where it sits”. Now order matters again.', dur: 4.5 },
];

function PositionalScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k }) => {
    const D = 16, Npos = 12;
    const pe = (pos: number, i: number) => {
      const f = 1 / Math.pow(10, (2 * Math.floor(i / 2)) / D);
      return i % 2 ? Math.cos(pos * f) : Math.sin(pos * f);
    };
    if (step === 0) {
      const A = ['dog', 'bites', 'man'], B = ['man', 'bites', 'dog'];
      [A, B].forEach((s, row) => {
        s.forEach((wd, i) => {
          const x = w * 0.18 + i * 80, y = h * 0.3 + row * 60;
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          pill(ctx, x - 32, y - 16, 64, 28, 14);
          ctx.fill();
          text(ctx, wd, x, y + 3, { size: 12.5, weight: 700, align: 'center' });
        });
      });
      text(ctx, '= same bag of words?', w - 20, h * 0.3 + 34, { size: 13, weight: 800, align: 'right', c: C.pink });
      return;
    }
    if (step === 1 || step === 2) {
      const n = step === 1 ? 2 : 4;
      const X0 = 30, W = w - 60;
      for (let j = 0; j < n; j++) {
        const i = j * 2;
        const y0 = 30 + j * ((h - 50) / n) + (h - 50) / n / 2;
        const amp = (h - 50) / n / 2.6;
        ctx.strokeStyle = [C.cyan, accent, C.green, C.orange][j];
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let px = 0; px <= W; px += 2) {
          const pos = (px / W) * (Npos - 1);
          const y = y0 - pe(pos, i) * amp;
          if (px === 0) ctx.moveTo(X0 + px, y);
          else ctx.lineTo(X0 + px, y);
        }
        ctx.stroke();
        text(ctx, j === 0 ? 'fast' : j === n - 1 ? 'slow' : '', 8, y0 + 4, { size: 9.5, c: C.dim });
      }
      const pos = ((t * 1.2) % (Npos - 1));
      const x = X0 + (pos / (Npos - 1)) * W;
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.lineTo(x, h - 16);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, `position ${pos.toFixed(1)}`, x, 16, { size: 10.5, weight: 700, align: 'center', mono: true });
      return;
    }
    const gw = step === 4 ? w * 0.48 : w - 40;
    const cw = gw / D, ch = (h - 40) / Npos;
    for (let p = 0; p < Npos; p++)
      for (let i = 0; i < D; i++) {
        if (step === 3 && p / Npos > k * 1.4) continue;
        const v = pe(p, i);
        ctx.fillStyle = v > 0 ? rgba(C.cyan, Math.abs(v) * 0.9) : rgba(C.orange, Math.abs(v) * 0.9);
        ctx.fillRect(20 + i * cw, 24 + p * ch, cw - 1, ch - 1);
      }
    text(ctx, 'dimensions →', 20 + gw, 16, { size: 10, align: 'right', c: C.dim });
    text(ctx, 'position ↓', 20, 16, { size: 10, c: C.dim });
    if (step === 4) {
      const bx = w * 0.48 + 42, by = h / 2 - 50;
      const row = (y: number, lbl: string, vals: number[], col: string) => {
        text(ctx, lbl, bx, y - 6, { size: 10.5, weight: 700, c: col });
        vals.forEach((v, i) => {
          ctx.fillStyle = v > 0 ? rgba(C.cyan, Math.min(1, Math.abs(v))) : rgba(C.orange, Math.min(1, Math.abs(v)));
          ctx.fillRect(bx + i * ((w - bx - 16) / D), y, (w - bx - 16) / D - 1, 14);
        });
      };
      const r = rng(7);
      const word = Array.from({ length: D }, () => gauss(r) * 0.6);
      const posv = Array.from({ length: D }, (_, i) => pe(2, i));
      row(by, 'word “dog”', word, '#fff');
      text(ctx, '+', bx - 11, by + 52, { size: 15, weight: 800, align: 'center' });
      row(by + 44, 'position 2', posv, accent);
      text(ctx, '=', bx - 11, by + 96, { size: 15, weight: 800, align: 'center' });
      row(by + 88, 'model reads', word.map((v, i) => v + posv[i]), C.green);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(19, 24 + 2 * ch - 1, gw + 2, ch + 1);
    }
  };
  return <Story steps={PE_STEPS} accent={accent} draw={draw} label="Positional encoding: sine waves of different speeds give every position a unique fingerprint added to the word vector" />;
}

/* ───────── Decoding: temperature, top-k, top-p ───────── */

const DEC_WORDS = ['mat', 'floor', 'sofa', 'bed', 'roof', 'rug', 'moon', 'piano'];
const DEC_LOGITS = [2.4, 1.6, 1.2, 1.0, 0.7, 0.5, -0.4, -1.2];
const DEC_STEPS: Step[] = [
  { caption: '“The cat sat on the …” The model doesn’t output a word. It outputs a chance for every possible next word.', dur: 4 },
  { caption: 'Greedy decoding always takes the top word. It’s safe, but repetitive and dull.', dur: 3.5 },
  { caption: 'Sampling rolls weighted dice instead. Temperature reshapes the odds: low is sharp and cautious, high is flat and wild.', dur: 5 },
  { caption: 'Top-k: keep only the k most likely words, so a crazy word like “piano” can never be picked.', dur: 4 },
  { caption: 'Top-p (nucleus): keep the smallest set of words whose chances add up to p, here 90%. Chatbots use this.', dur: 6 },
];

function DecodingScene({ accent }: SceneProps) {
  const s = useRef({ pick: 0, last: 0, r: rng(3), probs: DEC_LOGITS.map(() => 1 / DEC_LOGITS.length) });
  const draw: DrawS = (ctx, w, h, _t, dt, { step, k, lt }) => {
    const S = s.current;
    const temp = step === 2 ? 0.45 + 1.4 * (0.5 - 0.5 * Math.cos(k * Math.PI * 2)) : 1;
    const ex = DEC_LOGITS.map((z) => Math.exp(z / temp));
    let p = ex.map((e) => e / ex.reduce((a, b) => a + b, 0));
    let keep = p.map(() => true);
    if (step === 3) keep = p.map((_, i) => i < 3);
    if (step === 4) {
      let cum = 0;
      keep = p.map((v) => {
        const k0 = cum < 0.9;
        cum += v;
        return k0;
      });
    }
    if (step >= 3) {
      const z = p.reduce((a, v, i) => a + (keep[i] ? v : 0), 0);
      p = p.map((v, i) => (keep[i] ? v / z : 0));
    }
    S.probs = S.probs.map((v, i) => approach(v, p[i], 8, dt));
    // Sample a word every second (greedy picks argmax)
    if (lt - S.last > 1 || lt < S.last) {
      S.last = lt;
      if (step === 1 || step === 0) S.pick = 0;
      else {
        let u = S.r(), i = 0;
        while (i < p.length - 1 && u > p[i]) u -= p[i++];
        S.pick = i;
      }
    }
    const bx = 70, bw = w * 0.56 - bx, rowH = (h - 40) / DEC_WORDS.length;
    S.probs.forEach((v, i) => {
      const y = 20 + i * rowH;
      const dim = !keep[i];
      text(ctx, DEC_WORDS[i], bx - 8, y + rowH * 0.62, { size: 11.5, weight: 600, align: 'right', c: dim ? 'rgba(255,255,255,0.25)' : '#fff' });
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      pill(ctx, bx, y + rowH * 0.2, bw, rowH * 0.6, 5);
      ctx.fill();
      ctx.fillStyle = dim ? 'rgba(255,255,255,0.12)' : i === S.pick && step >= 1 ? C.green : rgba(accent, 0.85);
      pill(ctx, bx, y + rowH * 0.2, Math.max(3, bw * v), rowH * 0.6, 5);
      ctx.fill();
      text(ctx, `${(v * 100).toFixed(0)}%`, bx + Math.max(3, bw * v) + 6, y + rowH * 0.62, { size: 10, mono: true, c: dim ? 'rgba(255,255,255,0.25)' : C.dim });
    });
    const rx = w * 0.6;
    const mode = ['probabilities', 'greedy', `temperature ${temp.toFixed(2)}`, 'top-k (k = 3)', 'top-p (p = 0.9)'][step];
    text(ctx, mode, rx, 30, { size: 13, weight: 800, mono: true, c: accent });
    text(ctx, 'The cat sat on the', rx, h / 2, { size: 13, c: C.text });
    if (step >= 1) text(ctx, `${DEC_WORDS[S.pick]}.`, rx, h / 2 + 24, { size: 18, weight: 800, c: C.green });
  };
  return <Story steps={DEC_STEPS} accent={accent} draw={draw} label="How a language model picks the next word: greedy, temperature, top-k and top-p sampling" />;
}

/* ───────── LoRA ───────── */

const LORA_STEPS: Step[] = [
  { caption: 'A layer in a big model is a huge grid of weights. Fine-tuning every one of them costs a fortune in memory.', dur: 4 },
  { caption: 'LoRA freezes the original weights completely. They never change.', dur: 3 },
  { caption: 'Instead it learns two skinny matrices, B (tall) and A (wide). Only these get trained.', dur: 4 },
  { caption: 'Multiply them together and you get a full-size update ΔW, built from only a handful of numbers.', dur: 4.5 },
  { caption: 'The final layer is W + B·A. For a GPT-3-sized layer, that trains about 0.1% of the weights for nearly the same quality.', dur: 5.5 },
];

function LoRAScene({ accent }: SceneProps) {
  const draw: DrawS = (ctx, w, h, t, _dt, { step, k }) => {
    const N = 14, R = 2;
    const r = rng(12);
    const W0 = Array.from({ length: N * N }, () => gauss(r) * 0.5);
    const B = Array.from({ length: N * R }, () => gauss(r) * 0.6);
    const A = Array.from({ length: R * N }, () => gauss(r) * 0.6);
    const train = step >= 2 ? 1 + 0.2 * Math.sin(t * 2) : 1;
    const dW = Array.from({ length: N * N }, (_, i) => {
      const row = Math.floor(i / N), col = i % N;
      let s = 0;
      for (let j = 0; j < R; j++) s += B[row * R + j] * A[j * N + col];
      return s * 0.4 * train;
    });
    const cell = Math.min((w * 0.36) / N, (h - 50) / (N + R + 2));
    const grid = (vals: number[], rows: number, cols: number, x: number, y: number, col: string, grey = false) => {
      vals.forEach((v, i) => {
        ctx.fillStyle = grey ? `rgba(255,255,255,${0.08 + Math.min(0.35, Math.abs(v) * 0.3)})` : v > 0 ? rgba(col, Math.min(1, Math.abs(v))) : rgba(C.orange, Math.min(1, Math.abs(v)));
        ctx.fillRect(x + (i % cols) * cell, y + Math.floor(i / cols) * cell, cell - 1, cell - 1);
      });
    };
    const gy = 30;
    const wx = 16;
    grid(step === 4 ? W0.map((v, i) => v + dW[i]) : W0, N, N, wx, gy, C.cyan, step >= 1 && step < 4);
    text(ctx, step === 4 ? 'W + B·A' : step >= 1 ? 'W · frozen 🔒' : 'W · 196 weights', wx, gy - 8, { size: 11, weight: 700, c: step >= 1 && step < 4 ? C.dim : '#fff' });
    if (step >= 2 && step < 4) {
      const bx = wx + N * cell + 28;
      const kk = step === 2 ? ease(k * 1.5) : 1;
      ctx.globalAlpha = kk;
      grid(B, N, R, bx, gy, accent);
      text(ctx, 'B', bx + R * cell / 2, gy - 8, { size: 11, weight: 800, align: 'center', c: accent });
      text(ctx, '×', bx + R * cell + 10, gy + 10, { size: 14, weight: 800, align: 'center' });
      grid(A, R, N, bx + R * cell + 20, gy, accent);
      text(ctx, 'A', bx + R * cell + 20 + (N * cell) / 2, gy - 8, { size: 11, weight: 800, align: 'center', c: accent });
      ctx.globalAlpha = 1;
      text(ctx, `trainable: ${N * R} + ${R * N} = ${2 * N * R}`, w - 12, h - 8, { size: 10.5, mono: true, align: 'right', c: accent });
      if (step === 3) {
        const dx = bx + R * cell + 20, dy = gy + R * cell + 26;
        text(ctx, '=', dx + (N * cell) / 2, dy - 6, { size: 14, weight: 800, align: 'center', c: C.green });
        const kd = step === 3 ? ease(k * 1.4) : 1;
        ctx.save();
        ctx.beginPath();
        ctx.rect(dx, dy, N * cell, N * cell * kd);
        ctx.clip();
        grid(dW, N, N, dx, dy, C.green);
        ctx.restore();
        text(ctx, 'B × A = ΔW, a full-size update (green)', wx, gy + N * cell + 18, { size: 10.5, weight: 700, c: C.green });
      }
    }
    if (step === 4) {
      const rx = wx + N * cell + 28;
      const d = 12288, rr = 8;
      [['GPT-3 layer (12,288 × 12,288)', (d * d).toLocaleString(), '#fff'], [`LoRA rank ${rr}`, (2 * d * rr).toLocaleString(), C.green], ['share trained', `${((100 * 2 * d * rr) / (d * d)).toFixed(2)}%`, accent]].forEach(([l, v, c], i) => {
        text(ctx, l, rx, gy + 14 + i * 40, { size: 10.5, c: C.dim });
        text(ctx, v, rx, gy + 32 + i * 40, { size: 15, weight: 800, mono: true, c });
      });
    }
  };
  return <Story steps={LORA_STEPS} accent={accent} draw={draw} label="LoRA: a frozen weight matrix plus a trainable low-rank update B times A" />;
}

export const BASICS3_SCENES: Record<string, (p: SceneProps) => ReactNode> = {
  bayes: BayesScene,
  svm: SVMScene,
  ensemble: EnsembleScene,
  'rl-basics': RLScene,
  rnn: RNNScene,
  autoencoder: AutoencoderScene,
  diffusion: DiffusionScene,
  'positional-encoding': PositionalScene,
  'decoding-sampling': DecodingScene,
  lora: LoRAScene,
};

