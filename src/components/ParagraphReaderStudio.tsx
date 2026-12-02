import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FileText,
  LayoutGrid,
  Focus,
  ArrowRight,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import type { AudienceLevel, PaperData, PaperId } from '../types/papers';
import { PAPER_PARAGRAPHS } from '../data/paragraphs';
import { AUDIENCE_LEVELS } from '../data/levels';
import { MathBlock } from './MathBlock';
import { ParagraphMotionVisual } from './ParagraphMotionVisual';

interface ParagraphReaderStudioProps {
  paper: PaperData;
  level: AudienceLevel;
  onSelectLevel: (lvl: AudienceLevel) => void;
  springConfig: { stiffness: number; damping: number };
  onSelectPaper: (id: PaperId) => void;
  nextPaper?: PaperData;
}

export function ParagraphReaderStudio({
  paper,
  level,
  onSelectLevel,
  springConfig,
  onSelectPaper,
  nextPaper,
}: ParagraphReaderStudioProps) {
  const [showAllLevels, setShowAllLevels] = useState(true);
  const paragraphs = PAPER_PARAGRAPHS[paper.id];
  const activeLevelMeta = AUDIENCE_LEVELS.find((l) => l.id === level) ?? AUDIENCE_LEVELS[0];

  const scrollToParagraph = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Reader Toolbar */}
      <div className="rounded-3xl p-4 sm:p-5 apple-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full"
              style={{ backgroundColor: `${paper.accentHex}18`, color: paper.accentHex }}
            >
              <FileText className="w-3.5 h-3.5" />
              Paragraph-by-Paragraph Motion Walkthrough
            </span>
            <span className="text-xs text-[var(--apple-text-secondary)]">
              {paragraphs.length} paper passages · live motion diagram + all 8 elaborative levels below each
            </span>
          </div>

          {/* Section Jump Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1.5">
            {paragraphs.map((p) => (
              <motion.button
                key={p.id}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => scrollToParagraph(p.id)}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/[0.045] dark:bg-white/[0.08] text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)] transition cursor-pointer"
              >
                ¶{p.paragraphNumber} · {p.sectionTag.split('·')[0].trim()}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Display Mode Switch: All 8 Levels Grid vs Focused Single Level */}
        <div className="shrink-0 inline-flex p-1 rounded-full bg-black/[0.05] dark:bg-white/[0.08] self-start lg:self-center">
          <button
            onClick={() => setShowAllLevels(true)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
              showAllLevels
                ? 'bg-[var(--apple-blue)] text-white shadow-sm'
                : 'text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            All 8 Levels Below
          </button>
          <button
            onClick={() => setShowAllLevels(false)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
              !showAllLevels
                ? 'bg-[var(--apple-blue)] text-white shadow-sm'
                : 'text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
            }`}
          >
            <Focus className="w-3.5 h-3.5" />
            Focused ({activeLevelMeta.shortLabel})
          </button>
        </div>
      </div>

      {/* Paragraph Cards Stream */}
      <div className="space-y-8">
        {paragraphs.map((para, idx) => (
          <motion.article
            key={para.id}
            id={para.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
              delay: Math.min(idx * 0.04, 0.16),
              type: 'spring',
              stiffness: springConfig.stiffness,
              damping: springConfig.damping,
            }}
            className="scroll-mt-24 rounded-[30px] overflow-hidden apple-card border"
          >
            {/* TOP HALF: Paper Content Passage + Live Inline Motion Visual */}
            <div className="p-6 sm:p-8 bg-black/[0.018] dark:bg-white/[0.02] border-b border-[var(--apple-border)] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-7 h-7 rounded-full text-xs font-mono font-bold text-white flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: paper.accentHex }}
                  >
                    ¶{para.paragraphNumber}
                  </span>
                  <span
                    className="text-xs font-semibold uppercase tracking-[0.07em]"
                    style={{ color: paper.accentHex }}
                  >
                    Paper Content · {para.sectionTag}
                  </span>
                </div>

                <span className="px-3 py-1 rounded-full text-[11px] font-mono font-medium bg-black/[0.05] dark:bg-white/[0.08] text-[var(--apple-text)]">
                  {para.keyFactPill}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--apple-text)]">
                {para.heading}
              </h3>

              {/* Uniform Full-Box Highlighted Paper Passage (NO partial left-edge stripe) */}
              <div
                className="rounded-2xl p-5 sm:p-6 transition-all"
                style={{
                  background: `linear-gradient(145deg, ${paper.accentHex}14 0%, ${paper.accentHex}06 55%, transparent 100%)`,
                  border: `1.5px solid ${paper.accentHex}52`,
                  boxShadow: `0 10px 30px -16px ${paper.accentHex}45`,
                }}
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span
                    className="text-[10px] font-mono font-semibold uppercase tracking-widest"
                    style={{ color: paper.accentHex }}
                  >
                    What This Section of {paper.shortTitle} ({paper.year}) Says
                  </span>
                  <a
                    href={paper.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--apple-blue)] hover:underline shrink-0"
                  >
                    Source Paper
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-sm sm:text-[15.5px] leading-[1.75] text-[var(--apple-text)]">
                  {para.paperPassageSummary}
                </p>
              </div>

              {/* Inline Live Animated Motion Diagram right inside the paragraph! */}
              <ParagraphMotionVisual
                paragraphId={para.id}
                accentHex={paper.accentHex}
                keyFactPill={para.keyFactPill}
              />

              {para.equationLatex && (
                <MathBlock latex={para.equationLatex} accentHex={paper.accentHex} />
              )}
            </div>

            {/* BOTTOM HALF: Elaborative Explainer Directly Below in All 8 Levels */}
            <div className="p-6 sm:p-8 bg-[var(--apple-surface)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: paper.accentHex }} />
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--apple-text-secondary)]">
                    {showAllLevels
                      ? 'Elaborative Explanation Below Across All 8 Mastery Levels'
                      : `Elaborative Explanation · ${activeLevelMeta.label} Level`}
                  </span>
                </div>

                {!showAllLevels && (
                  <div className="flex flex-wrap gap-1">
                    {AUDIENCE_LEVELS.map((lvl) => (
                      <button
                        key={lvl.id}
                        onClick={() => onSelectLevel(lvl.id)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium transition cursor-pointer ${
                          lvl.id === level
                            ? 'text-white'
                            : 'bg-black/[0.045] dark:bg-white/[0.08] text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
                        }`}
                        style={lvl.id === level ? { backgroundColor: paper.accentHex } : undefined}
                      >
                        {lvl.shortLabel}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <AnimatePresence mode="wait">
                {showAllLevels ? (
                  <motion.div
                    key="grid-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid md:grid-cols-2 gap-3.5"
                  >
                    {AUDIENCE_LEVELS.map((lvl) => {
                      const isSelected = lvl.id === level;
                      return (
                        <motion.button
                          key={lvl.id}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.992 }}
                          transition={{
                            type: 'spring',
                            stiffness: springConfig.stiffness,
                            damping: springConfig.damping,
                          }}
                          onClick={() => onSelectLevel(lvl.id)}
                          className={`text-left rounded-2xl p-4 sm:p-5 transition-all cursor-pointer space-y-2 ${
                            isSelected
                              ? ''
                              : 'bg-black/[0.02] dark:bg-white/[0.025] border border-[var(--apple-border)] hover:border-black/20 dark:hover:border-white/25'
                          }`}
                          style={
                            isSelected
                              ? {
                                  background: `linear-gradient(145deg, ${paper.accentHex}16 0%, ${paper.accentHex}08 100%)`,
                                  border: `1.5px solid ${paper.accentHex}75`,
                                  boxShadow: `0 8px 24px -14px ${paper.accentHex}55`,
                                }
                              : undefined
                          }
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-xs sm:text-[13px] font-semibold"
                              style={{ color: isSelected ? paper.accentHex : 'var(--apple-text)' }}
                            >
                              {lvl.label}
                            </span>
                            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[var(--apple-text-secondary)]">
                              {lvl.badge}
                            </span>
                          </div>
                          <p className="text-[13px] sm:text-sm leading-[1.68] text-[var(--apple-text)]">
                            {para.explainers[lvl.id]}
                          </p>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`single-${level}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{
                      type: 'spring',
                      stiffness: springConfig.stiffness,
                      damping: springConfig.damping,
                    }}
                    className="rounded-2xl p-5 sm:p-6 space-y-2.5"
                    style={{
                      background: `linear-gradient(145deg, ${paper.accentHex}14, ${paper.accentHex}05 70%, transparent)`,
                      border: `1.5px solid ${paper.accentHex}55`,
                      boxShadow: `0 10px 28px -16px ${paper.accentHex}45`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs font-semibold uppercase tracking-wider"
                        style={{ color: paper.accentHex }}
                      >
                        {activeLevelMeta.label} · {activeLevelMeta.badge}
                      </span>
                      <span className="text-[11px] text-[var(--apple-text-secondary)]">
                        {activeLevelMeta.readingTone}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base leading-[1.75] text-[var(--apple-text)]">
                      {para.explainers[level]}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Next Paper Transition Banner */}
      {nextPaper && paper.bridgeToNext && (
        <motion.button
          whileHover={{ scale: 1.008 }}
          whileTap={{ scale: 0.992 }}
          onClick={() => {
            onSelectPaper(nextPaper.id);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="w-full text-left rounded-3xl p-6 sm:p-7 apple-card border hover:border-[var(--apple-blue)]/50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
        >
          <div className="space-y-1.5 max-w-3xl">
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.08em]"
              style={{ color: nextPaper.accentHex }}
            >
              Next Paper in the Lineage · {nextPaper.year} {nextPaper.shortTitle}
            </span>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--apple-text)]">
              {paper.bridgeToNext}
            </p>
          </div>
          <span
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-white shadow-sm"
            style={{ backgroundColor: nextPaper.accentHex }}
          >
            Read {nextPaper.shortTitle}
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </span>
        </motion.button>
      )}
    </div>
  );
}
