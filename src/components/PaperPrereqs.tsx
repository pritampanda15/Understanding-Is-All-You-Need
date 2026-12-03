import { useState } from 'react';
import { Check, GraduationCap } from 'lucide-react';
import { ML_JARGON_ITEMS } from '../data/jargon';
import { loadDone, paperIdFromLabel } from '../data/progress';
import type { PaperId } from '../types/papers';

const SHOWN = 10;

/** "Learn these first": the animated lessons this paper leans on, in learning-path order. */
export function PaperPrereqs({ paperId, accentHex, onOpenLesson }: { paperId: PaperId; accentHex: string; onOpenLesson: (id: string) => void }) {
  const [all, setAll] = useState(false);
  const done = loadDone();
  const lessons = ML_JARGON_ITEMS.filter((i) => i.usedInPapers.some((p) => paperIdFromLabel(p) === paperId));
  if (!lessons.length) return null;
  const doneCount = lessons.filter((l) => done.has(l.id)).length;
  const shown = all ? lessons : lessons.slice(0, SHOWN);

  return (
    <section aria-label="Lessons to learn first" className="rounded-3xl p-5 sm:p-6 apple-card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--apple-text)]">
          <GraduationCap className="w-4 h-4" style={{ color: accentHex }} />
          Learn these first
          <span className="hidden sm:inline text-xs font-normal text-[var(--apple-text-secondary)]">· animated lessons this paper builds on</span>
        </div>
        <span className="text-[11px] font-mono text-[var(--apple-text-secondary)]">
          {doneCount} / {lessons.length} understood
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {shown.map((l) => {
          const ok = done.has(l.id);
          return (
            <button
              key={l.id}
              onClick={() => onOpenLesson(l.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition active:scale-[0.97] cursor-pointer border border-[var(--apple-border)] hover:border-current"
              style={ok ? { color: accentHex, backgroundColor: `${accentHex}14` } : { color: 'var(--apple-text)' }}
            >
              {ok && <Check className="w-3 h-3" />}
              {l.term}
            </button>
          );
        })}
        {lessons.length > SHOWN && (
          <button
            onClick={() => setAll((v) => !v)}
            className="px-3 py-1.5 rounded-full text-xs font-medium text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)] cursor-pointer"
          >
            {all ? 'Show fewer' : `+${lessons.length - SHOWN} more`}
          </button>
        )}
      </div>
    </section>
  );
}
