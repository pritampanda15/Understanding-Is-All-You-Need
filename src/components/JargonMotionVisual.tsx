import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface JargonMotionVisualProps {
  id: string;
  accentHex: string;
}

export function JargonMotionVisual({ id, accentHex }: JargonMotionVisualProps) {
  return (
    <div
      className="relative rounded-2xl overflow-hidden border"
      style={{
        borderColor: `${accentHex}42`,
        background: 'linear-gradient(145deg, #0D0D12 0%, #15151E 100%)',
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), 0 10px 28px -16px ${accentHex}55`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${accentHex}66, transparent 70%)`,
        }}
      />
      <div className="relative z-10 p-4 sm:p-5 min-h-[205px] flex items-center justify-center">
        <JargonScene id={id} accentHex={accentHex} />
      </div>
    </div>
  );
}

function JargonScene({ id, accentHex }: { id: string; accentHex: string }) {
  // 1. Machine Learning: Rigid rules vs. Learning from examples
  if (id === 'ml') {
    return (
      <div className="w-full grid grid-cols-2 gap-3 text-white font-mono text-[11px]">
        <div className="rounded-xl p-3 bg-white/6 border border-[#FF3B30]/40 space-y-2">
          <div className="text-[10px] text-[#FF453A] font-bold">OLD CODE (FIXED RULES)</div>
          <div className="text-[10px] text-white/70">if ears == triangles: cat</div>
          <motion.div
            animate={{ rotate: [0, -18, 18, 0] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="text-xl text-center py-1"
          >
            🐱
          </motion.div>
          <div className="text-[10px] text-[#FF453A] text-center">Tilted cat → FAILS ✗</div>
        </div>

        <div className="rounded-xl p-3 bg-[#0071E3]/15 border border-[#30D158]/50 space-y-2">
          <div className="text-[10px] text-[#30D158] font-bold">MACHINE LEARNING</div>
          <div className="text-[10px] text-white/75">1M Photos → Auto-Tuned!</div>
          <div className="flex items-center justify-center gap-1.5 py-1.5">
            {[0, 1, 2].map((k) => (
              <motion.div
                key={k}
                animate={{ rotate: [0, 140, 260, 180] }}
                transition={{ duration: 2.8, delay: k * 0.25, repeat: Infinity }}
                className="w-6 h-6 rounded-full border-2 border-[#30D158] flex items-start justify-center"
              >
                <span className="w-1 h-2 bg-[#30D158] rounded-full" />
              </motion.div>
            ))}
          </div>
          <div className="text-[10px] text-[#30D158] text-center">Any pose → 98% Cat ✓</div>
        </div>
      </div>
    );
  }

  // 2. Neural Network & Weights (Interactive Weight Knob!)
  if (id === 'neural-net') {
    return <NeuralNetInteractive />;
  }

  // 3. Gradient Descent (Interactive Learning Rate!)
  if (id === 'gradient-descent') {
    return <GradientDescentInteractive />;
  }

  // 4. Backpropagation (Forward blue guess -> Backward red blame wave)
  if (id === 'backprop') {
    return <BackpropAnimation />;
  }

  // 5. S-Shaped Sigmoid vs ReLU (Interactive X Slider!)
  if (id === 's-curve-relu') {
    return <SCurveVsReLUInteractive />;
  }

  // 6. CNN Sliding Magnifying Filter Kernel
  if (id === 'cnn') {
    return <CNNSlidingFilter />;
  }

  // 7. Overfitting vs Dropout
  if (id === 'overfitting-dropout') {
    return <OverfitVsDropoutInteractive />;
  }

  // 8. Tokens & Embeddings
  if (id === 'tokens-embeddings') {
    return (
      <div className="w-full space-y-3 text-white font-mono">
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10.5px]">
          {[
            { t: 'Un', id: '1844', c: '#10A37F' },
            { t: 'der', id: '912', c: '#0A84FF' },
            { t: 'stand', id: '4421', c: '#AF52DE' },
            { t: 'ing', id: '278', c: '#FF9F0A' },
          ].map((tok, i) => (
            <motion.div
              key={tok.t}
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }}
              className="px-2.5 py-1 rounded-lg border text-center"
              style={{ borderColor: tok.c, backgroundColor: `${tok.c}25` }}
            >
              <div className="font-bold">{tok.t}</div>
              <div className="text-[8.5px] opacity-70">#{tok.id}</div>
            </motion.div>
          ))}
        </div>

        {/* Mini 2D semantic coordinate map */}
        <div className="relative h-24 rounded-xl bg-white/5 border border-white/12 overflow-hidden text-[10px]">
          <div className="absolute top-1.5 left-2.5 text-[9px] text-white/45">
            EMBEDDING SPACE (Meaning Map)
          </div>
          {[
            { w: '🐶 dog', x: '20%', y: '42%', c: '#30D158' },
            { w: '🐾 puppy', x: '34%', y: '62%', c: '#30D158' },
            { w: '👑 king', x: '68%', y: '34%', c: '#AF52DE' },
            { w: '👸 queen', x: '78%', y: '56%', c: '#AF52DE' },
            { w: '🍌 banana', x: '16%', y: '78%', c: '#FF9F0A' },
          ].map((pt, i) => (
            <motion.span
              key={pt.w}
              animate={{ scale: [0.95, 1.07, 0.95] }}
              transition={{ duration: 2.2, delay: i * 0.25, repeat: Infinity }}
              className="absolute px-2 py-0.5 rounded-full border"
              style={{
                left: pt.x,
                top: pt.y,
                borderColor: `${pt.c}88`,
                backgroundColor: `${pt.c}25`,
              }}
            >
              {pt.w}
            </motion.span>
          ))}
        </div>
      </div>
    );
  }

  // 9. Softmax & Temperature (Interactive Slider!)
  if (id === 'softmax-temp') {
    return <SoftmaxInteractive />;
  }

  // 10. Self-Attention Q/K/V Interactive Flip!
  if (id === 'self-attention') {
    return <SelfAttentionInteractive />;
  }

  // 11. Pre-Training vs Fine-Tuning
  if (id === 'pretrain-finetune') {
    return (
      <div className="w-full flex items-center justify-between gap-2.5 text-white font-mono text-[10px]">
        <div className="flex-1 rounded-xl p-3 bg-white/8 border border-white/15 text-center space-y-1">
          <div className="text-base">📚🌐💻</div>
          <div className="font-bold text-[#5AC8FA]">Pre-Training</div>
          <div className="text-[9px] text-white/60">300B+ Raw Tokens</div>
          <div className="text-[9px] text-white/50">Broad World Brain</div>
        </div>
        <motion.span
          animate={{ x: [0, 5, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="text-[#30D158] font-bold text-sm"
        >
          ══►
        </motion.span>
        <div className="flex-1 rounded-xl p-3 bg-[#30D158]/15 border border-[#30D158] text-center space-y-1">
          <div className="text-base">🎯🩺🤖</div>
          <div className="font-bold text-[#30D158]">Fine-Tuning</div>
          <div className="text-[9px] text-white/80">13k Gold Examples</div>
          <div className="text-[9px] text-[#30D158]">Sharp Specialist!</div>
        </div>
      </div>
    );
  }

  // 12. RLHF & Reward Model
  return (
    <div className="w-full space-y-3 text-white font-mono text-[10px]">
      <div className="flex items-center justify-center gap-2">
        {[
          { label: 'Ans A', rank: '#1 🥇', c: '#30D158' },
          { label: 'Ans B', rank: '#2 🥈', c: '#0A84FF' },
          { label: 'Ans C', rank: '#3 🥉', c: '#FF9F0A' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            animate={{ y: [0, -5 + i * 2, 0] }}
            transition={{ duration: 2, delay: i * 0.18, repeat: Infinity }}
            className="px-2.5 py-2 rounded-xl bg-white/8 border text-center"
            style={{ borderColor: item.c }}
          >
            <div className="font-bold" style={{ color: item.c }}>
              {item.label}
            </div>
            <div className="text-[9px] text-white/75">{item.rank}</div>
          </motion.div>
        ))}
        <span className="text-white/50">→</span>
        <div className="px-2.5 py-2 rounded-xl bg-[#FF2D55]/25 border border-[#FF2D55] text-center">
          <div className="font-bold text-[#FF2D55]">Judge AI</div>
          <div className="text-[9px]">Reward r_θ</div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-2.5">
        <span className="px-2.5 py-1 rounded-full bg-[#0A84FF]/25 border border-[#0A84FF]">
          π^SFT Anchor
        </span>
        <motion.span
          animate={{ scaleX: [0.85, 1.18, 0.85] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="px-2 py-0.5 rounded-full bg-[#FF9F0A]/25 text-[#FF9F0A]"
        >
          ━━ KL Leash ━━
        </motion.span>
        <span className="px-2.5 py-1 rounded-full bg-[#30D158]/25 border border-[#30D158] font-bold">
          Helpful AI ✓
        </span>
      </div>
    </div>
  );
}

/* ---------- Interactive Sub-Widgets ---------- */

function NeuralNetInteractive() {
  const [weight, setWeight] = useState(1.2);
  const inputVal = 2.0;
  const outputVal = Math.max(0, inputVal * weight).toFixed(2);

  return (
    <div className="w-full space-y-3 text-white font-mono">
      <svg viewBox="0 0 380 105" className="w-full max-w-md mx-auto">
        {[25, 55, 85].map((y1, i) =>
          [32, 74].map((y2, j) => {
            const active = i === 1 && j === 0;
            const strokeW = active ? Math.max(1.2, Math.abs(weight) * 2.4) : 1.1;
            const col = active ? (weight >= 0 ? '#30D158' : '#FF453A') : 'rgba(255,255,255,0.2)';
            return (
              <line key={`${i}-${j}`} x1="65" y1={y1} x2="195" y2={y2} stroke={col} strokeWidth={strokeW} />
            );
          })
        )}
        {[32, 74].map((y2, j) => (
          <line key={j} x1="195" y1={y2} x2="315" y2="55" stroke="rgba(90,200,250,0.45)" strokeWidth="2" />
        ))}
        {/* Traveling signal pulse */}
        <motion.circle
          cx={65}
          cy={55}
          r="4.5"
          fill={weight >= 0 ? '#30D158' : '#FF453A'}
          animate={{ cx: [65, 195, 315], cy: [55, 32, 55] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
        {[25, 55, 85].map((y, i) => (
          <circle key={i} cx={65} cy={y} r="11" fill="#5856D6" stroke="white" strokeWidth="1.2" />
        ))}
        {[32, 74].map((y, i) => (
          <circle key={i} cx={195} cy={y} r="12" fill="#0A84FF" stroke="white" strokeWidth="1.2" />
        ))}
        <circle cx={315} cy={55} r="15" fill="#30D158" stroke="white" strokeWidth="1.5" />
        <text x="315" y="59" textAnchor="middle" fill="#000" fontSize="9.5" fontWeight="700">
          {outputVal}
        </text>
        <text x="128" y="25" fill="#FFCC00" fontSize="9.5" fontWeight="700">
          w = {weight.toFixed(1)}
        </text>
      </svg>

      <div className="flex items-center justify-between gap-3 px-2 text-[10.5px]">
        <span className="text-white/75">Turn Weight Knob:</span>
        <input
          type="range"
          min={-1.5}
          max={2.0}
          step={0.1}
          value={weight}
          onChange={(e) => setWeight(parseFloat(e.target.value))}
          className="flex-1 accent-[#5856D6] cursor-pointer"
        />
        <span className="text-[#30D158] font-bold w-24 text-right">Out: {outputVal}</span>
      </div>
    </div>
  );
}

function GradientDescentInteractive() {
  const [lrMode, setLrMode] = useState<'tiny' | 'good' | 'huge'>('good');
  const [xPos, setXPos] = useState(-1.7);

  useEffect(() => {
    setXPos(-1.7);
    const lr = lrMode === 'tiny' ? 0.06 : lrMode === 'good' ? 0.28 : 1.05;
    let cur = -1.7;
    const timer = window.setInterval(() => {
      // Loss(x) = x^2 => grad = 2x
      cur = cur - lr * (2 * cur);
      if (Math.abs(cur) < 0.04 || Math.abs(cur) > 2.35) {
        cur = -1.7;
      }
      setXPos(cur);
    }, 520);
    return () => window.clearInterval(timer);
  }, [lrMode]);

  const toSvgX = (val: number) => 190 + val * 72;
  const toSvgY = (val: number) => 112 - Math.min(2.6, val * val) * 32;

  return (
    <div className="w-full space-y-2.5 text-white font-mono">
      <svg viewBox="0 0 380 124" className="w-full max-w-md mx-auto">
        {/* Parabolic Loss Valley */}
        <path
          d="M 45 20 Q 190 204, 335 20"
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="3"
        />
        <circle cx={190} cy={112} r="4" fill="#30D158" />
        <text x="190" y="122" textAnchor="middle" fill="#30D158" fontSize="9">
          Minimum Loss (Zero Error!)
        </text>
        <motion.circle
          cx={toSvgX(xPos)}
          cy={toSvgY(xPos)}
          r="8"
          fill={lrMode === 'huge' ? '#FF453A' : '#FF6B00'}
          animate={{ cx: toSvgX(xPos), cy: toSvgY(xPos) }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        />
        <text x="16" y="18" fill="#FF9F0A" fontSize="9.5">
          Loss = {(xPos * xPos).toFixed(2)}
        </text>
      </svg>

      <div className="flex items-center justify-center gap-1.5 text-[10px]">
        {(
          [
            { id: 'tiny', label: 'Slow (η=0.06)' },
            { id: 'good', label: 'Sweet Spot (η=0.28)' },
            { id: 'huge', label: 'Too Big (Explodes!)' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            onClick={() => setLrMode(m.id)}
            className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
              lrMode === m.id
                ? m.id === 'huge'
                  ? 'bg-[#FF3B30] text-white font-bold'
                  : 'bg-[#FF6B00] text-white font-bold'
                : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function BackpropAnimation() {
  const [phase, setPhase] = useState<'forward' | 'backward'>('forward');

  useEffect(() => {
    const t = window.setInterval(() => {
      setPhase((p) => (p === 'forward' ? 'backward' : 'forward'));
    }, 2200);
    return () => window.clearInterval(t);
  }, []);

  const isFwd = phase === 'forward';

  return (
    <div className="w-full space-y-3 text-white font-mono text-[10.5px]">
      <div className="text-center">
        <span
          className="px-3 py-1 rounded-full font-bold"
          style={{
            backgroundColor: isFwd ? 'rgba(10,132,255,0.25)' : 'rgba(255,45,85,0.25)',
            color: isFwd ? '#5AC8FA' : '#FF375F',
          }}
        >
          {isFwd ? '1. FORWARD PASS → Guessing "Cat" (Wrong!)' : '2. BACKPROP ← Passing Blame to Fix Weights!'}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 max-w-md mx-auto">
        {['Input 🐶', 'Layer 1', 'Layer 2', 'Output'].map((lbl, idx) => (
          <div key={lbl} className="flex items-center gap-1.5 flex-1">
            <motion.div
              animate={{
                scale: [0.95, 1.08, 0.95],
                borderColor: isFwd ? '#0A84FF' : '#FF2D55',
              }}
              transition={{
                duration: 1.6,
                delay: isFwd ? idx * 0.25 : (3 - idx) * 0.25,
                repeat: Infinity,
              }}
              className="flex-1 py-2.5 px-1.5 rounded-xl border bg-white/8 text-center text-[10px]"
            >
              {lbl}
            </motion.div>
            {idx < 3 && (
              <span className={isFwd ? 'text-[#5AC8FA]' : 'text-[#FF2D55] font-bold'}>
                {isFwd ? '→' : '←'}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SCurveVsReLUInteractive() {
  const [x, setX] = useState(2.8);
  const sig = 1 / (1 + Math.exp(-x));
  const sigSlope = sig * (1 - sig);
  const relu = Math.max(0, x);
  const reluSlope = x > 0 ? 1 : 0;

  const toX = (val: number) => 95 + (val / 4) * 75;
  const sigY = 85 - sig * 65;
  const reluY = 85 - (relu / 4) * 65;

  return (
    <div className="w-full space-y-2.5 text-white font-mono">
      <div className="grid grid-cols-2 gap-3">
        {/* Sigmoid S-Curve */}
        <div className="rounded-xl p-2.5 bg-white/6 border border-white/12 text-center">
          <div className="text-[9.5px] text-[#FF453A] font-bold">S-CURVE (SIGMOID)</div>
          <svg viewBox="0 0 190 96" className="w-full h-20">
            <line x1="15" y1="85" x2="175" y2="85" stroke="rgba(255,255,255,0.18)" />
            <line x1="95" y1="12" x2="95" y2="90" stroke="rgba(255,255,255,0.18)" />
            <path
              d="M 20 84 C 65 84, 80 65, 95 52 C 110 39, 125 21, 170 21"
              fill="none"
              stroke="#FF453A"
              strokeWidth="3"
            />
            <circle cx={toX(x)} cy={sigY} r="5.5" fill="#FFCC00" />
          </svg>
          <div className="text-[9.5px]">
            Slope: <strong className="text-[#FF453A]">{sigSlope.toFixed(3)}</strong>{' '}
            {sigSlope < 0.08 ? '(Flat/Stuck!)' : '(Active)'}
          </div>
        </div>

        {/* ReLU Ramp */}
        <div className="rounded-xl p-2.5 bg-white/6 border border-[#30D158]/40 text-center">
          <div className="text-[9.5px] text-[#30D158] font-bold">RELU RAMP</div>
          <svg viewBox="0 0 190 96" className="w-full h-20">
            <line x1="15" y1="85" x2="175" y2="85" stroke="rgba(255,255,255,0.18)" />
            <line x1="95" y1="12" x2="95" y2="90" stroke="rgba(255,255,255,0.18)" />
            <path d="M 20 85 L 95 85 L 170 20" fill="none" stroke="#30D158" strokeWidth="3" />
            <circle cx={toX(x)} cy={reluY} r="5.5" fill="#FFCC00" />
          </svg>
          <div className="text-[9.5px]">
            Slope: <strong className="text-[#30D158]">{reluSlope.toFixed(1)}</strong>{' '}
            {reluSlope === 1 ? '(Full Speed!)' : '(Zero)'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 px-1 text-[10px]">
        <span className="text-white/70">Slide Input x = {x.toFixed(1)}:</span>
        <input
          type="range"
          min={-4}
          max={4}
          step={0.2}
          value={x}
          onChange={(e) => setX(parseFloat(e.target.value))}
          className="flex-1 accent-[#FF9F0A] cursor-pointer"
        />
      </div>
    </div>
  );
}

function CNNSlidingFilter() {
  const [pos, setPos] = useState(0); // 0..8 for 3x3 positions inside 5x5 grid

  useEffect(() => {
    const t = window.setInterval(() => {
      setPos((p) => (p + 1) % 9);
    }, 650);
    return () => window.clearInterval(t);
  }, []);

  const r0 = Math.floor(pos / 3);
  const c0 = pos % 3;

  // 5x5 image with a bright diagonal edge
  const pixels = [
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
  ];

  return (
    <div className="w-full flex items-center justify-center gap-4 sm:gap-6 text-white font-mono text-[10px]">
      <div className="space-y-1 text-center">
        <div className="text-white/60 text-[9px]">5×5 PIXEL GRID + 3×3 FILTER</div>
        <div className="grid grid-cols-5 gap-1 p-1.5 rounded-xl bg-white/6 border border-white/15">
          {pixels.map((row, r) =>
            row.map((val, c) => {
              const inside = r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3;
              return (
                <div
                  key={`${r}-${c}`}
                  className="w-6 h-6 rounded flex items-center justify-center transition-all"
                  style={{
                    backgroundColor: val ? '#34C759' : 'rgba(255,255,255,0.08)',
                    border: inside ? '2px solid #FFCC00' : '1px solid transparent',
                    color: val ? '#000' : '#fff',
                    fontWeight: val ? 700 : 400,
                  }}
                >
                  {val}
                </div>
              );
            })
          )}
        </div>
      </div>

      <span className="text-[#34C759] font-bold">→</span>

      <div className="space-y-1 text-center">
        <div className="text-[#34C759] text-[9px] font-bold">FEATURE MAP</div>
        <div className="grid grid-cols-3 gap-1 p-1.5 rounded-xl bg-white/6 border border-[#34C759]/45">
          {Array.from({ length: 9 }).map((_, i) => {
            const rr = Math.floor(i / 3);
            const cc = i % 3;
            const diagHit = rr === cc;
            const isNow = i === pos;
            return (
              <div
                key={i}
                className="w-7 h-7 rounded flex items-center justify-center transition-all"
                style={{
                  backgroundColor: diagHit ? 'rgba(52,199,89,0.45)' : 'rgba(255,255,255,0.08)',
                  border: isNow ? '2px solid #FFCC00' : '1px solid transparent',
                  fontWeight: diagHit ? 700 : 400,
                }}
              >
                {diagHit ? '3' : '0'}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function OverfitVsDropoutInteractive() {
  const [dropoutOn, setDropoutOn] = useState(true);
  const pts = [
    [40, 82],
    [85, 68],
    [130, 50],
    [175, 58],
    [220, 38],
    [265, 32],
    [310, 22],
  ];

  return (
    <div className="w-full space-y-2.5 text-white font-mono">
      <svg viewBox="0 0 350 105" className="w-full max-w-md mx-auto">
        <motion.path
          d={
            dropoutOn
              ? 'M 30 88 Q 175 52, 325 18'
              : 'M 30 92 L 40 82 L 85 68 L 130 50 L 175 58 L 220 38 L 265 32 L 310 22 L 330 40'
          }
          fill="none"
          stroke={dropoutOn ? '#30D158' : '#FF453A'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {pts.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="4.5" fill="#FFCC00" />
        ))}
        <text x="16" y="18" fill={dropoutOn ? '#30D158' : '#FF453A'} fontSize="10" fontWeight="700">
          {dropoutOn ? 'Dropout ON → Smooth Generalizer (Test: 93%)' : 'No Dropout → Jagged Memorizer (Test: 54%)'}
        </text>
      </svg>

      <div className="flex justify-center gap-2 text-[10px]">
        <button
          onClick={() => setDropoutOn(false)}
          className={`px-3 py-1 rounded-full cursor-pointer ${
            !dropoutOn ? 'bg-[#FF3B30] text-white font-bold' : 'bg-white/10 text-white/70'
          }`}
        >
          Overfitting (Memorize)
        </button>
        <button
          onClick={() => setDropoutOn(true)}
          className={`px-3 py-1 rounded-full cursor-pointer ${
            dropoutOn ? 'bg-[#30D158] text-black font-bold' : 'bg-white/10 text-white/70'
          }`}
        >
          Dropout ON (Generalize)
        </button>
      </div>
    </div>
  );
}

function SoftmaxInteractive() {
  const [temp, setTemp] = useState(1.0);
  const items = [
    { label: '🐶 Dog', logit: 4.2, col: '#0A84FF' },
    { label: '🐺 Wolf', logit: 2.9, col: '#AF52DE' },
    { label: '🐱 Cat', logit: 1.6, col: '#FF9F0A' },
    { label: '🍌 Banana', logit: 0.2, col: '#8E8E93' },
  ];
  const exps = items.map((it) => Math.exp(it.logit / temp));
  const sum = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map((e) => (e / sum) * 100);

  return (
    <div className="w-full space-y-2.5 text-white font-mono text-[10.5px]">
      <div className="space-y-1.5">
        {items.map((it, idx) => (
          <div key={it.label} className="flex items-center gap-2">
            <span className="w-20 shrink-0 text-[10px]">{it.label}</span>
            <div className="flex-1 h-4 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                animate={{ width: `${probs[idx].toFixed(1)}%` }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                className="h-full rounded-full"
                style={{ backgroundColor: it.col }}
              />
            </div>
            <span className="w-11 text-right font-bold">{probs[idx].toFixed(0)}%</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2.5 pt-1 text-[10px]">
        <span className="text-white/75">Temperature T = {temp.toFixed(1)}</span>
        <input
          type="range"
          min={0.2}
          max={2.6}
          step={0.1}
          value={temp}
          onChange={(e) => setTemp(parseFloat(e.target.value))}
          className="flex-1 accent-[#0A84FF] cursor-pointer"
        />
        <span className="text-[#5AC8FA]">
          {temp < 0.6 ? 'Sharp' : temp > 1.6 ? 'Creative' : 'Balanced'}
        </span>
      </div>
    </div>
  );
}

function SelfAttentionInteractive() {
  const [ending, setEnding] = useState<'bouncy' | 'sleepy'>('bouncy');
  const words = ['The', 'puppy', 'chased', 'ball', 'since', 'it', 'was', ending];
  const targetIdx = ending === 'bouncy' ? 3 : 1; // ball vs puppy

  return (
    <div className="w-full space-y-2.5 text-white font-mono">
      <svg viewBox="0 0 420 96" className="w-full max-w-md mx-auto">
        {words.map((w, i) => {
          const x = 30 + i * 52;
          const isIt = i === 5;
          const isTarget = i === targetIdx;
          return (
            <g key={`${w}-${i}`}>
              {isTarget && (
                <motion.path
                  key={ending}
                  d={`M ${30 + 5 * 52} 62 Q ${(30 + 5 * 52 + x) / 2} 8, ${x} 62`}
                  fill="none"
                  stroke="#30D158"
                  strokeWidth="3.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7 }}
                />
              )}
              <rect
                x={x - 23}
                y={62}
                width="46"
                height="24"
                rx="7"
                fill={isIt ? '#FF9F0A' : isTarget ? '#30D158' : 'rgba(255,255,255,0.12)'}
              />
              <text
                x={x}
                y={78}
                textAnchor="middle"
                fill={isTarget ? '#000' : '#fff'}
                fontSize="9.5"
                fontWeight={isIt || isTarget ? '700' : '400'}
              >
                {w}
              </text>
            </g>
          );
        })}
        <text x="118" y="16" fill="#30D158" fontSize="10" fontWeight="700">
          &ldquo;it&rdquo; snaps to &ldquo;{words[targetIdx]}&rdquo;!
        </text>
      </svg>

      <div className="flex justify-center">
        <button
          onClick={() => setEnding((e) => (e === 'bouncy' ? 'sleepy' : 'bouncy'))}
          className="px-3.5 py-1 rounded-full text-[10px] font-bold bg-[#AF52DE] text-white hover:opacity-90 transition cursor-pointer"
        >
          Flip last word: &ldquo;{ending}&rdquo; → &ldquo;{ending === 'bouncy' ? 'sleepy' : 'bouncy'}&rdquo;
        </button>
      </div>
    </div>
  );
}
