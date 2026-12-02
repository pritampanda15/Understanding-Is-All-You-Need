import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Compass,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Terminal,
  Award,
} from 'lucide-react';
import type { PaperData } from '../types/papers';

interface RederiveStudioProps {
  paper: PaperData;
  springConfig: { stiffness: number; damping: number };
}

export function RederiveStudio({ paper, springConfig }: RederiveStudioProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [solvedSteps, setSolvedSteps] = useState<Record<number, boolean>>({});
  const [showMapMd, setShowMapMd] = useState(false);

  // Reset when paper switches
  useEffect(() => {
    setStepIdx(0);
    setSelectedChoiceId(null);
    setShowHint(false);
    setSolvedSteps({});
  }, [paper.id]);

  const step = paper.rederiveSteps[stepIdx] ?? paper.rederiveSteps[0];
  const selectedChoice = step.choices.find((c) => c.id === selectedChoiceId);
  const solvedCount = Object.values(solvedSteps).filter(Boolean).length;
  const allSolved = solvedCount === paper.rederiveSteps.length;

  const handleChoose = (choiceId: string) => {
    setSelectedChoiceId(choiceId);
    const chosen = step.choices.find((c) => c.id === choiceId);
    if (chosen?.isOptimal) {
      setSolvedSteps((prev) => ({ ...prev, [step.stepNumber]: true }));
    }
  };

  const goToStep = (idx: number) => {
    setStepIdx(idx);
    setSelectedChoiceId(null);
    setShowHint(false);
  };

  return (
    <div className="space-y-4">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full"
            style={{ backgroundColor: `${paper.accentHex}18`, color: paper.accentHex }}
          >
            <Compass className="w-3.5 h-3.5" />
            Rederive First-Principles Workshop
          </span>
          <span className="text-xs text-[var(--apple-text-secondary)]">
            Inspired by EricJujianZou/rederive · Don’t memorize—rederive the paper from constraints
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMapMd((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              showMapMd
                ? 'bg-[var(--apple-blue)] text-white border-transparent'
                : 'apple-card text-[var(--apple-text)] hover:opacity-80'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            {showMapMd ? 'Hide .rederive/map.md' : 'View .rederive/map.md'}
          </button>

          <button
            onClick={() => {
              setStepIdx(0);
              setSelectedChoiceId(null);
              setShowHint(false);
              setSolvedSteps({});
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium apple-card text-[var(--apple-text)] hover:opacity-80 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Problem Map Progress Stepper */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {paper.rederiveSteps.map((s, idx) => {
          const isCurrent = idx === stepIdx;
          const isSolved = Boolean(solvedSteps[s.stepNumber]);
          return (
            <button
              key={s.stepNumber}
              onClick={() => goToStep(idx)}
              className={`text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                isCurrent
                  ? 'apple-card shadow-sm ring-2'
                  : 'apple-card opacity-75 hover:opacity-100'
              }`}
              style={
                isCurrent
                  ? {
                      borderColor: paper.accentHex,
                      boxShadow: `0 0 0 2px ${paper.accentHex}35`,
                    }
                  : undefined
              }
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--apple-text-secondary)]">
                  Constraint 0{s.stepNumber}
                </span>
                {isSolved ? (
                  <CheckCircle2 className="w-4 h-4 text-[#30D158]" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-black/15 dark:bg-white/20" />
                )}
              </div>
              <div className="text-xs font-semibold text-[var(--apple-text)] line-clamp-1">
                {s.problemTitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Socratic Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${paper.id}-step-${step.stepNumber}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{
            type: 'spring',
            stiffness: springConfig.stiffness,
            damping: springConfig.damping,
          }}
          className="rounded-3xl p-5 sm:p-7 apple-card border space-y-5"
        >
          {/* Constraint Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: paper.accentHex }}
              >
                Problem {step.stepNumber} of {paper.rederiveSteps.length} · {step.problemTitle}
              </span>
              <span className="text-xs font-mono text-[var(--apple-text-secondary)]">
                Mastered {solvedCount}/{paper.rederiveSteps.length}
              </span>
            </div>

            <div className="rounded-2xl p-4 bg-black/[0.03] dark:bg-white/[0.04] border border-[var(--apple-border)] text-sm leading-relaxed text-[var(--apple-text)] whitespace-pre-line">
              {step.constraint}
            </div>
          </div>

          {/* Socratic Prompt */}
          <div className="space-y-2.5">
            <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--apple-text)]">
              {step.question}
            </h3>

            <button
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--apple-blue)] hover:underline cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showHint ? 'Hide Socratic Hint' : 'Need a first-principles nudge?'}
            </button>

            <AnimatePresence>
              {showHint && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-xl px-4 py-2.5 text-xs sm:text-[13px] bg-[#FF9F0A]/12 text-[#B26A00] dark:text-[#FFD60A] border border-[#FF9F0A]/25">
                    💡 {step.hint}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Hypothesis Options */}
          <div className="space-y-2.5">
            {step.choices.map((choice) => {
              const isSelected = choice.id === selectedChoiceId;
              const isCorrect = choice.isOptimal;

              let borderStyle = 'border-[var(--apple-border)] hover:border-[var(--apple-blue)]/50';
              let bgStyle = 'bg-transparent hover:bg-black/[0.02] dark:hover:bg-white/[0.03]';
              if (isSelected && isCorrect) {
                borderStyle = 'border-[#30D158]';
                bgStyle = 'bg-[#30D158]/10';
              } else if (isSelected && !isCorrect) {
                borderStyle = 'border-[#FF3B30]';
                bgStyle = 'bg-[#FF3B30]/10';
              }

              return (
                <motion.button
                  key={choice.id}
                  whileHover={{ scale: 1.006 }}
                  whileTap={{ scale: 0.994 }}
                  onClick={() => handleChoose(choice.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${borderStyle} ${bgStyle}`}
                >
                  <span className="shrink-0 w-6 h-6 rounded-full border border-current/25 flex items-center justify-center text-xs font-mono font-semibold uppercase mt-0.5">
                    {choice.id}
                  </span>
                  <span className="text-sm leading-relaxed text-[var(--apple-text)] flex-1">
                    {choice.label}
                  </span>
                  {isSelected &&
                    (isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-[#30D158] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[#FF3B30] shrink-0 mt-0.5" />
                    ))}
                </motion.button>
              );
            })}
          </div>

          {/* Socratic Feedback Drawer */}
          <AnimatePresence mode="wait">
            {selectedChoice && (
              <motion.div
                key={selectedChoice.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className={`rounded-2xl p-4 sm:p-5 border space-y-3 ${
                  selectedChoice.isOptimal
                    ? 'bg-[#30D158]/10 border-[#30D158]/35'
                    : 'bg-[#FF3B30]/8 border-[#FF3B30]/30'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {selectedChoice.isOptimal ? (
                    <CheckCircle2 className="w-5 h-5 text-[#30D158] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-[#FF3B30] shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-2 flex-1">
                    <div className="text-sm font-medium text-[var(--apple-text)] leading-relaxed">
                      {selectedChoice.socraticReply}
                    </div>

                    {selectedChoice.isOptimal && (
                      <>
                        <div className="pt-2 border-t border-black/10 dark:border-white/10 text-xs sm:text-[13px] text-[var(--apple-text-secondary)]">
                          <strong className="text-[var(--apple-text)]">Paper Breakthrough: </strong>
                          {step.paperInsight}
                        </div>
                        <div className="rounded-xl px-3.5 py-2 bg-black/80 text-[#30D158] font-mono text-xs overflow-x-auto">
                          {step.codeOrFormula}
                        </div>
                        <div className="pt-1 flex justify-end">
                          {stepIdx < paper.rederiveSteps.length - 1 ? (
                            <button
                              onClick={() => goToStep(stepIdx + 1)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white shadow-sm cursor-pointer"
                              style={{ backgroundColor: paper.accentHex }}
                            >
                              Next Constraint
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#30D158] text-white">
                              <Award className="w-3.5 h-3.5" />
                              {allSolved
                                ? `You rederived ${paper.shortTitle} from scratch!`
                                : 'Final constraint solved!'}
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* Collapsible .rederive/map.md View */}
      <AnimatePresence>
        {showMapMd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl p-4 sm:p-5 bg-[#121216] text-[#E5E5EA] border border-white/10 font-mono text-xs space-y-2.5">
              <div className="text-[#61AFEF] font-semibold">{paper.rederiveMapTitle}</div>
              {paper.rederiveSteps.map((s) => {
                const done = Boolean(solvedSteps[s.stepNumber]);
                return (
                  <div key={s.stepNumber} className="pl-2 border-l border-white/15 space-y-0.5">
                    <div className={done ? 'text-[#30D158]' : 'text-white/60'}>
                      [{done ? 'x' : ' '}] 0{s.stepNumber}. {s.problemTitle}
                    </div>
                    <div className="text-[11px] text-white/45 pl-4">
                      {done ? `⇒ ${s.codeOrFormula}` : '⇒ (Solve constraint above to unlock)'}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
