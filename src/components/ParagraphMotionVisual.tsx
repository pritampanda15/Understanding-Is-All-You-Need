import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { PausedContext, StageFrame } from './stage';
import { ALEXNET_SCENES } from './scenes/alexnet';
import { RESNET_SCENES } from './scenes/resnet';
import { ATTENTION_SCENES } from './scenes/attention';
import { GPT3_SCENES } from './scenes/gpt3';
import { INSTRUCTGPT_SCENES } from './scenes/instructgpt';

interface ParagraphMotionVisualProps {
  paragraphId: string;
  accentHex: string;
  keyFactPill: string;
}

const SCENES = { ...ALEXNET_SCENES, ...RESNET_SCENES, ...ATTENTION_SCENES, ...GPT3_SCENES, ...INSTRUCTGPT_SCENES };

export function ParagraphMotionVisual({ paragraphId, accentHex, keyFactPill }: ParagraphMotionVisualProps) {
  // Respect reduced motion: start frozen on the first frame; the user can still press Play.
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const Scene = SCENES[paragraphId];
  if (!Scene) return null;

  return (
    <StageFrame accent={accentHex}>
      <div className="flex items-center justify-between gap-3 px-4 pt-3.5 pb-1">
        <span className="inline-flex items-center gap-2 min-w-0 text-[11px] font-medium text-white/70 tracking-[0.01em]">
          <span className="relative flex w-1.5 h-1.5 shrink-0">
            {!paused && <span className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ backgroundColor: accentHex }} />}
            <span className="relative w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
          </span>
          <span className="truncate">{keyFactPill}</span>
        </span>
        <button
          onClick={() => setPaused((p) => !p)}
          className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[11px] font-medium text-white/85 transition-colors cursor-pointer"
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          aria-pressed={paused}
        >
          {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          {paused ? 'Play' : 'Live'}
        </button>
      </div>
      <PausedContext.Provider value={paused}>
        <Scene key={paragraphId} accent={accentHex} />
      </PausedContext.Provider>
    </StageFrame>
  );
}
