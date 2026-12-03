import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, ChevronDown, HelpCircle, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../data/quizzes';

const SPRING = { type: 'spring' as const, stiffness: 380, damping: 39 };

// Deterministic shuffle so the right answer isn't always in the same slot.
function shuffle(q: QuizQuestion, key: string): QuizQuestion {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

/** Two quick questions. Getting them all right marks the lesson as understood. */
export function LessonQuiz({ questions: raw, seed, accentHex, onPass }: { questions: QuizQuestion[]; seed: string; accentHex: string; onPass: () => void }) {
  const questions = useMemo(() => raw.map((q, i) => shuffle(q, `${seed}:${i}`)), [raw, seed]);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const correct = questions.filter((q, i) => picked[i] === q.answer).length;
  const passed = correct === questions.length;

  const pick = (qi: number, oi: number) => {
    if (picked[qi] === questions[qi].answer) return;
    const next = { ...picked, [qi]: oi };
    setPicked(next);
    if (questions.every((q, i) => next[i] === q.answer)) onPass();
  };

  return (
    <div className="rounded-2xl border border-[var(--apple-border)] overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 text-xs sm:text-[13px] font-semibold text-[var(--apple-text)] cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4" style={{ color: accentHex }} />
          Check yourself
          <span className="font-normal text-[var(--apple-text-secondary)]">
            · {passed ? 'all correct' : `${questions.length} quick questions`}
          </span>
        </span>
        <ChevronDown className={`w-4 h-4 text-[var(--apple-text-secondary)] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SPRING}>
            <div className="px-4 pb-4 space-y-4">
              {questions.map((q, qi) => {
                const choice = picked[qi];
                const answered = choice !== undefined;
                const right = choice === q.answer;
                return (
                  <fieldset key={qi} className="space-y-2">
                    <legend className="text-[13px] font-medium text-[var(--apple-text)] leading-snug mb-2">
                      {qi + 1}. {q.q}
                    </legend>
                    <div className="grid gap-1.5">
                      {q.options.map((o, oi) => {
                        const isPick = choice === oi;
                        const show = isPick || (right && oi === q.answer);
                        const good = oi === q.answer;
                        return (
                          <button
                            key={oi}
                            onClick={() => pick(qi, oi)}
                            aria-pressed={isPick}
                            className="text-left px-3 py-2 rounded-xl text-xs sm:text-[13px] border transition active:scale-[0.99] cursor-pointer"
                            style={
                              show
                                ? { borderColor: good ? '#30D158' : '#FF453A', backgroundColor: good ? '#30D1581A' : '#FF453A14', color: 'var(--apple-text)' }
                                : { borderColor: 'var(--apple-border)', color: 'var(--apple-text)' }
                            }
                          >
                            {o}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <p className="flex items-start gap-1.5 text-xs leading-relaxed text-[var(--apple-text-secondary)]" role="status">
                        {right ? <CheckCircle2 className="w-4 h-4 shrink-0 text-[#30D158]" /> : <XCircle className="w-4 h-4 shrink-0 text-[#FF453A]" />}
                        <span>{right ? q.why : `Not quite. ${q.hint ?? 'Try another option.'}`}</span>
                      </p>
                    )}
                  </fieldset>
                );
              })}
              {passed && (
                <p className="text-xs font-semibold" style={{ color: accentHex }}>
                  Nice! Lesson marked as understood.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
