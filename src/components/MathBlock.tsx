import { useMemo } from 'react';
import katex from 'katex';

interface MathBlockProps {
  latex: string;
  caption?: string;
  accentHex?: string;
}

export function MathBlock({ latex, caption, accentHex = '#0071E3' }: MathBlockProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <div
      className="rounded-2xl p-4 sm:p-5 border transition-colors"
      style={{
        background: `linear-gradient(135deg, ${accentHex}0D, transparent 70%)`,
        borderColor: `${accentHex}30`,
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <span
          className="text-[11px] font-semibold uppercase tracking-[0.08em]"
          style={{ color: accentHex }}
        >
          Core Mathematical Formulation
        </span>
        <span className="text-[11px] text-[var(--apple-text-secondary)] font-mono">KaTeX</span>
      </div>
      <div
        className="text-[var(--apple-text)] overflow-x-auto py-1"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {caption && (
        <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--apple-text-secondary)]">
          {caption}
        </p>
      )}
    </div>
  );
}
