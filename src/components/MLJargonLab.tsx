import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Sparkles, Lightbulb, ArrowUpRight, Check, Link2 } from 'lucide-react';
import {
  JARGON_CATEGORIES,
  JARGON_DEPTHS,
  ML_JARGON_ITEMS,
  type JargonCategory,
  type JargonDepth,
} from '../data/jargon';
import { JargonMotionVisual } from './JargonMotionVisual';
import { LessonQuiz } from './LessonQuiz';
import { QUIZZES } from '../data/quizzes';
import { loadDone, paperIdFromLabel, saveDone } from '../data/progress';
import type { PaperId } from '../types/papers';
import { MathBlock } from './MathBlock';

// Critically damped (damping = 2·√stiffness): settles fast with no overshoot, Apple’s default for UI chrome.
const APPLE_SPRING = { stiffness: 380, damping: 39 };
export function MLJargonLab({ onOpenPaper }: { onOpenPaper: (id: PaperId) => void }) {
  const [category, setCategory] = useState<JargonCategory>('all');
  const [depth, setDepth] = useState<JargonDepth>('plain');
  const [query, setQuery] = useState('');
  const [done, setDone] = useState(loadDone);
  const [copied, setCopied] = useState<string | null>(null);

  const setUnderstood = (id: string, on?: boolean) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (on ?? !next.has(id)) next.add(id);
      else next.delete(id);
      saveDone(next);
      return next;
    });

  const copyLink = (id: string) => {
    const url = `${location.origin}${location.pathname}#lesson-${id}`;
    history.replaceState(null, '', `#lesson-${id}`);
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 1600);
    });
  };

  // Deep link: #lesson-<id> scrolls to that lesson on load.
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!id.startsWith('lesson-')) return;
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  }, []);
  const doneCount = ML_JARGON_ITEMS.filter((i) => done.has(i.id)).length;

  const filtered = ML_JARGON_ITEMS.filter((item) => {
    const matchesCat = category === 'all' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.aka.toLowerCase().includes(q) ||
      item.oneLiner.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-8">
      {/* Apple Hero Header for Jargon Lab */}
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', ...APPLE_SPRING }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full apple-card text-xs font-medium text-[var(--apple-text-secondary)]"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#0071E3]" />
          <span>AI / ML Jargon Simplified · {ML_JARGON_ITEMS.length} Lessons · Start From Zero, Watch Every Idea Move</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04, type: 'spring', ...APPLE_SPRING }}
          className="text-4xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.08] text-[var(--apple-text)]"
        >
          Every scary AI term.
          <br />
          <span className="text-[var(--apple-text-secondary)]">Animated until it clicks.</span>
        </motion.h1>

        <p className="text-base sm:text-lg text-[var(--apple-text-secondary)] leading-relaxed max-w-2xl mx-auto">
          A complete path from vectors and probability through trees, SVMs and neural nets to attention,
          diffusion, LoRA and RLHF. Every lesson is a live animation you can step through.
        </p>

        <div className="max-w-sm mx-auto pt-1 space-y-1.5" aria-label="Your progress">
          <div className="flex justify-between text-[11px] font-medium text-[var(--apple-text-secondary)]">
            <span>Your progress</span>
            <span className="font-mono">
              {doneCount} / {ML_JARGON_ITEMS.length} understood
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-[var(--apple-blue)]"
              animate={{ width: `${(100 * doneCount) / ML_JARGON_ITEMS.length}%` }}
              transition={{ type: 'spring', ...APPLE_SPRING }}
            />
          </div>
        </div>
      </section>

      {/* Filter + Depth + Search Control Bar */}
      <section className="rounded-3xl p-4 sm:p-5 apple-card space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Category Pills */}
          <div className="flex flex-wrap gap-1.5">
            {JARGON_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'bg-black/[0.045] dark:bg-white/[0.08] text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="jargon-cat-pill"
                      transition={{ type: 'spring', ...APPLE_SPRING }}
                      className="absolute inset-0 rounded-full bg-[var(--apple-blue)] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--apple-text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search gradient, CNN, S-curve…"
              className="w-full pl-9 pr-3.5 py-2 rounded-full text-xs bg-black/[0.04] dark:bg-white/[0.07] border border-[var(--apple-border)] text-[var(--apple-text)] placeholder:text-[var(--apple-text-secondary)] focus:outline-none focus:border-[var(--apple-blue)]"
            />
          </div>
        </div>

        {/* 4-Level Clarity Dial */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[var(--apple-border)]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--apple-text-secondary)]">
            Explanation Depth:
          </span>
          <div className="inline-flex p-1 rounded-full bg-black/[0.045] dark:bg-white/[0.07] gap-1 overflow-x-auto">
            {JARGON_DEPTHS.map((d) => {
              const active = depth === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setDepth(d.id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'text-[var(--apple-text)] font-semibold'
                      : 'text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="jargon-depth-pill"
                      transition={{ type: 'spring', ...APPLE_SPRING }}
                      className="absolute inset-0 rounded-full bg-[var(--apple-surface)] border border-[var(--apple-border)] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">
                    {d.label}{' '}
                    <span className="hidden sm:inline text-[10px] opacity-65">· {d.sub}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Animated Jargon Bento Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((item, idx) => (
          <motion.article
            key={item.id}
            id={`lesson-${item.id}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{
              delay: Math.min(idx * 0.04, 0.16),
              type: 'spring',
              ...APPLE_SPRING,
            }}
            className="scroll-mt-24 min-w-0 rounded-[30px] p-6 sm:p-7 apple-card border flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              {/* Term Title */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-[10.5px] font-mono font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full"
                    style={{
                      backgroundColor: `${item.accentHex}1A`,
                      color: item.accentHex,
                    }}
                  >
                    Lesson {String(ML_JARGON_ITEMS.indexOf(item) + 1).padStart(2, "0")} · {item.category}
                  </span>
                  <div className="flex flex-wrap justify-end gap-1">
                    {item.usedInPapers.slice(0, 2).map((p) => {
                      const pid = paperIdFromLabel(p);
                      const cls = 'text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/[0.045] dark:bg-white/[0.08] text-[var(--apple-text-secondary)]';
                      return pid ? (
                        <button
                          key={p}
                          onClick={() => onOpenPaper(pid)}
                          title={`Open the ${p} paper`}
                          className={`${cls} hover:text-[var(--apple-text)] hover:bg-black/[0.08] dark:hover:bg-white/[0.14] transition cursor-pointer`}
                        >
                          {p} →
                        </button>
                      ) : (
                        <span key={p} className={cls}>
                          {p}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--apple-text)] pt-1">
                  {item.term}
                </h2>
                <p className="text-xs sm:text-[13px] font-medium text-[var(--apple-text-secondary)]">
                  {item.aka}
                </p>
              </div>

              {/* Live Interactive Motion Visual */}
              <JargonMotionVisual id={item.id} accentHex={item.accentHex} />

              {/* Full-Box Highlighted Explanation Card */}
              <div
                className="rounded-2xl p-4 sm:p-5 space-y-2 transition-all"
                style={{
                  background: `linear-gradient(145deg, ${item.accentHex}14 0%, ${item.accentHex}05 65%, transparent 100%)`,
                  border: `1.5px solid ${item.accentHex}48`,
                }}
              >
                <div
                  className="text-[10.5px] font-semibold uppercase tracking-wider"
                  style={{ color: item.accentHex }}
                >
                  {JARGON_DEPTHS.find((d) => d.id === depth)?.label} Explanation
                </div>
                <p className="text-sm leading-[1.7] text-[var(--apple-text)]">
                  {item.explanations[depth]}
                </p>
              </div>

              {depth === 'technical' && item.equationLatex && (
                <MathBlock latex={item.equationLatex} accentHex={item.accentHex} />
              )}
            </div>

            {/* Everyday Analogy & Why It Matters */}
            <div className="space-y-2.5 pt-3 border-t border-[var(--apple-border)]">
              <div className="flex items-start gap-2 text-xs sm:text-[13px] text-[var(--apple-text)]">
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" style={{ color: item.accentHex }} />
                <span>
                  <strong>Everyday Analogy: </strong>
                  {item.analogy}
                </span>
              </div>
              <div className="flex items-start gap-2 text-xs text-[var(--apple-text-secondary)]">
                <ArrowUpRight className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--apple-text)]">Why it matters: </strong>
                  {item.whyItMatters}
                </span>
              </div>
              {QUIZZES[item.id] && (
                <div className="pt-1">
                  <LessonQuiz questions={QUIZZES[item.id]} seed={item.id} accentHex={item.accentHex} onPass={() => setUnderstood(item.id, true)} />
                </div>
              )}
              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  onClick={() => setUnderstood(item.id)}
                  aria-pressed={done.has(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition active:scale-[0.97] cursor-pointer ${
                    done.has(item.id)
                      ? 'text-white'
                      : 'bg-black/[0.045] dark:bg-white/[0.08] text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
                  }`}
                  style={done.has(item.id) ? { backgroundColor: item.accentHex } : undefined}
                >
                  <Check className="w-3.5 h-3.5" />
                  {done.has(item.id) ? 'Understood' : 'Mark as understood'}
                </button>
                <button
                  onClick={() => copyLink(item.id)}
                  aria-label={`Copy link to ${item.term}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)] transition active:scale-[0.97] cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  {copied === item.id ? 'Copied' : 'Copy link'}
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </section>

      {filtered.length === 0 && (
        <div className="rounded-3xl p-10 apple-card text-center text-sm text-[var(--apple-text-secondary)]">
          No ML terms matched &ldquo;{query}&rdquo; — try searching &ldquo;gradient&rdquo;,
          &ldquo;CNN&rdquo;, &ldquo;S-curve&rdquo;, or &ldquo;softmax&rdquo;.
        </div>
      )}
    </div>
  );
}
