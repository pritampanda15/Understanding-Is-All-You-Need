import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  Moon,
  ScanEye,
  Sparkles,
  Sun,
  Wand2,
} from 'lucide-react';
import { PAPERS, PAPERS_BY_ID } from './data/papers';
import { ML_JARGON_ITEMS } from './data/jargon';
import { AUDIENCE_LEVELS } from './data/levels';
import type { AudienceLevel, PaperId, StudioMode } from './types/papers';
import { ParagraphReaderStudio } from './components/ParagraphReaderStudio';
import { ExplainStudio } from './components/ExplainStudio';
import { RederiveStudio } from './components/RederiveStudio';
import { PaperPrereqs } from './components/PaperPrereqs';

// three.js is heavy: load the 3D lab only when someone opens it.
const MLJargonLab = lazy(() => import('./components/MLJargonLab').then((m) => ({ default: m.MLJargonLab })));
const XRay3DLab = lazy(() => import('./components/XRay3DLab').then((m) => ({ default: m.XRay3DLab })));
const PaperAnimatorStudio = lazy(() =>
  import('./components/PaperAnimatorStudio').then((m) => ({ default: m.PaperAnimatorStudio }))
);

// Critically damped (damping = 2·√stiffness): settles fast with no overshoot, Apple’s default for UI chrome.
const APPLE_SPRING = { stiffness: 380, damping: 39 };

const STUDIO_TABS: Array<{
  id: StudioMode;
  label: string;
  sublabel: string;
  icon: typeof BookOpen;
}> = [
  { id: 'paragraphs', label: 'Paragraphs & Motion', sublabel: 'Paper + 8 Levels', icon: FileText },
  { id: 'explain', label: 'Deep Essay', sublabel: 'Full Synthesis', icon: BookOpen },
  { id: 'xray3d', label: '3D X-Ray Lab', sublabel: 'Interactive 3D', icon: ScanEye },
  { id: 'rederive', label: 'Rederive', sublabel: 'Socratic Lab', icon: Compass },
];

export default function App() {
  const [activeView, setActiveView] = useState<'papers' | 'jargon' | 'animator'>(() =>
    location.hash.startsWith('#lesson-')
      ? 'jargon'
      : location.hash === '#animate'
        ? 'animator'
        : 'papers'
  );
  const [selectedPaperId, setSelectedPaperId] = useState<PaperId>('alexnet');
  const [selectedLevel, setSelectedLevel] = useState<AudienceLevel>('age5');
  const [studioMode, setStudioMode] = useState<StudioMode>('paragraphs');
  const [isDark, setIsDark] = useState(false);

  const paper = PAPERS_BY_ID[selectedPaperId];

  const openLesson = (id: string) => {
    history.replaceState(null, '', `#lesson-${id}`);
    setActiveView('jargon');
  };
  const openPaper = (id: PaperId) => {
    history.replaceState(null, '', location.pathname + location.search);
    setSelectedPaperId(id);
    setActiveView('papers');
    window.scrollTo({ top: 0 });
  };
  const paperIdx = PAPERS.findIndex((p) => p.id === selectedPaperId);
  const nextPaper = PAPERS[paperIdx + 1];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Keyboard shortcuts: Left/Right arrows glide across the 8 audience depth levels
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const curIdx = AUDIENCE_LEVELS.findIndex((l) => l.id === selectedLevel);
      if (e.key === 'ArrowRight' && curIdx < AUDIENCE_LEVELS.length - 1) {
        setSelectedLevel(AUDIENCE_LEVELS[curIdx + 1].id);
      } else if (e.key === 'ArrowLeft' && curIdx > 0) {
        setSelectedLevel(AUDIENCE_LEVELS[curIdx - 1].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedLevel]);

  return (
    <div className="min-h-screen bg-[var(--apple-bg)] text-[var(--apple-text)] transition-colors duration-300">
      {/* Apple Translucent Global Nav Bar */}
      <header className="sticky top-0 z-40 apple-glass border-x-0 border-t-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <motion.div
              layout
              className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-sm transition-colors duration-500"
              style={{ backgroundColor: paper.accentHex }}
            >
              🐼
            </motion.div>
            <div className="leading-none">
              <span className="font-semibold tracking-tight text-sm sm:text-[15px]">
                PandaExplains
              </span>
              <span className="hidden md:inline ml-2 text-[11px] text-[var(--apple-text-secondary)]">
                {PAPERS.length} Papers · {ML_JARGON_ITEMS.length} Lessons
              </span>
            </div>
          </div>

          {/* Compact Chronological Paper + Jargon Switcher in Nav */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-black/[0.045] dark:bg-white/[0.07]"
          >
            <button
              onClick={() => {
                setActiveView('jargon');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`relative shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                activeView === 'jargon'
                  ? 'text-white'
                  : 'text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
              }`}
            >
              {activeView === 'jargon' && (
                <motion.span
                  layoutId="nav-paper-pill"
                  transition={{ type: 'spring', ...APPLE_SPRING }}
                  className="absolute inset-0 rounded-full bg-[#0071E3] shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Basics</span>
              </span>
            </button>

            <button
              onClick={() => {
                setActiveView('animator');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`relative shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                activeView === 'animator'
                  ? 'text-white'
                  : 'text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
              }`}
            >
              {activeView === 'animator' && (
                <motion.span
                  layoutId="nav-paper-pill"
                  transition={{ type: 'spring', ...APPLE_SPRING }}
                  className="absolute inset-0 rounded-full bg-[#AF52DE] shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-1">
                <Wand2 className="w-3.5 h-3.5" />
                <span>Animate</span>
              </span>
            </button>

            <span className="w-px h-4 bg-black/10 dark:bg-white/15 mx-0.5" />

            {PAPERS.map((p) => {
              const active = activeView === 'papers' && p.id === selectedPaperId;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setActiveView('papers');
                    setSelectedPaperId(p.id);
                  }}
                  className={`relative shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-paper-pill"
                      transition={{ type: 'spring', ...APPLE_SPRING }}
                      className="absolute inset-0 rounded-full shadow-sm"
                      style={{ backgroundColor: p.accentHex }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span className="opacity-75 font-mono text-[10px]">{p.year}</span>
                    <span>
                      {p.shortTitle === 'Attention Is All You Need' ? 'Attention' : p.shortTitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Mobile Quick Switches + Dark/Light Mode */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveView((v) => (v === 'animator' ? 'papers' : 'animator'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                activeView === 'animator'
                  ? 'bg-[#AF52DE] text-white'
                  : 'apple-card text-[var(--apple-text)]'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>{activeView === 'animator' ? '5 Papers' : 'Animate'}</span>
            </button>

            <button
              onClick={() => {
                setActiveView((v) => (v === 'jargon' ? 'papers' : 'jargon'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                activeView === 'jargon'
                  ? 'bg-[#0071E3] text-white'
                  : 'apple-card text-[var(--apple-text)]'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{activeView === 'jargon' ? '5 Papers' : 'Basics'}</span>
            </button>

            <button
              onClick={() => setIsDark((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full apple-card text-xs font-medium text-[var(--apple-text)] hover:opacity-80 transition cursor-pointer"
              aria-label="Toggle dark mode"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-24 space-y-10">
        {activeView === 'jargon' ? (
          <Suspense fallback={<div className="h-[60vh] rounded-3xl apple-card animate-pulse" aria-label="Loading lessons" />}>
            <MLJargonLab onOpenPaper={openPaper} />
          </Suspense>
        ) : activeView === 'animator' ? (
          <Suspense fallback={<div className="h-[60vh] rounded-3xl apple-card animate-pulse" aria-label="Loading paper animator" />}>
            <PaperAnimatorStudio />
          </Suspense>
        ) : (
          <>
            {/* Apple Keynote Hero */}
            <section className="text-center max-w-3xl mx-auto space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', ...APPLE_SPRING }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full apple-card text-xs font-medium text-[var(--apple-text-secondary)]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--apple-blue)]" />
                <span>The 5 Papers That Built Modern AI — Explained Paragraph by Paragraph</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05, type: 'spring', ...APPLE_SPRING }}
                className="text-4xl sm:text-5xl md:text-[56px] font-semibold tracking-[-0.035em] leading-[1.06] text-[var(--apple-text)]"
              >
                From age 5 to PhD.
                <br />
                <span className="text-[var(--apple-text-secondary)]">
                  See inside the machine.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, type: 'spring', ...APPLE_SPRING }}
                className="text-base sm:text-lg text-[var(--apple-text-secondary)] leading-relaxed max-w-2xl mx-auto"
              >
                Five breakthroughs transformed gaming GPUs into ChatGPT in ten years. Explore every
                paper paragraph by paragraph with live inline motion diagrams, all eight depth
                levels, interactive 3D X-Ray models, and Socratic first-principles labs.
              </motion.p>

              <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  onClick={() => {
                    setActiveView('jargon');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium apple-card hover:border-[var(--apple-blue)]/60 transition cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-[var(--apple-blue)]" />
                  <span>
                    New to <strong>ML Basics</strong>?
                  </span>
                  <span className="text-[var(--apple-blue)] font-semibold">
                    23 Animated Lessons →
                  </span>
                </button>

                <button
                  onClick={() => {
                    setActiveView('animator');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium apple-card hover:border-[#AF52DE]/60 transition cursor-pointer"
                >
                  <Wand2 className="w-4 h-4 text-[#AF52DE]" />
                  <span>
                    Any field (Physics, Bio, arXiv, DOI)?
                  </span>
                  <span className="text-[#AF52DE] font-semibold">
                    Animate Any Paper →
                  </span>
                </button>
              </div>
            </section>

        {/* Chronological 5-Paper Lineage Strip (Full-box uniform highlight on active card) */}
        <section
          aria-label="Paper Lineage"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
        >
          {PAPERS.map((p) => {
            const active = p.id === selectedPaperId;
            return (
              <motion.button
                key={p.id}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', ...APPLE_SPRING }}
                onClick={() => setSelectedPaperId(p.id)}
                className={`relative text-left rounded-3xl p-4 sm:p-5 transition-all cursor-pointer overflow-hidden ${
                  active ? 'apple-card' : 'apple-card opacity-75 hover:opacity-100'
                }`}
                style={
                  active
                    ? {
                        background: `linear-gradient(145deg, ${p.accentHex}16 0%, ${p.accentHex}06 60%, var(--apple-surface) 100%)`,
                        border: `1.5px solid ${p.accentHex}`,
                        boxShadow: `0 12px 32px -14px ${p.accentHex}66`,
                      }
                    : undefined
                }
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-xs font-mono font-semibold"
                    style={{ color: p.accentHex }}
                  >
                    {p.year}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--apple-text-secondary)]">
                    0{p.order}/05
                  </span>
                </div>
                <div className="text-sm sm:text-[15px] font-semibold tracking-tight text-[var(--apple-text)] leading-snug">
                  {p.shortTitle === 'Attention Is All You Need'
                    ? 'Attention / Transformer'
                    : p.shortTitle}
                </div>
                <div className="mt-1.5 text-[11px] text-[var(--apple-text-secondary)] line-clamp-2 leading-relaxed">
                  {p.stats[0].label}:{' '}
                  <strong className="text-[var(--apple-text)]">{p.stats[0].value}</strong>
                </div>
              </motion.button>
            );
          })}
        </section>

        {/* Active Paper Hero & KPI Strip */}
        <motion.section
          key={paper.id}
          initial={{ opacity: 0.85, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', ...APPLE_SPRING }}
          className="rounded-[32px] p-6 sm:p-8 apple-card space-y-6 relative overflow-hidden"
        >
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-15"
            style={{ backgroundColor: paper.accentHex }}
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="text-xs font-semibold uppercase tracking-[0.08em]"
                  style={{ color: paper.accentHex }}
                >
                  {paper.eraTag} · {paper.year}
                </span>
                <span className="text-xs text-[var(--apple-text-secondary)]">·</span>
                <span className="text-xs text-[var(--apple-text-secondary)]">{paper.venue}</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--apple-text)]">
                {paper.fullTitle}
              </h2>

              <p className="text-sm sm:text-base text-[var(--apple-text-secondary)] leading-relaxed">
                {paper.oneLiner}
              </p>

              <p className="text-xs text-[var(--apple-text-secondary)] pt-0.5">{paper.authors}</p>
            </div>

            <a
              href={paper.url}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold text-white shadow-sm hover:opacity-90 transition self-start lg:self-end"
              style={{ backgroundColor: paper.accentHex }}
            >
              Read Original Paper
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* 4 Signature KPI Stat Cards */}
          <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {paper.stats.map((st) => (
              <div
                key={st.label}
                className="rounded-2xl p-4 bg-black/[0.025] dark:bg-white/[0.035] border border-[var(--apple-border)]"
              >
                <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--apple-text-secondary)]">
                  {st.label}
                </div>
                <div
                  className="text-xl sm:text-2xl font-semibold tracking-tight mt-0.5 font-mono"
                  style={{ color: paper.accentHex }}
                >
                  {st.value}
                </div>
                <div className="text-[11px] text-[var(--apple-text-secondary)] mt-1 leading-snug">
                  {st.detail}
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        <PaperPrereqs paperId={paper.id} accentHex={paper.accentHex} onOpenLesson={openLesson} />

        {/* Control Dock: 4-Studio Single-Line Tabs + 8-Level Depth Dial */}
        <section className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="inline-flex items-center p-1.5 rounded-full apple-card gap-1 overflow-x-auto max-w-full">
              {STUDIO_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = studioMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setStudioMode(tab.id)}
                    className={`relative shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="studio-mode-pill"
                        transition={{ type: 'spring', ...APPLE_SPRING }}
                        className="absolute inset-0 rounded-full shadow-sm"
                        style={{ backgroundColor: paper.accentHex }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] text-[var(--apple-text-secondary)] hidden sm:block shrink-0">
              Press <kbd className="px-1.5 py-0.5 rounded apple-card font-mono text-[10px]">←</kbd>{' '}
              <kbd className="px-1.5 py-0.5 rounded apple-card font-mono text-[10px]">→</kbd> to
              glide across all 8 depth levels
            </div>
          </div>

          {/* 8-Level Apple Depth Dial */}
          {(studioMode === 'paragraphs' || studioMode === 'explain') && (
            <div className="rounded-2xl sm:rounded-full p-1.5 apple-card overflow-x-auto">
              <div className="flex items-center justify-between gap-1 min-w-[640px]">
                {AUDIENCE_LEVELS.map((lvl) => {
                  const active = selectedLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      onClick={() => setSelectedLevel(lvl.id)}
                      className={`relative flex-1 px-2.5 py-2 rounded-xl sm:rounded-full text-xs font-medium transition-colors cursor-pointer text-center ${
                        active
                          ? 'text-[var(--apple-text)] font-semibold'
                          : 'text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="audience-depth-pill"
                          transition={{ type: 'spring', ...APPLE_SPRING }}
                          className="absolute inset-0 rounded-xl sm:rounded-full bg-black/[0.07] dark:bg-white/[0.14] border border-black/[0.06] dark:border-white/[0.12] shadow-xs"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">{lvl.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Active Studio Workspace */}
        <section>
          {studioMode === 'paragraphs' && (
            <ParagraphReaderStudio
              paper={paper}
              level={selectedLevel}
              onSelectLevel={setSelectedLevel}
              springConfig={APPLE_SPRING}
              onSelectPaper={setSelectedPaperId}
              nextPaper={nextPaper}
            />
          )}

          {studioMode === 'explain' && (
            <ExplainStudio
              paper={paper}
              level={selectedLevel}
              springConfig={APPLE_SPRING}
              onSelectPaper={setSelectedPaperId}
              nextPaper={nextPaper}
            />
          )}

          {studioMode === 'xray3d' && (
            <Suspense fallback={<div className="h-[520px] rounded-3xl apple-card animate-pulse" aria-label="Loading 3D lab" />}>
              <XRay3DLab paper={paper} isDark={isDark} />
            </Suspense>
          )}

          {studioMode === 'rederive' && (
            <RederiveStudio paper={paper} springConfig={APPLE_SPRING} />
          )}
        </section>
          </>
        )}
      </main>

      {/* Minimalist Apple Footer */}
      <footer className="border-t border-[var(--apple-border)] py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col items-center gap-2 text-center">
          <div className="text-sm font-medium text-[var(--apple-text-secondary)]">Created by Dr. Pritam Kumar Panda</div>
          <a
            href="https://github.com/pritampanda15/Understanding-Is-All-You-Need"
            target="_blank"
            rel="noreferrer"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--apple-text)] hover:text-[var(--apple-blue)] transition break-words"
          >
            Understanding Is All You Need
          </a>
        </div>
      </footer>
    </div>
  );
}
