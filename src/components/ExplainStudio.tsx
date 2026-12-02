import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  BookmarkCheck,
  Lightbulb,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { AudienceLevel, PaperData, PaperId } from '../types/papers';
import { AUDIENCE_LEVELS } from '../data/levels';
import { MathBlock } from './MathBlock';

interface ExplainStudioProps {
  paper: PaperData;
  level: AudienceLevel;
  springConfig: { stiffness: number; damping: number };
  onSelectPaper: (id: PaperId) => void;
  nextPaper?: PaperData;
}

export function ExplainStudio({
  paper,
  level,
  springConfig,
  onSelectPaper,
  nextPaper,
}: ExplainStudioProps) {
  const content = paper.levels[level];
  const levelMeta = AUDIENCE_LEVELS.find((l) => l.id === level) ?? AUDIENCE_LEVELS[0];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${paper.id}-${level}`}
        initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
        transition={{
          type: 'spring',
          stiffness: springConfig.stiffness,
          damping: springConfig.damping,
        }}
        className="space-y-6"
      >
        {/* Main Editorial Card */}
        <div className="rounded-3xl p-6 sm:p-9 apple-card space-y-6">
          {/* Level Header Meta */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                style={{ backgroundColor: `${paper.accentHex}18`, color: paper.accentHex }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {levelMeta.label} Level · {levelMeta.badge}
              </span>
              <span className="text-xs text-[var(--apple-text-secondary)]">
                {levelMeta.readingTone}
              </span>
            </div>
          </div>

          {/* Headline + Summary */}
          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-tight text-[var(--apple-text)]">
              {content.headline}
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-[var(--apple-text-secondary)] font-normal">
              {content.summary}
            </p>
          </div>

          {/* Core Deep-Dive Points */}
          <div className="space-y-3.5 pt-1">
            {content.deepDive.map((para, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: 0.05 * (idx + 1),
                  type: 'spring',
                  stiffness: springConfig.stiffness,
                  damping: springConfig.damping,
                }}
                className="flex items-start gap-3.5 p-4 rounded-2xl bg-black/[0.024] dark:bg-white/[0.03] border border-[var(--apple-border)]"
              >
                <span
                  className="shrink-0 w-6 h-6 rounded-full text-xs font-mono font-semibold flex items-center justify-center mt-0.5 text-white"
                  style={{ backgroundColor: paper.accentHex }}
                >
                  {idx + 1}
                </span>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--apple-text)]">
                  {para}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Analogy / Core Mechanism Spotlight */}
          <div
            className="rounded-2xl p-5 border"
            style={{
              background: `linear-gradient(135deg, ${paper.accentHex}10, transparent 78%)`,
              borderColor: `${paper.accentHex}2E`,
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4" style={{ color: paper.accentHex }} />
              <span
                className="text-xs font-semibold uppercase tracking-[0.07em]"
                style={{ color: paper.accentHex }}
              >
                {content.analogyOrMechanismLabel}
              </span>
            </div>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--apple-text)] whitespace-pre-line">
              {content.analogyOrMechanism}
            </p>
          </div>

          {/* Optional KaTeX Equation (for 15yr, Undergrad, Masters, PhD) */}
          {content.keyEquationLatex && (
            <MathBlock
              latex={content.keyEquationLatex}
              caption={content.keyEquationCaption}
              accentHex={paper.accentHex}
            />
          )}

          {/* Misconception vs. Concrete Example Split */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl p-5 border border-[#FF9F0A]/25 bg-[#FF9F0A]/[0.06] space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C67400] dark:text-[#FFD60A]">
                <AlertCircle className="w-4 h-4" />
                Common Misconception
              </div>
              <p className="text-sm leading-relaxed text-[var(--apple-text)]">
                {content.commonMisconception}
              </p>
            </div>

            <div className="rounded-2xl p-5 border border-[#30D158]/25 bg-[#30D158]/[0.06] space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B8A3C] dark:text-[#30D158]">
                <Zap className="w-4 h-4" />
                Concrete Proof Point
              </div>
              <p className="text-sm leading-relaxed text-[var(--apple-text)]">
                {content.concreteExample}
              </p>
            </div>
          </div>

          {/* Distilled Takeaway Strip */}
          <div className="rounded-2xl p-4 sm:p-5 bg-[#1D1D1F] dark:bg-white/[0.07] text-white flex items-start gap-3">
            <BookmarkCheck
              className="w-5 h-5 shrink-0 mt-0.5"
              style={{ color: paper.accentHex }}
            />
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider opacity-65 mb-0.5">
                One-Sentence Takeaway ({levelMeta.label})
              </div>
              <p className="text-sm sm:text-[15px] font-medium leading-relaxed">
                {content.keyTakeaway}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom 2-Card Narrative Context: Why Nobody Understands It + Bridge to Next Paper */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-3xl p-6 apple-card space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--apple-text-secondary)]">
              Why Nobody Truly Understands {paper.shortTitle}
            </span>
            <p className="text-sm leading-relaxed text-[var(--apple-text)]">
              {paper.whyNobodyUnderstandsIt}
            </p>
          </div>

          {nextPaper && paper.bridgeToNext ? (
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelectPaper(nextPaper.id)}
              className="text-left rounded-3xl p-6 apple-card border hover:border-[var(--apple-blue)]/50 transition-all flex flex-col justify-between gap-3 cursor-pointer group"
            >
              <div className="space-y-2">
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.08em]"
                  style={{ color: nextPaper.accentHex }}
                >
                  How This Led Directly To {nextPaper.year} · {nextPaper.shortTitle}
                </span>
                <p className="text-sm leading-relaxed text-[var(--apple-text)]">
                  {paper.bridgeToNext}
                </p>
              </div>
              <div
                className="inline-flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: nextPaper.accentHex }}
              >
                Continue to {nextPaper.shortTitle}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </motion.button>
          ) : (
            <div className="rounded-3xl p-6 apple-card space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF2D55]">
                The Complete 10-Year Lineage (2012 → 2022)
              </span>
              <p className="text-sm leading-relaxed text-[var(--apple-text)]">
                AlexNet proved GPU deep learning works → ResNet unlocked infinite depth →
                Attention unified parallel sequence computation → GPT-3 proved scale unlocks
                general in-context learning → InstructGPT aligned that intelligence to humans.
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
