import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Sparkles,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Video,
  FileCode2,
  Download,
  Copy,
  Check,
  KeyRound,
  Search,
  Upload,
  ExternalLink,
  Wand2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  CROSS_DOMAIN_PRESETS,
  ingestPaperFromInput,
  searchPapersOpenAlex,
  type GeneratedAnimationPlan,
  type PaperSearchHit,
  type VisualEngineType,
} from '../utils/paperIngest';
import { buildAIEnhancedPlan, buildInstantAnimationPlan } from '../utils/paperAnimator';
import { PaperAnimatorCanvas, type PaperCanvasHandle } from './PaperAnimatorCanvas';
import { MathBlock } from './MathBlock';

const APPLE_SPRING = { stiffness: 360, damping: 32 };

const ENGINE_OPTIONS: Array<{ id: VisualEngineType; label: string }> = [
  { id: 'wave-interference', label: 'Wave / Field' },
  { id: 'molecular-fold', label: '3D Molecular Fold' },
  { id: 'pipeline-flow', label: 'Pipeline Flow' },
  { id: 'metric-race', label: 'Metric Chart' },
  { id: 'network-graph', label: 'Concept Graph' },
  { id: 'diffusion-field', label: 'Particle Field' },
  { id: 'attention-matrix', label: 'Coupling Matrix' },
  { id: 'impact-constellation', label: 'Impact Orbit' },
];

type ExportTab = 'none' | 'hyperframes' | 'manim' | 'motionmd';
type ExplainTier = 'kid' | 'plain' | 'undergrad' | 'scientist';

export function PaperAnimatorStudio() {
  const [inputValue, setInputValue] = useState(CROSS_DOMAIN_PRESETS[0].query);
  const [plan, setPlan] = useState<GeneratedAnimationPlan>(() =>
    buildInstantAnimationPlan(CROSS_DOMAIN_PRESETS[0].paper)
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchHits, setSearchHits] = useState<PaperSearchHit[]>([]);

  // Cinema playback state
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [voiceOn, setVoiceOn] = useState(false);
  const [explainTier, setExplainTier] = useState<ExplainTier>('plain');

  // Video recording (.webm) state
  const [isRecording, setIsRecording] = useState(false);
  const canvasHandleRef = useRef<PaperCanvasHandle | null>(null);

  // Code export drawer
  const [exportTab, setExportTab] = useState<ExportTab>('none');
  const [copied, setCopied] = useState(false);

  // Optional BYOK AI mode (stored strictly in localStorage)
  const [showByok, setShowByok] = useState(false);
  const [aiProvider, setAiProvider] = useState<'gemini' | 'openai'>('gemini');
  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem('panda_byok_key') || '';
    } catch {
      return '';
    }
  });

  const currentScene = plan.scenes[sceneIdx] ?? plan.scenes[0];

  // Auto-advance timeline
  useEffect(() => {
    if (!isPlaying) return;
    const durationMs = currentScene.durationSec * 1000;
    const stepMs = 50;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + stepMs / durationMs;
        if (next >= 1) {
          setSceneIdx((idx) => (idx + 1) % plan.scenes.length);
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentScene.durationSec, plan.scenes.length]);

  // Synchronized Web Speech API Voice Narration (arXivisual VoiceoverScene equivalent!)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (!voiceOn) return;

    const utter = new SpeechSynthesisUtterance(currentScene.narration);
    utter.rate = 1.02;
    utter.pitch = 1.0;
    window.speechSynthesis.speak(utter);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [voiceOn, sceneIdx, currentScene.narration]);

  const handleAnimate = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? inputValue).trim();
    if (!q) return;
    setLoading(true);
    setErrorMsg(null);
    setSearchHits([]);
    try {
      const ingested = await ingestPaperFromInput(q);
      let generated: GeneratedAnimationPlan;
      if (apiKey.trim()) {
        try {
          generated = await buildAIEnhancedPlan(ingested, aiProvider, apiKey.trim());
        } catch {
          // Graceful fallback to instant compiler if key is invalid or quota hit
          generated = buildInstantAnimationPlan(ingested);
        }
      } else {
        generated = buildInstantAnimationPlan(ingested);
      }
      setPlan(generated);
      setSceneIdx(0);
      setProgress(0);
      setIsPlaying(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load paper.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchTitles = async () => {
    const q = inputValue.trim();
    if (!q || q.length < 3) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const hits = await searchPapersOpenAlex(q);
      setSearchHits(hits);
      if (hits.length === 0) {
        setErrorMsg(`No OpenAlex papers found matching "${q}".`);
      }
    } catch {
      setErrorMsg('Search failed — check your connection or paste an arXiv ID/abstract.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '').slice(0, 6000);
      if (text.trim()) {
        setInputValue(text);
        void handleAnimate(text);
      }
    };
    reader.readAsText(file);
  };

  const overrideSceneEngine = (engine: VisualEngineType) => {
    setPlan((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s, i) => (i === sceneIdx ? { ...s, visualEngine: engine } : s)),
    }));
  };

  // Native In-Browser WebM Video Export via canvas.captureStream + MediaRecorder!
  const handleRecordWebM = () => {
    const canvas = canvasHandleRef.current?.getCanvas();
    if (!canvas || typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      setErrorMsg('Your browser does not support native Canvas MediaRecorder video export.');
      return;
    }

    setIsRecording(true);
    setSceneIdx(0);
    setProgress(0);
    setIsPlaying(true);

    const stream = canvas.captureStream(30);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_500_000 });
    const chunks: Blob[] = [];

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = plan.paper.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 42);
      a.href = url;
      a.download = `${slug}-animation.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setIsRecording(false);
    };

    recorder.start();
    // Record a clean 12-second multi-scene highlight reel (or stop earlier)
    const sceneSwap = window.setInterval(() => {
      setSceneIdx((idx) => (idx + 1) % plan.scenes.length);
      setProgress(0);
    }, 2400);

    window.setTimeout(() => {
      window.clearInterval(sceneSwap);
      if (recorder.state !== 'inactive') recorder.stop();
    }, 12200);
  };

  const downloadTextFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyActiveCode = async () => {
    const txt =
      exportTab === 'hyperframes'
        ? plan.hyperframesHtml
        : exportTab === 'manim'
          ? plan.manimCode
          : plan.motionMd;
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      {/* Apple Keynote Hero */}
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', ...APPLE_SPRING }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full apple-card text-xs font-medium text-[var(--apple-text-secondary)]"
        >
          <Wand2 className="w-3.5 h-3.5 text-[#0071E3]" />
          <span>Universal Paper-to-Animation Studio · Inspired by arXivisual · Works for Any Field</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04, type: 'spring', ...APPLE_SPRING }}
          className="text-4xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.08] text-[var(--apple-text)]"
        >
          Any research paper.
          <br />
          <span className="text-[var(--apple-text-secondary)]">Instant animated story.</span>
        </motion.h1>

        <p className="text-base sm:text-lg text-[var(--apple-text-secondary)] leading-relaxed max-w-2xl mx-auto">
          Paste any arXiv link, Nature/Science DOI, paper title, or raw abstract—Physics, Biology,
          Quantum, Economics, or AI—to generate a 5-scene narrated canvas animation, WebM video,
          and runnable ManimCE script directly in your browser.
        </p>
      </section>

      {/* Universal Paper Ingest Bar */}
      <section className="rounded-[30px] p-5 sm:p-6 apple-card space-y-4">
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--apple-text-secondary)]" />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleAnimate();
              }}
              placeholder="Paste arXiv URL/ID (e.g. 1602.03837), DOI (10.1038/...), paper title, or abstract…"
              className="w-full pl-11 pr-4 py-3 rounded-2xl text-sm bg-black/[0.04] dark:bg-white/[0.07] border border-[var(--apple-border)] text-[var(--apple-text)] placeholder:text-[var(--apple-text-secondary)] focus:outline-none focus:border-[var(--apple-blue)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void handleAnimate()}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-60 transition shadow-sm cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? 'Animating…' : 'Animate Paper'}</span>
            </button>

            <button
              onClick={() => void handleSearchTitles()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-2xl text-xs font-medium apple-card hover:opacity-80 transition cursor-pointer"
              title="Search OpenAlex for matching papers by title"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>

            <label
              className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-2xl text-xs font-medium apple-card hover:opacity-80 transition cursor-pointer"
              title="Upload .txt or .md paper text"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Upload Text</span>
              <input type="file" accept=".txt,.md,.tex" onChange={handleFileUpload} className="hidden" />
            </label>

            <button
              onClick={() => setShowByok((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-3 rounded-2xl text-xs font-medium border transition cursor-pointer ${
                apiKey.trim()
                  ? 'bg-[#30D158]/15 border-[#30D158]/50 text-[#1B8A3C] dark:text-[#30D158]'
                  : 'apple-card text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
              }`}
              title="Optional: Add Gemini or OpenAI API key for custom LLM-written scenes"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{apiKey.trim() ? 'AI Key Active' : 'AI Mode (Optional)'}</span>
            </button>
          </div>
        </div>

        {/* Optional BYOK AI Key Drawer */}
        <AnimatePresence>
          {showByok && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-2xl p-4 bg-black/[0.03] dark:bg-white/[0.04] border border-[var(--apple-border)] flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="inline-flex p-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] shrink-0">
                  {(['gemini', 'openai'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setAiProvider(p)}
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize cursor-pointer ${
                        aiProvider === p ? 'bg-[var(--apple-blue)] text-white' : 'text-[var(--apple-text-secondary)]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    try {
                      localStorage.setItem('panda_byok_key', e.target.value);
                    } catch {
                      // ignore
                    }
                  }}
                  placeholder={`Optional ${aiProvider === 'gemini' ? 'Gemini' : 'OpenAI'} API key (kept strictly in your browser)`}
                  className="flex-1 px-3.5 py-2 rounded-xl text-xs bg-[var(--apple-surface)] border border-[var(--apple-border)] text-[var(--apple-text)] focus:outline-none focus:border-[var(--apple-blue)]"
                />
                <span className="text-[11px] text-[var(--apple-text-secondary)]">
                  Leave empty for 100% free instant local mode.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cross-Domain One-Click Presets (Physics, Biology, Biotech, Quantum, AI, Networks) */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--apple-text-secondary)]">
            Try Any Science Field Instantly (1 Click):
          </div>
          <div className="flex flex-wrap gap-2">
            {CROSS_DOMAIN_PRESETS.map((preset) => {
              const active = plan.paper.id === preset.paper.id;
              return (
                <button
                  key={preset.label}
                  onClick={() => {
                    setInputValue(preset.query);
                    setPlan(buildInstantAnimationPlan(preset.paper));
                    setSceneIdx(0);
                    setProgress(0);
                    setIsPlaying(true);
                    setErrorMsg(null);
                    setSearchHits([]);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'text-white shadow-sm'
                      : 'bg-black/[0.045] dark:bg-white/[0.08] text-[var(--apple-text)] hover:opacity-85'
                  }`}
                  style={active ? { backgroundColor: plan.accentHex } : undefined}
                >
                  <span>{preset.emoji}</span>
                  <span>{preset.label}</span>
                  <span className="text-[10px] opacity-70 font-mono">· {preset.field}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* OpenAlex Search Results Picker */}
        {searchHits.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-[var(--apple-border)]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--apple-text-secondary)]">
              Select a Paper to Animate:
            </div>
            <div className="grid gap-1.5">
              {searchHits.map((hit) => (
                <button
                  key={hit.id}
                  onClick={() => {
                    const target = hit.arxivId || hit.doi || hit.title;
                    setInputValue(target);
                    void handleAnimate(target);
                  }}
                  className="text-left p-3 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] border border-[var(--apple-border)] flex items-center justify-between gap-3 transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-[var(--apple-text)] truncate">
                      {hit.title}
                    </div>
                    <div className="text-[11px] text-[var(--apple-text-secondary)] truncate">
                      {hit.authors} · {hit.year} · {hit.venue}
                    </div>
                  </div>
                  <span className="shrink-0 text-[10px] font-mono px-2.5 py-1 rounded-full bg-black/[0.06] dark:bg-white/[0.1] text-[var(--apple-text)]">
                    {hit.citations.toLocaleString()} cites
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-2xl px-4 py-3 bg-[#FF3B30]/10 border border-[#FF3B30]/35 text-xs text-[#FF3B30] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </section>

      {/* Active Paper Header + Live Cinema Stage */}
      <section className="rounded-[32px] overflow-hidden apple-card border shadow-lg">
        {/* Paper Metadata Banner */}
        <div className="p-5 sm:p-7 border-b border-[var(--apple-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="px-2.5 py-0.5 rounded-full font-mono font-semibold uppercase tracking-wider text-[10.5px]"
                style={{ backgroundColor: `${plan.accentHex}1F`, color: plan.accentHex }}
              >
                {plan.paper.domain} · {plan.paper.year}
              </span>
              <span className="text-[var(--apple-text-secondary)]">{plan.paper.venue}</span>
              <span className="text-[var(--apple-text-secondary)]">·</span>
              <span className="text-[11px] font-mono text-[var(--apple-text-secondary)]">
                {plan.generatedBy === 'ai-byok' ? 'AI-Enhanced Scenes' : 'Instant Local Compiler'}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--apple-text)]">
              {plan.paper.title}
            </h2>
            <p className="text-xs text-[var(--apple-text-secondary)]">
              {plan.paper.authors.join(', ')}
              {plan.paper.citationCount
                ? ` · ${plan.paper.citationCount.toLocaleString()} citations`
                : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {plan.paper.url && (
              <a
                href={plan.paper.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium apple-card hover:opacity-80 transition"
              >
                <span>Source Paper</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            <button
              onClick={handleRecordWebM}
              disabled={isRecording}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white shadow-sm transition cursor-pointer disabled:opacity-70"
              style={{ backgroundColor: isRecording ? '#FF3B30' : plan.accentHex }}
            >
              <Video className="w-3.5 h-3.5" />
              <span>{isRecording ? 'Recording 12s Video…' : 'Export .webm Video'}</span>
            </button>
          </div>
        </div>

        {/* Live Animated Canvas Stage */}
        <PaperAnimatorCanvas
          ref={canvasHandleRef}
          paper={plan.paper}
          scene={currentScene}
          sceneIndex={sceneIdx}
          totalScenes={plan.scenes.length}
          paused={!isPlaying}
          progress={progress}
          height={350}
        />

        {/* Cinema Transport + Voiceover + Visual Engine Switcher + Export Controls */}
        <div className="p-4 sm:p-6 bg-[var(--apple-surface)] border-t border-[var(--apple-border)] space-y-4">
          {/* 5-Scene Interactive Timeline Track */}
          <div className="grid grid-cols-5 gap-2">
            {plan.scenes.map((s, idx) => {
              const fill =
                idx < sceneIdx ? 100 : idx === sceneIdx ? Math.round(progress * 100) : 0;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setSceneIdx(idx);
                    setProgress(0);
                  }}
                  className="text-left group cursor-pointer"
                >
                  <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden mb-1.5">
                    <div
                      className="h-full rounded-full transition-all duration-75"
                      style={{ width: `${fill}%`, backgroundColor: plan.accentHex }}
                    />
                  </div>
                  <div
                    className={`text-[11px] font-medium truncate ${
                      idx === sceneIdx
                        ? 'text-[var(--apple-text)] font-semibold'
                        : 'text-[var(--apple-text-secondary)] group-hover:text-[var(--apple-text)]'
                    }`}
                  >
                    0{idx + 1}. {s.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  setSceneIdx((idx) => (idx - 1 + plan.scenes.length) % plan.scenes.length);
                  setProgress(0);
                }}
                className="p-2 rounded-full apple-card hover:opacity-80 cursor-pointer"
                aria-label="Previous scene"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsPlaying((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white shadow-sm cursor-pointer"
                style={{ backgroundColor: plan.accentHex }}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                onClick={() => {
                  setSceneIdx((idx) => (idx + 1) % plan.scenes.length);
                  setProgress(0);
                }}
                className="p-2 rounded-full apple-card hover:opacity-80 cursor-pointer"
                aria-label="Next scene"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                onClick={() => setVoiceOn((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                  voiceOn
                    ? 'bg-[#30D158] text-black border-transparent font-semibold'
                    : 'apple-card text-[var(--apple-text)] hover:opacity-80'
                }`}
              >
                {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{voiceOn ? 'Voiceover ON' : 'Voice Narrate'}</span>
              </button>
            </div>

            {/* Export HyperFrames, ManimCE & Motion.md Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setExportTab((t) => (t === 'hyperframes' ? 'none' : 'hyperframes'))}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                  exportTab === 'hyperframes'
                    ? 'bg-[#AF52DE] text-white border-transparent'
                    : 'apple-card text-[var(--apple-text)] hover:opacity-80'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>HyperFrames (.html → MP4)</span>
              </button>

              <button
                onClick={() => setExportTab((t) => (t === 'manim' ? 'none' : 'manim'))}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                  exportTab === 'manim'
                    ? 'bg-[var(--apple-blue)] text-white border-transparent'
                    : 'apple-card text-[var(--apple-text)] hover:opacity-80'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>ManimCE (.py)</span>
              </button>

              <button
                onClick={() => setExportTab((t) => (t === 'motionmd' ? 'none' : 'motionmd'))}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                  exportTab === 'motionmd'
                    ? 'bg-[var(--apple-blue)] text-white border-transparent'
                    : 'apple-card text-[var(--apple-text)] hover:opacity-80'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>Motion.md</span>
              </button>
            </div>
          </div>

          {/* Visual Engine Override Strip for Current Scene */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--apple-border)]">
            <span className="text-[11px] font-medium text-[var(--apple-text-secondary)] mr-1">
              Scene 0{sceneIdx + 1} Visual Engine:
            </span>
            {ENGINE_OPTIONS.map((eng) => {
              const active = currentScene.visualEngine === eng.id;
              return (
                <button
                  key={eng.id}
                  onClick={() => overrideSceneEngine(eng.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'bg-black/[0.045] dark:bg-white/[0.08] text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
                  }`}
                  style={active ? { backgroundColor: plan.accentHex } : undefined}
                >
                  {eng.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Collapsible ManimCE / Motion.md Export Code Panel */}
      <AnimatePresence>
        {exportTab !== 'none' && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-3xl p-5 bg-[#111116] text-[#E5E5EA] border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#64D2FF]">
                  {exportTab === 'hyperframes'
                    ? 'index.html · HyperFrames 1920×1080 Composition (render with: hyperframes render)'
                    : exportTab === 'manim'
                      ? 'manim_scene.py · Runnable 3Blue1Brown ManimCE Storyboard'
                      : 'Motion.md · OpenMotion Declarative Film Script'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => void copyActiveCode()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#30D158]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={() =>
                      downloadTextFile(
                        exportTab === 'hyperframes'
                          ? 'index.html'
                          : exportTab === 'manim'
                            ? 'manim_scene.py'
                            : 'Motion.md',
                        exportTab === 'hyperframes'
                          ? plan.hyperframesHtml
                          : exportTab === 'manim'
                            ? plan.manimCode
                            : plan.motionMd
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#0071E3] text-white hover:opacity-90 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
              <pre className="text-[11.5px] font-mono leading-relaxed overflow-x-auto max-h-80 text-[#D4D4D8]">
                {exportTab === 'hyperframes'
                  ? plan.hyperframesHtml
                  : exportTab === 'manim'
                    ? plan.manimCode
                    : plan.motionMd}
              </pre>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Active Scene Narrated Breakdown + Multi-Level Explainer (Uniform Full-Box Highlight) */}
      <section className="rounded-[30px] p-6 sm:p-8 apple-card border space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className="text-xs font-semibold uppercase tracking-[0.08em]"
              style={{ color: plan.accentHex }}
            >
              Scene 0{currentScene.stepNumber} Breakdown · {currentScene.role}
            </span>
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--apple-text)] mt-0.5">
              {currentScene.title}
            </h3>
          </div>

          <div className="inline-flex p-1 rounded-full bg-black/[0.05] dark:bg-white/[0.08] gap-1">
            {(
              [
                { id: 'kid', label: '5-Year-Old' },
                { id: 'plain', label: 'Plain English' },
                { id: 'undergrad', label: 'Undergrad' },
                { id: 'scientist', label: 'Scientist' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setExplainTier(t.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  explainTier === t.id
                    ? 'text-white shadow-xs'
                    : 'text-[var(--apple-text-secondary)] hover:text-[var(--apple-text)]'
                }`}
                style={explainTier === t.id ? { backgroundColor: plan.accentHex } : undefined}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Full-box highlighted source excerpt */}
        <div
          className="rounded-2xl p-5 space-y-1.5"
          style={{
            background: `linear-gradient(145deg, ${plan.accentHex}14 0%, ${plan.accentHex}05 60%, transparent 100%)`,
            border: `1.5px solid ${plan.accentHex}48`,
          }}
        >
          <div
            className="text-[10.5px] font-mono font-semibold uppercase tracking-widest"
            style={{ color: plan.accentHex }}
          >
            Extracted Paper Passage
          </div>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--apple-text)]">
            {currentScene.sourceExcerpt}
          </p>
        </div>

        {currentScene.equationLatex && (
          <MathBlock latex={currentScene.equationLatex} accentHex={plan.accentHex} />
        )}

        {/* Active Depth Explanation + Narration Script */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl p-5 bg-black/[0.025] dark:bg-white/[0.03] border border-[var(--apple-border)] space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--apple-text-secondary)]">
              Explained Simply ({explainTier})
            </div>
            <p className="text-sm leading-relaxed text-[var(--apple-text)]">
              {currentScene.levels[explainTier]}
            </p>
          </div>

          <div className="rounded-2xl p-5 bg-black/[0.025] dark:bg-white/[0.03] border border-[var(--apple-border)] space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--apple-text-secondary)]">
              Voiceover Narration Beat
            </div>
            <p className="text-sm leading-relaxed text-[var(--apple-text)] italic">
              &ldquo;{currentScene.narration}&rdquo;
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
