import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  FileCode2,
  Film,
  Sparkles,
} from 'lucide-react';
import type { AudienceLevel, MotionShot, PaperData } from '../types/papers';
import { getCaptionTier } from '../data/levels';

interface OpenMotionStudioProps {
  paper: PaperData;
  level: AudienceLevel;
  springConfig: { stiffness: number; damping: number };
}

function ShotStage({ shot, accentHex }: { shot: MotionShot; accentHex: string }) {
  const vt = shot.visualType;

  return (
    <div className="relative w-full h-full flex items-center justify-center p-6 sm:p-10 select-none overflow-hidden">
      {/* Subtle Apple ambient spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${accentHex}45, transparent 68%)`,
        }}
      />

      {/* ALEXNET SHOTS */}
      {vt === 'alexnet-split' && (
        <div className="relative z-10 w-full max-w-xl flex items-center justify-between gap-4">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="w-24 h-24 rounded-2xl border border-white/20 bg-white/10 flex flex-col items-center justify-center text-white backdrop-blur"
          >
            <span className="text-[10px] font-mono opacity-70">INPUT</span>
            <span className="text-sm font-semibold">224×224×3</span>
          </motion.div>

          <div className="flex-1 flex flex-col gap-5">
            {['GPU 0 · GTX 580 (Edges)', 'GPU 1 · GTX 580 (Color)'].map((label, lane) => (
              <motion.div
                key={label}
                initial={{ x: -30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 + lane * 0.15, type: 'spring', stiffness: 260, damping: 24 }}
                className="relative rounded-2xl p-3 border border-white/15 bg-white/8 backdrop-blur flex items-center justify-between"
              >
                <span className="text-xs font-mono text-white/90">{label}</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((c) => (
                    <motion.div
                      key={c}
                      animate={{ opacity: [0.35, 1, 0.35], scale: [0.92, 1.08, 0.92] }}
                      transition={{ duration: 1.8, delay: c * 0.18 + lane * 0.1, repeat: Infinity }}
                      className="w-5 h-7 rounded-md"
                      style={{
                        backgroundColor: lane === 0 ? '#FF6B00' : '#0A84FF',
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {vt === 'alexnet-relu' && (
        <svg viewBox="0 0 420 200" className="relative z-10 w-full max-w-lg">
          <line x1="40" y1="150" x2="380" y2="150" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          <line x1="210" y1="20" x2="210" y2="180" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          {/* Classic saturating tanh (dashed gray) */}
          <path
            d="M 55 172 C 150 172, 185 150, 210 110 C 235 70, 270 48, 365 48"
            fill="none"
            stroke="rgba(255,255,255,0.32)"
            strokeWidth="2.5"
            strokeDasharray="6 5"
          />
          <text x="305" y="38" fill="rgba(255,255,255,0.45)" fontSize="11" fontFamily="monospace">
            tanh (saturates)
          </text>
          {/* Crisp animated ReLU ramp */}
          <motion.path
            d="M 55 150 L 210 150 L 360 28"
            fill="none"
            stroke="#FF6B00"
            strokeWidth="4.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.circle
            cx="360"
            cy="28"
            r="7"
            fill="#FF9F0A"
            initial={{ scale: 0 }}
            animate={{ scale: [1, 1.4, 1] }}
            transition={{ delay: 1.2, duration: 1.2, repeat: Infinity }}
          />
          <text x="245" y="130" fill="#FF9F0A" fontSize="13" fontWeight="600" fontFamily="monospace">
            ReLU: max(0, x) → 6× Faster
          </text>
        </svg>
      )}

      {vt === 'alexnet-dropout' && (
        <div className="relative z-10 grid grid-cols-8 gap-3 max-w-md">
          {Array.from({ length: 32 }).map((_, i) => {
            const dropCycle = (i * 7) % 3 === 0;
            return (
              <motion.div
                key={i}
                animate={{
                  opacity: dropCycle ? [1, 0.14, 0.14, 1] : [0.2, 1, 1, 0.2],
                  scale: dropCycle ? [1, 0.68, 0.68, 1] : [0.75, 1.08, 1.08, 0.75],
                }}
                transition={{ duration: 2.2, delay: (i % 5) * 0.15, repeat: Infinity }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/25 flex items-center justify-center text-[9px] font-mono text-white"
                style={{ backgroundColor: i % 2 === 0 ? '#FF6B00' : '#FF9F0A' }}
              >
                {dropCycle ? '0' : '1'}
              </motion.div>
            );
          })}
        </div>
      )}

      {vt === 'alexnet-score' && (
        <div className="relative z-10 w-full max-w-md space-y-5 text-white">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono opacity-75">
              <span>2012 Runner-Up (SIFT + Fisher Vectors)</span>
              <span>26.2% Error</span>
            </div>
            <div className="h-7 rounded-full bg-white/10 overflow-hidden p-1">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '88%' }}
                transition={{ duration: 1.1 }}
                className="h-full rounded-full bg-white/35"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-[#FF9F0A] font-semibold">
              <span>AlexNet (Deep 8-Layer CNN)</span>
              <span>15.3% Error (−10.9 pts!)</span>
            </div>
            <div className="h-7 rounded-full bg-white/10 overflow-hidden p-1">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '51%' }}
                transition={{ duration: 1.2, delay: 0.25 }}
                className="h-full rounded-full bg-gradient-to-r from-[#FF6B00] to-[#FF9F0A]"
              />
            </div>
          </div>
        </div>
      )}

      {/* RESNET SHOTS */}
      {vt === 'resnet-degradation' && (
        <svg viewBox="0 0 420 200" className="relative z-10 w-full max-w-lg">
          <text x="20" y="25" fill="rgba(255,255,255,0.65)" fontSize="11" fontFamily="monospace">
            Training Error (%) — Plain CNN (No Skip)
          </text>
          {/* 20-layer curve (lower = better!) */}
          <motion.path
            d="M 40 50 Q 140 135, 380 158"
            fill="none"
            stroke="#30D158"
            strokeWidth="3.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4 }}
          />
          <text x="265" y="175" fill="#30D158" fontSize="11" fontFamily="monospace">
            20-Layer Plain (Better!)
          </text>
          {/* 56-layer curve (higher = WORSE training error!) */}
          <motion.path
            d="M 40 42 Q 145 98, 380 112"
            fill="none"
            stroke="#FF3B30"
            strokeWidth="3.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: 0.3 }}
          />
          <text x="230" y="98" fill="#FF453A" fontSize="11" fontWeight="600" fontFamily="monospace">
            56-Layer Plain (WORSE!)
          </text>
        </svg>
      )}

      {vt === 'resnet-highway' && (
        <svg viewBox="0 0 440 190" className="relative z-10 w-full max-w-lg">
          {/* Input x */}
          <text x="24" y="118" fill="white" fontSize="15" fontFamily="monospace" fontWeight="700">
            x
          </text>
          <line x1="42" y1="114" x2="110" y2="114" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" />
          {/* Main Conv block */}
          <rect
            x="110"
            y="84"
            width="155"
            height="60"
            rx="14"
            fill="rgba(255,255,255,0.08)"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="2"
          />
          <text x="148" y="119" fill="white" fontSize="13" fontFamily="monospace">
            Conv → F(x)
          </text>
          <line x1="265" y1="114" x2="318" y2="114" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" />
          {/* Glowing Identity Skip Arc */}
          <motion.path
            d="M 75 114 C 75 26, 336 26, 336 96"
            fill="none"
            stroke="#30D158"
            strokeWidth="4.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          />
          <text x="150" y="34" fill="#30D158" fontSize="12" fontWeight="700" fontFamily="monospace">
            Identity Shortcut (+ x)
          </text>
          {/* Sum node */}
          <motion.circle
            cx="336"
            cy="114"
            r="18"
            fill="#0071E3"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
          <text x="330" y="120" fill="white" fontSize="18" fontWeight="700">
            +
          </text>
          <text x="366" y="119" fill="#5AC8FA" fontSize="14" fontWeight="700" fontFamily="monospace">
            F(x)+x
          </text>
        </svg>
      )}

      {vt === 'resnet-gradient' && (
        <div className="relative z-10 w-full max-w-lg space-y-5 text-white">
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-[#FF453A]">
              Plain 100-Layer Backprop (0.8¹⁰⁰ → 0.0000000002)
            </span>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.15, Math.pow(0.74, 11 - i), 0.15] }}
                  transition={{ duration: 2, delay: (11 - i) * 0.1, repeat: Infinity }}
                  className="flex-1 h-8 rounded-lg bg-[#FF3B30]"
                />
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-[#30D158]">
              ResNet Backprop Highway (1 + F′(x) → 100% Intact to Layer 1!)
            </span>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.4, 1, 0.4], y: [0, -4, 0] }}
                  transition={{ duration: 1.6, delay: (11 - i) * 0.08, repeat: Infinity }}
                  className="flex-1 h-8 rounded-lg bg-gradient-to-t from-[#0071E3] to-[#30D158]"
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {vt === 'resnet-scale' && (
        <div className="relative z-10 flex items-end justify-center gap-6 h-44 text-white">
          {[
            { name: 'AlexNet', layers: '8L', err: '15.3%', h: 36, col: '#FF6B00' },
            { name: 'VGG-19', layers: '19L', err: '7.3%', h: 64, col: '#8E8E93' },
            { name: 'Human', layers: 'Eye', err: '5.1%', h: 86, col: '#FF9F0A' },
            { name: 'ResNet-152', layers: '152L', err: '3.57%', h: 148, col: '#30D158' },
          ].map((item, idx) => (
            <div key={item.name} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-mono font-semibold" style={{ color: item.col }}>
                {item.err}
              </span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: item.h }}
                transition={{ delay: idx * 0.15, type: 'spring', stiffness: 220, damping: 20 }}
                className="w-16 rounded-t-2xl flex items-end justify-center pb-2 text-[10px] font-mono font-bold text-black/80"
                style={{ backgroundColor: item.col }}
              >
                {item.layers}
              </motion.div>
              <span className="text-[11px] opacity-80">{item.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* ATTENTION SHOTS */}
      {vt === 'attn-bottleneck' && (
        <div className="relative z-10 flex items-center gap-2 text-white">
          {['The', 'animal', 'did', 'not', 'cross', '…', 'it'].map((w, i) => (
            <div key={w} className="flex items-center gap-2">
              <motion.div
                animate={{ opacity: [0.25, 1, 0.3], scale: [0.95, 1.08, 0.95] }}
                transition={{ duration: 2.8, delay: i * 0.35, repeat: Infinity }}
                className="px-3 py-2 rounded-xl border border-white/20 bg-white/10 text-xs font-mono"
              >
                {w}
              </motion.div>
              {i < 6 && <span className="text-white/40 text-xs">→</span>}
            </div>
          ))}
        </div>
      )}

      {vt === 'attn-qkv' && (
        <svg viewBox="0 0 460 190" className="relative z-10 w-full max-w-lg">
          {['The', 'animal', 'cross', 'street', 'because', 'it', 'tired'].map((w, i) => {
            const x = 42 + i * 62;
            const isFocus = i === 5;
            const isTarget = i === 1 || i === 6;
            return (
              <g key={w}>
                {i !== 5 && (
                  <motion.path
                    d={`M ${42 + 5 * 62} 128 Q ${(42 + 5 * 62 + x) / 2} ${isTarget ? 22 : 85}, ${x} 128`}
                    fill="none"
                    stroke={i === 1 ? '#30D158' : i === 6 ? '#AF52DE' : 'rgba(255,255,255,0.14)'}
                    strokeWidth={i === 1 ? 4.5 : i === 6 ? 2.5 : 1}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.1, delay: i * 0.08 }}
                  />
                )}
                <rect
                  x={x - 24}
                  y={128}
                  width="48"
                  height="28"
                  rx="8"
                  fill={isFocus ? '#FF9F0A' : isTarget ? '#30D158' : 'rgba(255,255,255,0.12)'}
                />
                <text
                  x={x}
                  y={146}
                  textAnchor="middle"
                  fill="white"
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight={isFocus || isTarget ? '700' : '400'}
                >
                  {w}
                </text>
              </g>
            );
          })}
          <text x="150" y="24" fill="#30D158" fontSize="12" fontFamily="monospace" fontWeight="700">
            &ldquo;it&rdquo; → &ldquo;animal&rdquo; (82%) in O(1) hop
          </text>
        </svg>
      )}

      {vt === 'attn-heads' && (
        <div className="relative z-10 grid grid-cols-4 gap-2.5 max-w-md w-full">
          {[
            'H1 · Coref',
            'H2 · Syntax',
            'H3 · Verbs',
            'H4 · Local',
            'H5 · Long',
            'H6 · Tense',
            'H7 · Entities',
            'H8 · Clause',
          ].map((h, i) => (
            <motion.div
              key={h}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 280, damping: 22 }}
              className="rounded-xl p-3 border border-white/15 bg-white/10 text-center text-white"
            >
              <div
                className="w-2.5 h-2.5 rounded-full mx-auto mb-1.5"
                style={{ backgroundColor: `hsl(${265 + i * 14}, 80%, 65%)` }}
              />
              <div className="text-[11px] font-mono">{h}</div>
              <div className="text-[9px] opacity-60">64-dim</div>
            </motion.div>
          ))}
        </div>
      )}

      {vt === 'attn-parallel' && (
        <div className="relative z-10 flex flex-col items-center gap-4 text-white">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#AF52DE] to-[#5856D6] font-semibold text-sm shadow-lg"
          >
            Transformer (2017 · 28.4 BLEU · 3.5 Days)
          </motion.div>
          <div className="flex flex-wrap justify-center gap-2.5">
            {['GPT / ChatGPT', 'Gemini', 'Claude', 'BERT', 'ViT / Sora', 'AlphaFold 2/3'].map(
              (child, idx) => (
                <motion.span
                  key={child}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.25 + idx * 0.1, type: 'spring' }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-mono bg-white/12 border border-white/20"
                >
                  {child}
                </motion.span>
              )
            )}
          </div>
        </div>
      )}

      {/* GPT-3 SHOTS */}
      {vt === 'gpt3-scaling' && (
        <div className="relative z-10 flex items-end gap-3 h-44 text-white">
          {[
            { s: '125M', h: 24 },
            { s: '350M', h: 36 },
            { s: '1.3B', h: 52 },
            { s: '6.7B', h: 74 },
            { s: '13B', h: 94 },
            { s: '175B', h: 152 },
          ].map((m, idx) => (
            <div key={m.s} className="flex flex-col items-center gap-1.5">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: m.h }}
                transition={{ delay: idx * 0.12, type: 'spring', stiffness: 220, damping: 20 }}
                className="w-11 sm:w-12 rounded-t-xl"
                style={{
                  background:
                    idx === 5
                      ? 'linear-gradient(180deg, #30D158, #10A37F)'
                      : 'rgba(16, 163, 127, 0.35)',
                }}
              />
              <span className="text-[10px] font-mono opacity-80">{m.s}</span>
            </div>
          ))}
        </div>
      )}

      {vt === 'gpt3-fewshot' && (
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/15 bg-black/50 p-4 font-mono text-xs text-white space-y-2 backdrop-blur">
          <div className="flex items-center justify-between text-[10px] text-[#30D158]">
            <span>PROMPT WINDOW · IN-CONTEXT LEARNING</span>
            <span className="px-2 py-0.5 rounded bg-[#10A37F]/25">∇θ = 0 FROZEN</span>
          </div>
          <div className="opacity-70">sea otter =&gt; loutre de mer</div>
          <div className="opacity-70">plush girafe =&gt; girafe peluche</div>
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
            className="text-[#30D158] font-semibold"
          >
            cheese =&gt; fromage ✓ (Zero weight updates!)
          </motion.div>
        </div>
      )}

      {vt === 'gpt3-emergent' && (
        <svg viewBox="0 0 420 190" className="relative z-10 w-full max-w-lg">
          <text x="20" y="24" fill="rgba(255,255,255,0.65)" fontSize="11" fontFamily="monospace">
            Few-Shot Arithmetic / Word Unscramble Accuracy
          </text>
          <motion.path
            d="M 40 160 L 140 158 L 220 154 L 285 135 L 365 32"
            fill="none"
            stroke="#30D158"
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.circle
            cx="365"
            cy="32"
            r="8"
            fill="#30D158"
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ duration: 1.3, repeat: Infinity }}
          />
          <text x="290" y="28" fill="#30D158" fontSize="12" fontFamily="monospace" fontWeight="700">
            175B Takeoff!
          </text>
          <text x="45" y="176" fill="rgba(255,255,255,0.45)" fontSize="10" fontFamily="monospace">
            125M ········ 1.3B ········ 13B ········ 175B
          </text>
        </svg>
      )}

      {vt === 'gpt3-paradigm' && (
        <div className="relative z-10 flex flex-col items-center gap-4 text-white">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            className="w-24 h-24 rounded-full border-2 border-dashed border-[#30D158]/60 flex items-center justify-center"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#10A37F] to-[#30D158] flex items-center justify-center font-mono text-xs font-bold">
              175B
            </div>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-2">
            {['Translation', 'Code Synthesis', 'Reading QA', 'Summarization', 'Creative Writing'].map(
              (task, i) => (
                <motion.span
                  key={task}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="px-3 py-1 rounded-full text-[11px] font-mono bg-[#10A37F]/25 border border-[#30D158]/40"
                >
                  {task}
                </motion.span>
              )
            )}
          </div>
        </div>
      )}

      {/* INSTRUCTGPT SHOTS */}
      {vt === 'rlhf-misalign' && (
        <div className="relative z-10 w-full max-w-lg grid grid-cols-2 gap-3 text-xs font-mono text-white">
          <div className="rounded-2xl p-3.5 bg-[#FF3B30]/15 border border-[#FF3B30]/40 space-y-1.5">
            <div className="text-[10px] text-[#FF453A] font-bold">RAW GPT-3 (175B)</div>
            <div className="opacity-75">&ldquo;Explain moon landing to a 6yo.&rdquo;</div>
            <div className="text-[#FF453A]">
              → &ldquo;Explain gravity to a 6yo. Explain dinosaurs to a 6yo…&rdquo;
            </div>
          </div>
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="rounded-2xl p-3.5 bg-[#30D158]/15 border border-[#30D158]/45 space-y-1.5"
          >
            <div className="text-[10px] text-[#30D158] font-bold">INSTRUCTGPT (1.3B!)</div>
            <div className="opacity-75">&ldquo;Explain moon landing to a 6yo.&rdquo;</div>
            <div className="text-[#30D158]">
              → &ldquo;People flew to the moon in a giant rocket, walked on it, and returned safely!&rdquo;
            </div>
          </motion.div>
        </div>
      )}

      {vt === 'rlhf-sft' && (
        <div className="relative z-10 flex items-center gap-4 text-white">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="rounded-2xl px-4 py-3 bg-white/10 border border-white/20 text-xs font-mono"
          >
            13,000 Human Demos
          </motion.div>
          <motion.span
            animate={{ x: [0, 6, 0] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="text-[#FF2D55] font-bold"
          >
            ───►
          </motion.span>
          <div className="rounded-2xl px-5 py-3.5 bg-gradient-to-r from-[#FF2D55] to-[#FF9F0A] text-xs font-mono font-bold shadow-lg">
            π^SFT Warm-Start Policy
          </div>
        </div>
      )}

      {vt === 'rlhf-rm' && (
        <div className="relative z-10 flex items-center gap-3 text-white font-mono text-xs">
          {[
            { id: 'D', rank: '#1 Best', col: '#30D158' },
            { id: 'B', rank: '#2 Good', col: '#0A84FF' },
            { id: 'A', rank: '#3 Meh', col: '#FF9F0A' },
            { id: 'C', rank: '#4 Poor', col: '#FF3B30' },
          ].map((c, idx) => (
            <motion.div
              key={c.id}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: idx * 0.14, type: 'spring' }}
              className="w-20 rounded-2xl p-3 text-center border border-white/15 bg-white/10"
            >
              <div className="text-base font-bold" style={{ color: c.col }}>
                {c.id}
              </div>
              <div className="text-[10px] opacity-80 mt-1">{c.rank}</div>
            </motion.div>
          ))}
        </div>
      )}

      {vt === 'rlhf-ppo' && (
        <div className="relative z-10 flex flex-col items-center gap-4 text-white">
          <div className="flex items-center gap-4">
            <div className="px-3.5 py-2 rounded-full bg-[#0A84FF]/25 border border-[#0A84FF] text-xs font-mono">
              π^SFT Anchor
            </div>
            <motion.div
              animate={{ scaleX: [0.85, 1.15, 0.85] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="px-3 py-1 rounded-full bg-[#FF9F0A]/25 text-[#FF9F0A] text-[11px] font-mono"
            >
              ━━ KL Tether (β) ━━
            </motion.div>
            <div className="px-3.5 py-2 rounded-full bg-[#30D158]/25 border border-[#30D158] text-xs font-mono font-bold">
              π^RL Aligned
            </div>
          </div>
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="px-5 py-2 rounded-2xl bg-gradient-to-r from-[#FF2D55] to-[#FF9F0A] text-xs sm:text-sm font-semibold shadow-lg"
          >
            Result: 1.3B InstructGPT &gt; 175B Raw GPT-3 (85% Human Preference)
          </motion.div>
        </div>
      )}
    </div>
  );
}

export function OpenMotionStudio({ paper, level, springConfig }: OpenMotionStudioProps) {
  const [shotIndex, setShotIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0); // 0..1 inside current shot
  const [showMotionMd, setShowMotionMd] = useState(false);

  // Reset shot index when switching papers
  useEffect(() => {
    setShotIndex(0);
    setProgress(0);
    setIsPlaying(true);
  }, [paper.id]);

  const currentShot = paper.shots[shotIndex] ?? paper.shots[0];
  const captionTier = getCaptionTier(level);
  const activeCaption = currentShot.captionByTier[captionTier];

  useEffect(() => {
    if (!isPlaying) return;
    const durationMs = currentShot.durationSec * 1000;
    const stepMs = 50;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + stepMs / durationMs;
        if (next >= 1) {
          setShotIndex((idx) => (idx + 1) % paper.shots.length);
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentShot.durationSec, paper.shots.length]);

  const goShot = (idx: number) => {
    setShotIndex(idx);
    setProgress(0);
  };

  return (
    <div className="space-y-4">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full"
            style={{ backgroundColor: `${paper.accentHex}18`, color: paper.accentHex }}
          >
            <Film className="w-3.5 h-3.5" />
            OpenMotion HTML Film Studio
          </span>
          <span className="text-xs text-[var(--apple-text-secondary)]">
            Inspired by nexu-io/openmotion · Captions synced to your depth level ({captionTier})
          </span>
        </div>

        <button
          onClick={() => setShowMotionMd((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
            showMotionMd
              ? 'bg-[var(--apple-blue)] text-white border-transparent'
              : 'apple-card text-[var(--apple-text)] hover:opacity-80'
          }`}
        >
          <FileCode2 className="w-3.5 h-3.5" />
          {showMotionMd ? 'Hide Motion.md' : 'Inspect Motion.md'}
        </button>
      </div>

      {/* 16:9 Apple Keynote Film Canvas */}
      <div className="rounded-3xl overflow-hidden apple-card border shadow-lg">
        <div className="relative aspect-[16/9] min-h-[300px] sm:min-h-[360px] bg-[#0B0B0F] flex flex-col justify-between overflow-hidden">
          {/* Top Cinema HUD */}
          <div className="relative z-20 flex items-center justify-between px-5 pt-4 text-white/80 text-[11px] font-mono">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: paper.accentHex }}
              />
              <span>
                SHOT 0{shotIndex + 1} / 0{paper.shots.length} · {currentShot.title.toUpperCase()}
              </span>
            </div>
            <span className="hidden sm:inline opacity-70">{currentShot.camera}</span>
          </div>

          {/* Animated Center Stage */}
          <div className="relative flex-1 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentShot.id}
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, y: -10 }}
                transition={{
                  type: 'spring',
                  stiffness: springConfig.stiffness,
                  damping: springConfig.damping,
                }}
                className="w-full h-full flex items-center justify-center"
              >
                <ShotStage shot={currentShot} accentHex={paper.accentHex} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Cinema Subtitle + Stat Pill */}
          <div className="relative z-20 px-5 pb-5 pt-2 bg-gradient-to-t from-black/80 via-black/45 to-transparent">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <AnimatePresence mode="wait">
                <motion.p
                  key={`${currentShot.id}-${captionTier}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="text-sm sm:text-base font-medium text-white max-w-2xl leading-snug"
                >
                  {activeCaption}
                </motion.p>
              </AnimatePresence>

              <span
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold text-white"
                style={{ backgroundColor: paper.accentHex }}
              >
                <Sparkles className="w-3 h-3" />
                {currentShot.highlightStat}
              </span>
            </div>
          </div>
        </div>

        {/* Timeline Scrubber & Transport Controls */}
        <div className="p-4 sm:p-5 bg-[var(--apple-surface)] border-t border-[var(--apple-border)] space-y-4">
          {/* Segmented Shot Progress Track */}
          <div className="grid grid-cols-4 gap-2">
            {paper.shots.map((s, idx) => {
              const fill =
                idx < shotIndex ? 100 : idx === shotIndex ? Math.round(progress * 100) : 0;
              return (
                <button
                  key={s.id}
                  onClick={() => goShot(idx)}
                  className="text-left group cursor-pointer"
                >
                  <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden mb-1.5">
                    <div
                      className="h-full rounded-full transition-all duration-75"
                      style={{
                        width: `${fill}%`,
                        backgroundColor: paper.accentHex,
                      }}
                    />
                  </div>
                  <div
                    className={`text-[11px] font-medium truncate transition-colors ${
                      idx === shotIndex
                        ? 'text-[var(--apple-text)]'
                        : 'text-[var(--apple-text-secondary)] group-hover:text-[var(--apple-text)]'
                    }`}
                  >
                    0{idx + 1}. {s.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Playback Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  goShot((shotIndex - 1 + paper.shots.length) % paper.shots.length)
                }
                className="p-2 rounded-full apple-card hover:opacity-80 cursor-pointer"
                aria-label="Previous shot"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsPlaying((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white shadow-sm cursor-pointer"
                style={{ backgroundColor: paper.accentHex }}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause Film' : 'Play Film'}
              </button>
              <button
                onClick={() => goShot((shotIndex + 1) % paper.shots.length)}
                className="p-2 rounded-full apple-card hover:opacity-80 cursor-pointer"
                aria-label="Next shot"
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setShotIndex(0);
                  setProgress(0);
                  setIsPlaying(true);
                }}
                className="p-2 rounded-full apple-card hover:opacity-80 cursor-pointer"
                aria-label="Restart film"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs font-mono text-[var(--apple-text-secondary)]">
              60 FPS · Declarative Motion.md
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Motion.md Script Drawer */}
      <AnimatePresence>
        {showMotionMd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl p-4 sm:p-5 bg-[#121216] text-[#E5E5EA] border border-white/10 font-mono text-xs space-y-3">
              <div className="flex items-center justify-between text-[11px] text-white/50">
                <span>Motion.md · Active Shot Choreography</span>
                <span>nexu-io/openmotion format</span>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed text-[#98C379]">
                {paper.motionMdHeader}
              </pre>
              <div className="h-px bg-white/10" />
              <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed text-[#61AFEF]">
                {currentShot.motionScript}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
