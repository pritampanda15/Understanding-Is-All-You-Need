import { useEffect, useState } from 'react';

interface MathBlockProps {
  latex: string;
  caption?: string;
  accentHex?: string;
}

// KaTeX is ~270 kB, so it loads on first use instead of with the page.
let katexPromise: Promise<typeof import('katex')['default']> | null = null;
const loadKatex = () => (katexPromise ??= import('katex').then((m) => m.default));

export function MathBlock({ latex, caption, accentHex = '#0071E3' }: MathBlockProps) {
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    loadKatex()
      .then((k) => k.renderToString(latex, { displayMode: true, throwOnError: false, strict: false }))
      .catch(() => null)
      .then((out) => live && setHtml(out));
    return () => {
      live = false;
    };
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
      {html ? (
        <div className="text-[var(--apple-text)] overflow-x-auto py-1" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div className="text-[var(--apple-text)] overflow-x-auto py-3 font-mono text-xs min-h-[3.5rem]">{latex}</div>
      )}
      {caption && (
        <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--apple-text-secondary)]">
          {caption}
        </p>
      )}
    </div>
  );
}
