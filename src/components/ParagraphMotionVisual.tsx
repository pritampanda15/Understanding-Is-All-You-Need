import { motion } from 'motion/react';
import { Play, Pause, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface ParagraphMotionVisualProps {
  paragraphId: string;
  accentHex: string;
  keyFactPill: string;
}

export function ParagraphMotionVisual({
  paragraphId,
  accentHex,
  keyFactPill,
}: ParagraphMotionVisualProps) {
  const [paused, setPaused] = useState(false);

  const animPlayState = paused ? 'paused' : 'running';

  return (
    <div
      className="relative rounded-2xl overflow-hidden border transition-all"
      style={{
        borderColor: `${accentHex}38`,
        background: `linear-gradient(145deg, #0D0D12 0%, #14141B 100%)`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), 0 8px 28px -14px ${accentHex}55`,
      }}
    >
      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${accentHex}66, transparent 68%)`,
        }}
      />

      {/* Minimal Header */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-1 text-[10px] font-mono text-white/70">
        <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: accentHex }}
          />
          Live Visual Motion · {keyFactPill}
        </span>
        <button
          onClick={() => setPaused((p) => !p)}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white/85 transition cursor-pointer"
          aria-label={paused ? 'Resume animation' : 'Pause animation'}
        >
          {paused ? <Play className="w-2.5 h-2.5" /> : <Pause className="w-2.5 h-2.5" />}
          <span>{paused ? 'Play' : 'Live'}</span>
        </button>
      </div>

      {/* Motion Stage */}
      <div
        className="relative z-10 min-h-[168px] sm:min-h-[188px] px-4 sm:px-8 py-4 flex items-center justify-center"
        style={{ animationPlayState: animPlayState }}
      >
        {!paused ? (
          <VisualScene id={paragraphId} accentHex={accentHex} />
        ) : (
          <div className="flex flex-col items-center gap-2 text-white/60 text-xs font-mono">
            <Sparkles className="w-5 h-5" style={{ color: accentHex }} />
            <span>Motion paused — click Play to resume live diagram</span>
          </div>
        )}
      </div>
    </div>
  );
}

function VisualScene({ id, accentHex }: { id: string; accentHex: string }) {
  // ---------------- ALEXNET (6 paragraphs) ----------------
  if (id === 'alex-p1') {
    return (
      <div className="w-full max-w-2xl flex items-center justify-between gap-3 text-white">
        <div className="grid grid-cols-3 gap-1.5 shrink-0">
          {['🐶', '🚒', '🐆', '⛵', '🍄', '🦉'].map((e, i) => (
            <motion.div
              key={i}
              animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.2, delay: i * 0.22, repeat: Infinity }}
              className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-base"
            >
              {e}
            </motion.div>
          ))}
        </div>

        <div className="flex-1 flex items-center justify-center gap-1.5">
          {['Edges', 'Textures', 'Parts', 'Objects'].map((stage, i) => (
            <motion.div
              key={stage}
              animate={{ y: [0, -5, 0], borderColor: ['rgba(255,255,255,0.16)', accentHex, 'rgba(255,255,255,0.16)'] }}
              transition={{ duration: 2.4, delay: i * 0.35, repeat: Infinity }}
              className="flex-1 py-3 px-2 rounded-xl border bg-white/6 text-center"
            >
              <div className="text-[10px] font-mono text-white/55">L{i + 1}</div>
              <div className="text-[11px] font-semibold mt-0.5">{stage}</div>
            </motion.div>
          ))}
        </div>

        <motion.div
          animate={{ scale: [0.96, 1.05, 0.96] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="shrink-0 px-3.5 py-3 rounded-2xl text-center font-mono text-xs font-bold"
          style={{ backgroundColor: `${accentHex}30`, border: `1px solid ${accentHex}` }}
        >
          1,000
          <div className="text-[9px] font-normal opacity-80">Classes</div>
        </motion.div>
      </div>
    );
  }

  if (id === 'alex-p2') {
    return (
      <svg viewBox="0 0 460 140" className="w-full max-w-xl">
        <line x1="30" y1="108" x2="430" y2="108" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
        <line x1="215" y1="14" x2="215" y2="128" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
        <path
          d="M 45 124 C 155 124, 190 106, 215 74 C 240 42, 275 26, 405 26"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="2.5"
          strokeDasharray="6 5"
        />
        <text x="315" y="20" fill="rgba(255,255,255,0.48)" fontSize="10" fontFamily="monospace">
          tanh (slope → 0)
        </text>
        <motion.path
          d="M 45 108 L 215 108 L 395 16"
          fill="none"
          stroke={accentHex}
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 1, 1] }}
          transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 0.8 }}
        />
        <motion.circle
          cx={215}
          cy={108}
          r="6"
          fill="#FFCC00"
          animate={{ cx: [215, 395], cy: [108, 16] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
        />
        <text x="242" y="96" fill="#FF9F0A" fontSize="12" fontWeight="700" fontFamily="monospace">
          ReLU: slope = 1 (6× faster!)
        </text>
      </svg>
    );
  }

  if (id === 'alex-p3') {
    return (
      <div className="w-full max-w-xl flex flex-col gap-3 text-white font-mono text-xs">
        {[
          { name: 'GPU 0 · GTX 580 (3GB)', role: 'Color-Agnostic Edges', col: '#FF6B00' },
          { name: 'GPU 1 · GTX 580 (3GB)', role: 'Chromatic Blobs', col: '#0A84FF' },
        ].map((gpu, lane) => (
          <div
            key={gpu.name}
            className="rounded-xl px-3.5 py-2.5 bg-white/6 border border-white/12 flex items-center justify-between gap-3"
          >
            <div>
              <div className="font-semibold text-[11px]" style={{ color: gpu.col }}>
                {gpu.name}
              </div>
              <div className="text-[10px] text-white/55">{gpu.role}</div>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((l) => (
                <motion.div
                  key={l}
                  animate={{
                    scale: l === 3 ? [1, 1.2, 1] : [0.9, 1.05, 0.9],
                    opacity: [0.45, 1, 0.45],
                  }}
                  transition={{ duration: 1.7, delay: l * 0.18 + lane * 0.1, repeat: Infinity }}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold"
                  style={{
                    backgroundColor: l === 3 ? '#FFCC00' : gpu.col,
                    color: l === 3 ? '#000' : '#fff',
                  }}
                >
                  C{l}
                </motion.div>
              ))}
            </div>
          </div>
        ))}
        <div className="text-center text-[10px] text-[#FFCC00]">
          ⇅ Cross-GPU Communication Only at C3 &amp; FC Layers (Emergent Specialization)
        </div>
      </div>
    );
  }

  if (id === 'alex-p4') {
    const layers = [
      { label: 'Conv1', h: 78, col: '#FF6B00' },
      { label: 'Conv2', h: 66, col: '#FF7D1A' },
      { label: 'Conv3', h: 56, col: '#FF9033' },
      { label: 'Conv4', h: 50, col: '#FFA24D' },
      { label: 'Conv5', h: 42, col: '#FFB366' },
      { label: 'FC6', h: 72, col: '#0A84FF' },
      { label: 'FC7', h: 72, col: '#30D158' },
      { label: '1000', h: 48, col: '#AF52DE' },
    ];
    return (
      <div className="w-full max-w-xl flex items-end justify-center gap-2 sm:gap-3 h-32 text-white font-mono">
        {layers.map((l, i) => (
          <div key={l.label} className="flex flex-col items-center gap-1.5">
            <motion.div
              animate={{ height: [l.h * 0.84, l.h, l.h * 0.84], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.2, delay: i * 0.16, repeat: Infinity }}
              className="w-8 sm:w-10 rounded-xl shadow-md"
              style={{ backgroundColor: l.col }}
            />
            <span className="text-[9px] text-white/75">{l.label}</span>
          </div>
        ))}
      </div>
    );
  }

  if (id === 'alex-p5') {
    return (
      <div className="w-full max-w-xl flex items-center justify-between gap-6 text-white">
        <div className="space-y-1.5 text-center">
          <motion.div
            animate={{ rotate: [-6, 6, -6], scale: [0.95, 1.06, 0.95] }}
            transition={{ duration: 2.4, repeat: Infinity }}
            className="w-20 h-20 rounded-2xl border border-[#FF9F0A]/60 bg-gradient-to-br from-[#FF6B00]/40 to-[#AF52DE]/40 flex items-center justify-center text-2xl mx-auto"
          >
            🐱
          </motion.div>
          <div className="text-[10px] font-mono text-white/70">2,048× Crop &amp; Tint</div>
        </div>

        <div className="flex-1 space-y-2">
          <div className="grid grid-cols-8 gap-2 max-w-[270px] mx-auto">
            {Array.from({ length: 16 }).map((_, i) => {
              const odd = (i * 5) % 2 === 0;
              return (
                <motion.div
                  key={i}
                  animate={{
                    opacity: odd ? [1, 0.12, 0.12, 1] : [0.15, 1, 1, 0.15],
                    scale: odd ? [1, 0.65, 0.65, 1] : [0.65, 1, 1, 0.65],
                  }}
                  transition={{ duration: 2.2, delay: (i % 4) * 0.2, repeat: Infinity }}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-mono"
                  style={{ backgroundColor: accentHex }}
                >
                  {odd ? '0' : '1'}
                </motion.div>
              );
            })}
          </div>
          <div className="text-center text-[10px] font-mono text-[#FF9F0A]">
            Stochastic Dropout (p = 0.5) Breaks Co-Adaptation
          </div>
        </div>
      </div>
    );
  }

  if (id === 'alex-p6') {
    return (
      <div className="w-full max-w-lg space-y-3.5 text-white font-mono text-xs">
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-white/65">
            <span>2012 Runner-Up (Hand-Engineered SIFT)</span>
            <span>26.2% Error</span>
          </div>
          <div className="h-5 rounded-full bg-white/10 p-0.5 overflow-hidden">
            <motion.div
              animate={{ width: ['0%', '86%', '86%'] }}
              transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.5 }}
              className="h-full rounded-full bg-white/35"
            />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-[#FF9F0A] font-bold">
            <span>AlexNet (Deep 8-Layer CNN)</span>
            <span>15.3% Error (−10.9 pts!)</span>
          </div>
          <div className="h-5 rounded-full bg-white/10 p-0.5 overflow-hidden">
            <motion.div
              animate={{ width: ['0%', '50%', '50%'] }}
              transition={{ duration: 2.6, delay: 0.2, repeat: Infinity, repeatDelay: 1.5 }}
              className="h-full rounded-full bg-gradient-to-r from-[#FF6B00] to-[#FF9F0A]"
            />
          </div>
        </div>
      </div>
    );
  }

  // ---------------- RESNET (6 paragraphs) ----------------
  if (id === 'res-p1') {
    return (
      <svg viewBox="0 0 440 135" className="w-full max-w-xl">
        <text x="20" y="18" fill="rgba(255,255,255,0.65)" fontSize="10" fontFamily="monospace">
          TRAINING ERROR (Plain Net — No Skip)
        </text>
        <motion.path
          d="M 35 35 Q 150 98, 400 112"
          fill="none"
          stroke="#30D158"
          strokeWidth="3.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 1, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1 }}
        />
        <text x="275" y="126" fill="#30D158" fontSize="10" fontFamily="monospace">
          20-Layer (Lower Error)
        </text>
        <motion.path
          d="M 35 30 Q 155 68, 400 76"
          fill="none"
          stroke="#FF453A"
          strokeWidth="3.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 1, 1] }}
          transition={{ duration: 2.4, delay: 0.25, repeat: Infinity, repeatDelay: 1 }}
        />
        <text x="240" y="64" fill="#FF453A" fontSize="10" fontWeight="700" fontFamily="monospace">
          56-Layer (HIGHER Train Error!)
        </text>
      </svg>
    );
  }

  if (id === 'res-p2' || id === 'res-p3') {
    return (
      <svg viewBox="0 0 460 140" className="w-full max-w-xl">
        <text x="22" y="92" fill="white" fontSize="14" fontWeight="700" fontFamily="monospace">
          x
        </text>
        <line x1="40" y1="88" x2="122" y2="88" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
        <rect
          x="122"
          y="62"
          width="156"
          height="52"
          rx="14"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="2"
        />
        <text x="150" y="93" fill="white" fontSize="12" fontFamily="monospace">
          Residual F(x)
        </text>
        <line x1="278" y1="88" x2="334" y2="88" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
        <motion.path
          d="M 78 88 C 78 16, 352 16, 352 70"
          fill="none"
          stroke="#30D158"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 1, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 0.8 }}
        />
        <motion.circle
          cx={78}
          cy={88}
          r="5.5"
          fill="#5AC8FA"
          animate={{ cx: [78, 215, 352], cy: [88, 34, 70] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <text x="148" y="24" fill="#30D158" fontSize="11" fontWeight="700" fontFamily="monospace">
          {id === 'res-p2' ? 'Identity Bypass (+ x)' : 'Zero Extra Parameters'}
        </text>
        <circle cx="352" cy="88" r="16" fill="#0071E3" />
        <text x="346" y="94" fill="white" fontSize="16" fontWeight="700">
          +
        </text>
        <text x="380" y="93" fill="#5AC8FA" fontSize="13" fontWeight="700" fontFamily="monospace">
          F(x)+x
        </text>
      </svg>
    );
  }

  if (id === 'res-p4') {
    return (
      <div className="w-full max-w-lg flex items-center justify-between gap-2 text-white font-mono text-xs">
        {[
          { label: '256 ch', sub: 'Input', h: 86, col: '#0071E3' },
          { label: '1×1 → 64', sub: 'Compress', h: 42, col: '#34C759' },
          { label: '3×3 @ 64', sub: 'Cheap Conv', h: 42, col: '#30D158' },
          { label: '1×1 → 256', sub: 'Expand', h: 86, col: '#0071E3' },
        ].map((b, i) => (
          <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5">
            <motion.div
              animate={{ scaleY: [0.92, 1.06, 0.92] }}
              transition={{ duration: 2, delay: i * 0.25, repeat: Infinity }}
              className="w-full rounded-2xl flex items-center justify-center font-bold text-[11px]"
              style={{ height: b.h, backgroundColor: `${b.col}45`, border: `1.5px solid ${b.col}` }}
            >
              {b.label}
            </motion.div>
            <span className="text-[10px] text-white/65">{b.sub}</span>
          </div>
        ))}
      </div>
    );
  }

  if (id === 'res-p5') {
    return (
      <div className="w-full max-w-lg space-y-3 text-white font-mono text-[10px]">
        <div className="space-y-1">
          <div className="text-[#FF453A]">Plain 152L Gradient → Vanishes Before Layer 1</div>
          <div className="flex gap-1">
            {Array.from({ length: 14 }).map((_, i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.1, Math.pow(0.75, 13 - i), 0.1] }}
                transition={{ duration: 2, delay: (13 - i) * 0.09, repeat: Infinity }}
                className="flex-1 h-6 rounded-md bg-[#FF3B30]"
              />
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-[#30D158]">ResNet-152 (+ x) → 100% Intact Gradient · 3.57% Top-5 Error</div>
          <div className="flex gap-1">
            {Array.from({ length: 14 }).map((_, i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
                transition={{ duration: 1.6, delay: (13 - i) * 0.07, repeat: Infinity }}
                className="flex-1 h-6 rounded-md bg-gradient-to-t from-[#0071E3] to-[#30D158]"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (id === 'res-p6') {
    return (
      <div className="w-full max-w-xl flex flex-col items-center gap-3 text-white font-mono">
        <motion.div
          animate={{ boxShadow: ['0 0 0px #0071E3', '0 0 24px #34C759', '0 0 0px #0071E3'] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="px-5 py-2 rounded-full bg-[#0071E3] text-xs font-bold"
        >
          x ← x + Layer(x) · Universal Residual Stream
        </motion.div>
        <div className="flex flex-wrap justify-center gap-2 text-[11px]">
          {['Transformers', 'GPT / Claude / Gemini', 'AlphaFold', 'Stable Diffusion', 'Faster R-CNN'].map(
            (m, i) => (
              <motion.span
                key={m}
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }}
                className="px-3 py-1 rounded-xl bg-white/10 border border-white/15"
              >
                {m}
              </motion.span>
            )
          )}
        </div>
      </div>
    );
  }

  // ---------------- ATTENTION (6 paragraphs) ----------------
  if (id === 'attn-p1') {
    return (
      <div className="w-full max-w-xl space-y-3 text-white font-mono text-[10px]">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[#FF453A] w-24 shrink-0">Old RNN O(n):</span>
          <div className="flex-1 flex items-center gap-1.5">
            {['The', 'cat', 'sat', '…', 'it'].map((w, i) => (
              <motion.div
                key={w}
                animate={{ opacity: [0.25, 1, 0.25] }}
                transition={{ duration: 2.4, delay: i * 0.4, repeat: Infinity }}
                className="flex-1 py-1.5 rounded-lg bg-[#FF3B30]/25 border border-[#FF3B30]/50 text-center"
              >
                {w}
              </motion.div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[#30D158] w-24 shrink-0">Attn O(1):</span>
          <div className="flex-1 flex items-center gap-1.5">
            {['The', 'cat', 'sat', '…', 'it'].map((w) => (
              <motion.div
                key={w}
                animate={{ scale: [0.95, 1.05, 0.95], borderColor: ['#AF52DE', '#30D158', '#AF52DE'] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="flex-1 py-1.5 rounded-lg bg-[#AF52DE]/30 border text-center font-bold"
              >
                {w}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (id === 'attn-p2') {
    return (
      <div className="w-full max-w-xl flex items-center justify-center gap-4 text-white font-mono text-[11px]">
        <div className="rounded-2xl p-3 bg-white/8 border border-[#AF52DE]/50 space-y-1.5 w-44">
          <div className="text-[10px] text-[#BF5AF2] font-bold">ENCODER × 6</div>
          <motion.div
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="px-2.5 py-1.5 rounded-lg bg-[#AF52DE]/30 text-center"
          >
            Self-Attn + x
          </motion.div>
          <div className="px-2.5 py-1.5 rounded-lg bg-white/10 text-center">FFN + x</div>
        </div>
        <motion.div
          animate={{ x: [0, 6, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="text-[#30D158] font-bold text-base"
        >
          ══►
        </motion.div>
        <div className="rounded-2xl p-3 bg-white/8 border border-[#30D158]/50 space-y-1.5 w-44">
          <div className="text-[10px] text-[#30D158] font-bold">DECODER × 6</div>
          <motion.div
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.8, delay: 0.4, repeat: Infinity }}
            className="px-2.5 py-1.5 rounded-lg bg-[#30D158]/25 text-center"
          >
            Masked Attn + x
          </motion.div>
          <div className="px-2.5 py-1.5 rounded-lg bg-white/10 text-center">Cross-Attn + FFN</div>
        </div>
      </div>
    );
  }

  if (id === 'attn-p3') {
    return (
      <svg viewBox="0 0 460 135" className="w-full max-w-xl">
        {['The', 'animal', 'cross', 'street', 'because', 'it', 'tired'].map((w, i) => {
          const x = 42 + i * 62;
          const isFocus = i === 5;
          const isStrong = i === 1;
          return (
            <g key={w}>
              {i !== 5 && (
                <motion.path
                  d={`M ${42 + 5 * 62} 96 Q ${(42 + 5 * 62 + x) / 2} ${isStrong ? 12 : 62}, ${x} 96`}
                  fill="none"
                  stroke={isStrong ? '#30D158' : i === 6 ? '#AF52DE' : 'rgba(255,255,255,0.16)'}
                  strokeWidth={isStrong ? 4 : i === 6 ? 2.5 : 1}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: [0, 1, 1] }}
                  transition={{ duration: 2.2, delay: i * 0.08, repeat: Infinity, repeatDelay: 0.8 }}
                />
              )}
              <rect
                x={x - 24}
                y={96}
                width="48"
                height="26"
                rx="8"
                fill={isFocus ? '#FF9F0A' : isStrong ? '#30D158' : 'rgba(255,255,255,0.12)'}
              />
              <text x={x} y={113} textAnchor="middle" fill="white" fontSize="10.5" fontFamily="monospace">
                {w}
              </text>
            </g>
          );
        })}
        <text x="128" y="18" fill="#30D158" fontSize="11" fontFamily="monospace" fontWeight="700">
          Q(&ldquo;it&rdquo;) · K(&ldquo;animal&rdquo;) / √d_k = 79%
        </text>
      </svg>
    );
  }

  if (id === 'attn-p4') {
    return (
      <div className="w-full max-w-xl grid grid-cols-4 gap-2 text-white font-mono text-[10px]">
        {['H1 Coref', 'H2 Syntax', 'H3 Verbs', 'H4 Local', 'H5 Clause', 'H6 Tense', 'H7 Entity', 'H8 Scope'].map(
          (h, i) => (
            <motion.div
              key={h}
              animate={{ y: [0, -4, 0], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2, delay: i * 0.14, repeat: Infinity }}
              className="rounded-xl py-2 px-2 bg-white/8 border border-white/15 text-center"
            >
              <span
                className="inline-block w-2 h-2 rounded-full mr-1"
                style={{ backgroundColor: `hsl(${265 + i * 16}, 82%, 65%)` }}
              />
              {h}
            </motion.div>
          )
        )}
      </div>
    );
  }

  if (id === 'attn-p5') {
    return (
      <svg viewBox="0 0 460 130" className="w-full max-w-xl">
        {[
          { freq: 1, col: '#AF52DE', y0: 42 },
          { freq: 2.3, col: '#5AC8FA', y0: 70 },
          { freq: 4.5, col: '#30D158', y0: 98 },
        ].map((w, idx) => {
          const pts: string[] = [];
          for (let x = 25; x <= 435; x += 6) {
            const y = w.y0 + Math.sin(((x - 25) / 410) * Math.PI * 2 * w.freq) * 14;
            pts.push(`${x === 25 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
          }
          return (
            <motion.path
              key={idx}
              d={pts.join(' ')}
              fill="none"
              stroke={w.col}
              strokeWidth="2.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: [0, 1, 1] }}
              transition={{ duration: 2.4, delay: idx * 0.25, repeat: Infinity, repeatDelay: 0.7 }}
            />
          );
        })}
        <text x="115" y="18" fill="rgba(255,255,255,0.75)" fontSize="10.5" fontFamily="monospace">
          Multi-Frequency Sine/Cosine Position Fingerprints
        </text>
      </svg>
    );
  }

  if (id === 'attn-p6') {
    return (
      <div className="w-full max-w-xl flex flex-col items-center gap-3 text-white font-mono">
        <motion.div
          animate={{ scale: [0.97, 1.04, 0.97] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="px-5 py-2 rounded-full bg-gradient-to-r from-[#AF52DE] to-[#5856D6] text-xs font-bold"
        >
          28.4 BLEU · 3.5 Days on 8× P100 GPUs
        </motion.div>
        <div className="flex flex-wrap justify-center gap-2 text-[10.5px]">
          {['BERT', 'GPT-3/4', 'Gemini', 'Claude', 'ViT', 'AlphaFold 2/3'].map((d, i) => (
            <motion.span
              key={d}
              animate={{ opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 1.8, delay: i * 0.18, repeat: Infinity }}
              className="px-3 py-1 rounded-full bg-white/10 border border-white/15"
            >
              {d}
            </motion.span>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- GPT-3 (6 paragraphs) ----------------
  if (id === 'gpt-p1') {
    return (
      <div className="w-full max-w-lg rounded-2xl bg-black/50 border border-[#10A37F]/45 p-3.5 font-mono text-[11px] text-white space-y-1.5">
        <div className="flex justify-between text-[10px] text-[#30D158]">
          <span>IN-CONTEXT PROMPT</span>
          <span className="px-2 py-0.5 rounded bg-[#10A37F]/25">WEIGHTS FROZEN (∇θ = 0)</span>
        </div>
        <div className="text-white/65">sea otter =&gt; loutre de mer</div>
        <div className="text-white/65">plush girafe =&gt; girafe peluche</div>
        <motion.div
          animate={{ opacity: [0.3, 1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-[#30D158] font-bold"
        >
          cheese =&gt; fromage ✓ (Learned inside forward pass!)
        </motion.div>
      </div>
    );
  }

  if (id === 'gpt-p2') {
    const bars = [
      { n: '125M', h: 18 },
      { n: '350M', h: 28 },
      { n: '760M', h: 38 },
      { n: '1.3B', h: 50 },
      { n: '2.7B', h: 64 },
      { n: '6.7B', h: 78 },
      { n: '13B', h: 94 },
      { n: '175B', h: 118 },
    ];
    return (
      <div className="w-full max-w-lg flex items-end justify-center gap-2 h-32 text-white font-mono">
        {bars.map((b, i) => (
          <div key={b.n} className="flex flex-col items-center gap-1">
            <motion.div
              animate={{ height: [b.h * 0.78, b.h, b.h * 0.78] }}
              transition={{ duration: 2.4, delay: i * 0.14, repeat: Infinity }}
              className="w-7 sm:w-8 rounded-t-lg"
              style={{
                background:
                  i === 7 ? 'linear-gradient(180deg,#30D158,#10A37F)' : 'rgba(16,163,127,0.38)',
              }}
            />
            <span className="text-[9px] text-white/70">{b.n}</span>
          </div>
        ))}
      </div>
    );
  }

  if (id === 'gpt-p3') {
    return (
      <div className="w-full max-w-xl flex items-center justify-between gap-2 text-white font-mono text-[10.5px]">
        <div className="px-3 py-3 rounded-xl bg-white/10 border border-white/15 text-center">
          <div className="font-bold text-white/75">45 TB</div>
          <div className="text-[9px] text-white/50">Raw Web</div>
        </div>
        <motion.span animate={{ x: [0, 5, 0] }} transition={{ duration: 1.2, repeat: Infinity }} className="text-[#30D158]">
          →
        </motion.span>
        <div className="px-3 py-3 rounded-xl bg-[#10A37F]/25 border border-[#10A37F]/50 text-center">
          <div className="font-bold text-[#30D158]">Filter + Dedup</div>
          <div className="text-[9px] text-white/70">570 GB Clean</div>
        </div>
        <motion.span animate={{ x: [0, 5, 0] }} transition={{ duration: 1.2, delay: 0.2, repeat: Infinity }} className="text-[#30D158]">
          →
        </motion.span>
        <div className="px-3 py-3 rounded-xl bg-[#30D158]/25 border border-[#30D158] text-center">
          <div className="font-bold text-white">300B Tokens</div>
          <div className="text-[9px] text-[#30D158]">Books &amp; Wiki 3×</div>
        </div>
      </div>
    );
  }

  if (id === 'gpt-p4') {
    return (
      <svg viewBox="0 0 440 130" className="w-full max-w-xl">
        <text x="20" y="18" fill="rgba(255,255,255,0.65)" fontSize="10" fontFamily="monospace">
          Few-Shot Emergent Takeoff (Anagrams &amp; 3-Digit Math)
        </text>
        <motion.path
          d="M 35 108 L 155 106 L 245 102 L 310 85 L 395 22"
          fill="none"
          stroke="#30D158"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 1, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 0.9 }}
        />
        <motion.circle
          cx="395"
          cy="22"
          r="7"
          fill="#30D158"
          animate={{ scale: [1, 1.45, 1] }}
          transition={{ duration: 1.3, repeat: Infinity }}
        />
        <text x="302" y="20" fill="#30D158" fontSize="11" fontWeight="700" fontFamily="monospace">
          175B Ignition!
        </text>
      </svg>
    );
  }

  if (id === 'gpt-p5') {
    return (
      <div className="w-full max-w-lg flex items-center justify-around gap-4 text-white font-mono text-xs">
        <motion.div
          animate={{ scale: [0.95, 1.04, 0.95] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="px-4 py-3 rounded-2xl bg-white/8 border border-white/15 text-center"
        >
          <div className="text-[#FF9F0A] font-bold">13-Gram Scan</div>
          <div className="text-[10px] text-white/60">Flag Web Overlap</div>
        </motion.div>
        <span className="text-[#30D158] font-bold">══►</span>
        <div className="px-4 py-3 rounded-2xl bg-[#30D158]/20 border border-[#30D158] text-center">
          <div className="text-[#30D158] font-bold">Clean = Full Score</div>
          <div className="text-[10px] text-white/80">True Generalization ✓</div>
        </div>
      </div>
    );
  }

  if (id === 'gpt-p6') {
    return (
      <div className="w-full max-w-lg grid grid-cols-2 gap-3 font-mono text-[11px] text-white">
        <div className="rounded-xl p-3 bg-[#FF3B30]/15 border border-[#FF3B30]/45">
          <div className="text-[#FF453A] font-bold text-[10px] mb-1">RAW NEXT-TOKEN OBJECTIVE</div>
          <div className="text-white/80">Predicts web habits, bias, &amp; homework lists equally.</div>
        </div>
        <motion.div
          animate={{ borderColor: ['rgba(48,209,88,0.35)', '#30D158', 'rgba(48,209,88,0.35)'] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="rounded-xl p-3 bg-[#30D158]/15 border"
        >
          <div className="text-[#30D158] font-bold text-[10px] mb-1">WHAT HUMANS NEED</div>
          <div className="text-white/85">Helpful, Honest, Harmless → Enter Paper #5 (RLHF)!</div>
        </motion.div>
      </div>
    );
  }

  // ---------------- INSTRUCTGPT (6 paragraphs) ----------------
  if (id === 'rlhf-p1') {
    return (
      <div className="w-full max-w-lg space-y-2.5 text-white font-mono text-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="w-36 text-white/65 text-[11px]">Raw GPT-3 (175B)</span>
          <div className="flex-1 h-5 rounded-full bg-white/10 overflow-hidden p-0.5">
            <div className="h-full w-[32%] rounded-full bg-white/35" />
          </div>
          <span className="w-10 text-right text-white/65">15%</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="w-36 text-[#FF2D55] font-bold text-[11px]">InstructGPT (1.3B!)</span>
          <div className="flex-1 h-5 rounded-full bg-white/10 overflow-hidden p-0.5">
            <motion.div
              animate={{ width: ['15%', '85%', '85%'] }}
              transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.2 }}
              className="h-full rounded-full bg-gradient-to-r from-[#FF2D55] to-[#FF9F0A]"
            />
          </div>
          <span className="w-10 text-right text-[#30D158] font-bold">Win!</span>
        </div>
      </div>
    );
  }

  if (id === 'rlhf-p2') {
    return (
      <div className="w-full max-w-lg flex items-center justify-center gap-3 text-white font-mono text-xs">
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-center"
        >
          <div className="font-bold">13,000 Demos</div>
          <div className="text-[9px] text-white/60">~40 Human Labelers</div>
        </motion.div>
        <motion.span animate={{ x: [0, 6, 0] }} transition={{ duration: 1.2, repeat: Infinity }} className="text-[#FF2D55] font-bold">
          ══►
        </motion.span>
        <div className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF2D55] to-[#FF9F0A] font-bold">
          π^SFT Assistant
        </div>
      </div>
    );
  }

  if (id === 'rlhf-p3') {
    return (
      <div className="w-full max-w-lg flex items-center justify-center gap-2.5 text-white font-mono text-xs">
        {[
          { k: 'D', r: '#1', c: '#30D158' },
          { k: 'B', r: '#2', c: '#0A84FF' },
          { k: 'A', r: '#3', c: '#FF9F0A' },
          { k: 'C', r: '#4', c: '#FF3B30' },
        ].map((item, i) => (
          <motion.div
            key={item.k}
            animate={{ y: [0, -6 + i * 2, 0] }}
            transition={{ duration: 2, delay: i * 0.16, repeat: Infinity }}
            className="w-16 py-2.5 rounded-xl bg-white/8 border text-center"
            style={{ borderColor: item.c }}
          >
            <div className="font-bold" style={{ color: item.c }}>
              {item.k}
            </div>
            <div className="text-[9px] text-white/65">{item.r} Rank</div>
          </motion.div>
        ))}
        <span className="text-white/50">→</span>
        <div className="px-3 py-2.5 rounded-xl bg-[#FF2D55]/25 border border-[#FF2D55] text-[10px] font-bold">
          6B Judge r_θ
        </div>
      </div>
    );
  }

  if (id === 'rlhf-p4') {
    return (
      <div className="w-full max-w-lg flex items-center justify-center gap-3 text-white font-mono text-xs">
        <div className="px-3 py-2 rounded-full bg-[#0A84FF]/25 border border-[#0A84FF]">π^SFT</div>
        <motion.div
          animate={{ scaleX: [0.85, 1.15, 0.85] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="px-3 py-1 rounded-full bg-[#FF9F0A]/25 text-[#FF9F0A] text-[10px]"
        >
          ━━ KL Tether (β) ━━
        </motion.div>
        <motion.div
          animate={{ scale: [0.96, 1.06, 0.96] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="px-3.5 py-2 rounded-full bg-[#30D158]/25 border border-[#30D158] font-bold"
        >
          π^RL (PPO-ptx)
        </motion.div>
      </div>
    );
  }

  if (id === 'rlhf-p5') {
    return (
      <div className="w-full max-w-lg grid grid-cols-3 gap-2.5 text-center text-white font-mono">
        {[
          { v: '85%', l: 'Human Win Rate', c: '#30D158' },
          { v: '41%→21%', l: 'Hallucinations', c: '#FF9F0A' },
          { v: 'Code+FR', l: 'Zero-Shot Transfer', c: '#5AC8FA' },
        ].map((m, i) => (
          <motion.div
            key={m.l}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.1, delay: i * 0.25, repeat: Infinity }}
            className="rounded-xl py-3 px-2 bg-white/8 border border-white/15"
          >
            <div className="text-base font-bold" style={{ color: m.c }}>
              {m.v}
            </div>
            <div className="text-[9.5px] text-white/70 mt-0.5">{m.l}</div>
          </motion.div>
        ))}
      </div>
    );
  }

  // rlhf-p6 default
  return (
    <div className="w-full max-w-lg flex items-center justify-center gap-3 text-white font-mono text-xs">
      {['Helpful', 'Honest', 'Harmless'].map((pillar, i) => (
        <motion.div
          key={pillar}
          animate={{ scale: [0.95, 1.07, 0.95] }}
          transition={{ duration: 2.2, delay: i * 0.3, repeat: Infinity }}
          className="flex-1 py-3 rounded-2xl text-center font-semibold border"
          style={{
            backgroundColor: `${accentHex}20`,
            borderColor: `${accentHex}88`,
          }}
        >
          {pillar}
        </motion.div>
      ))}
    </div>
  );
}
