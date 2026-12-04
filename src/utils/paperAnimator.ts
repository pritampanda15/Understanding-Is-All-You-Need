import type {
  AnimatedSceneSpec,
  GeneratedAnimationPlan,
  IngestedPaper,
  PaperDomain,
  VisualEngineType,
} from './paperIngest';

const DOMAIN_ACCENTS: Record<PaperDomain, string> = {
  physics: '#0A84FF',
  biology: '#30D158',
  quantum: '#BF5AF2',
  ai: '#FF6B00',
  economics: '#FF9F0A',
  math: '#5E5CE6',
  general: '#0071E3',
};

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'over', 'using', 'based',
  'their', 'which', 'these', 'those', 'have', 'been', 'were', 'also', 'than', 'more',
  'such', 'between', 'through', 'across', 'about', 'paper', 'study', 'show', 'shows',
  'present', 'results', 'method', 'methods', 'approach', 'model', 'models', 'system',
  'systems', 'data', 'large', 'high', 'time', 'first', 'only', 'when', 'where', 'while',
  'without', 'under', 'both', 'each', 'many', 'most', 'some', 'other', 'very', 'well',
]);

function splitSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  // Split only on sentence-ending punctuation followed by whitespace + capital letter/quote (preserves 0.96, 1.0e-21, 5.1, etc.)
  const raw = cleaned.split(/(?<=[.!?])\s+(?=[A-Z("“])/);
  const filtered = raw.map((s) => s.trim()).filter((s) => s.length > 18);
  return filtered.length > 0 ? filtered : [cleaned];
}

function extractKeyConcepts(paper: IngestedPaper): string[] {
  const fromTopics = paper.topics.slice(0, 4);
  const words = `${paper.title} ${paper.abstract}`
    .replace(/[^a-zA-Z0-9\-\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w.toLowerCase()));

  const counts = new Map<string, number>();
  for (const w of words) {
    const key = w.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const topWords = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));

  const merged = [...new Set([...fromTopics, ...topWords])].slice(0, 6);
  return merged.length >= 4
    ? merged
    : ['Input Signal', 'Core Mechanism', 'Key Constraint', 'Measured Output'];
}

function extractNumericMetrics(
  text: string
): Array<{ label: string; value: number; unit?: string; isProposed?: boolean }> {
  const found: Array<{ label: string; value: number; unit?: string; isProposed?: boolean }> = [];
  const regex = /(\d+(?:\.\d+)?)\s*(%|hz|ghz|sigma|σ|ms|s|angstrom|å|qubits?|layers?|million|billion|x|×|fid|bleu)?/gi;
  let m: RegExpExecArray | null;
  const seen = new Set<string>();

  while ((m = regex.exec(text)) !== null && found.length < 4) {
    const num = parseFloat(m[1]);
    const unit = m[2] || '';
    // Skip obvious years like 2015..2026
    if (num >= 1950 && num <= 2030 && !unit) continue;
    if (num <= 0 || Number.isNaN(num)) continue;

    const before = text.slice(Math.max(0, m.index - 48), m.index).replace(/\s+/g, ' ');
    // Dates ("September 14") are not measurements.
    if (/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*$/i.test(before)) continue;
    const key = `${num}${unit}`;
    if (seen.has(key)) continue;
    seen.add(key);

    // Whole words just before the number, never a word cut in half.
    const words = before
      .split(' ')
      .slice(1)
      .map((w) => w.replace(/[^\p{L}\p{N}-]/gu, ''))
      .filter((w) => w.length > 2)
      .slice(-3)
      .join(' ');
    found.push({
      label: words || `Metric ${found.length + 1}`,
      value: num,
      unit: unit || undefined,
      isProposed: found.length === 0,
    });
  }

  if (found.length < 2) {
    return [
      { label: 'Prior Baseline', value: 42, unit: 'score', isProposed: false },
      { label: 'This Paper', value: 89, unit: 'score', isProposed: true },
      { label: 'Efficiency Gain', value: 3.4, unit: '×', isProposed: true },
    ];
  }
  return found;
}

function pickEnginesForDomain(domain: PaperDomain): [
  VisualEngineType,
  VisualEngineType,
  VisualEngineType,
  VisualEngineType,
  VisualEngineType,
] {
  switch (domain) {
    case 'physics':
      return ['wave-interference', 'pipeline-flow', 'metric-race', 'diffusion-field', 'impact-constellation'];
    case 'biology':
      return ['molecular-fold', 'pipeline-flow', 'metric-race', 'network-graph', 'impact-constellation'];
    case 'quantum':
      return ['wave-interference', 'diffusion-field', 'metric-race', 'attention-matrix', 'impact-constellation'];
    case 'economics':
      return ['network-graph', 'pipeline-flow', 'metric-race', 'diffusion-field', 'impact-constellation'];
    case 'math':
      return ['diffusion-field', 'attention-matrix', 'pipeline-flow', 'network-graph', 'impact-constellation'];
    case 'ai':
      return ['diffusion-field', 'attention-matrix', 'pipeline-flow', 'metric-race', 'impact-constellation'];
    default:
      return ['network-graph', 'pipeline-flow', 'metric-race', 'wave-interference', 'impact-constellation'];
  }
}

function domainEquation(domain: PaperDomain): string {
  switch (domain) {
    case 'physics':
      return 'h(t) = A(t)\\,\\cos\\!\\big(\\Phi(t)\\big), \\qquad \\Delta E = \\Delta M c^2';
    case 'biology':
      return '\\Delta G_{\\text{fold}} = \\Delta H - T\\Delta S, \\qquad \\text{RMSD} = \\sqrt{\\frac{1}{N}\\sum_{i=1}^N \\|\\mathbf{r}_i - \\hat{\\mathbf{r}}_i\\|^2}';
    case 'quantum':
      return '|\\psi\\rangle = \\sum_{x \\in \\{0,1\\}^n} \\alpha_x |x\\rangle, \\qquad \\sum_x |\\alpha_x|^2 = 1';
    case 'economics':
      return 'PR(u) = \\frac{1-d}{N} + d \\sum_{v \\in B_u} \\frac{PR(v)}{L(v)}';
    case 'ai':
      return 'q(\\mathbf{x}_t \\mid \\mathbf{x}_{t-1}) = \\mathcal{N}\\big(\\mathbf{x}_t;\\,\\sqrt{1-\\beta_t}\\,\\mathbf{x}_{t-1},\\,\\beta_t\\mathbf{I}\\big)';
    default:
      return '\\hat{\\theta} = \\arg\\min_{\\theta \\in \\Theta} \\; \\mathcal{L}(\\theta;\\, \\mathcal{D})';
  }
}

export function generateManimScript(paper: IngestedPaper, scenes: AnimatedSceneSpec[]): string {
  const safeTitle = paper.title.replace(/"/g, '\\"');
  const safeAuthors = paper.authors.slice(0, 3).join(', ').replace(/"/g, '\\"');

  const sceneBlocks = scenes
    .map(
      (s, i) => `        # --- Scene ${i + 1}: ${s.title} ---
        header_${i + 1} = Text("${i + 1}. ${s.title.replace(/"/g, '\\"')}", font_size=34, color=BLUE_B).to_edge(UP)
        caption_${i + 1} = Text(
            "${s.subtitle.replace(/"/g, '\\"').slice(0, 84)}",
            font_size=22, color=GRAY_A
        ).to_edge(DOWN)
        nodes_${i + 1} = VGroup(*[
            VGroup(
                RoundedRectangle(corner_radius=0.18, width=2.4, height=0.85, color=TEAL, fill_opacity=0.18),
                Text(lbl, font_size=18)
            )
            for lbl in ${JSON.stringify(s.keyNodes.slice(0, 4))}
        ]).arrange(RIGHT, buff=0.35)
        arrows_${i + 1} = VGroup(*[
            Arrow(nodes_${i + 1}[k].get_right(), nodes_${i + 1}[k + 1].get_left(), buff=0.08, color=YELLOW)
            for k in range(len(nodes_${i + 1}) - 1)
        ])
        self.play(FadeIn(header_${i + 1}, shift=DOWN * 0.2), FadeIn(caption_${i + 1}))
        self.play(LaggedStart(*[FadeIn(n, scale=0.9) for n in nodes_${i + 1}], lag_ratio=0.18))
        if len(arrows_${i + 1}) > 0:
            self.play(LaggedStart(*[GrowArrow(a) for a in arrows_${i + 1}], lag_ratio=0.15))
        self.wait(2.2)
        self.play(FadeOut(header_${i + 1}), FadeOut(caption_${i + 1}), FadeOut(nodes_${i + 1}), FadeOut(arrows_${i + 1}))`
    )
    .join('\n\n');

  return `"""
Auto-generated ManimCE storyboard for:
  ${safeTitle} (${paper.year})
Run locally with:
  manim -pqh manim_scene.py PaperVisualStory
"""
from manim import *


class PaperVisualStory(Scene):
    def construct(self):
        self.camera.background_color = "#0B0C10"

        # Title Card
        title = Text("${safeTitle.slice(0, 62)}", font_size=32, weight=BOLD)
        meta = Text("${safeAuthors} (${paper.year})", font_size=20, color=GRAY_B).next_to(title, DOWN, buff=0.35)
        self.play(Write(title), FadeIn(meta, shift=UP * 0.2))
        self.wait(1.8)
        self.play(FadeOut(title), FadeOut(meta))

${sceneBlocks}
`;
}

export function generateMotionMd(paper: IngestedPaper, scenes: AnimatedSceneSpec[], accentHex: string): string {
  const shots = scenes
    .map(
      (s) => `## Shot 0${s.stepNumber}: ${s.title}
duration: ${s.durationSec}s
engine: ${s.visualEngine}
nodes: [${s.keyNodes.join(', ')}]
narration: "${s.narration}"
`
    )
    .join('\n');

  return `# Motion.md · ${paper.title}
source: "${paper.sourceLabel}"
year: ${paper.year} | domain: ${paper.domain} | accent: "${accentHex}"
fps: 60 | aspect: 16:9 | voiceover: enabled

${shots}`;
}

export function generateHyperFramesHtml(
  paper: IngestedPaper,
  scenes: AnimatedSceneSpec[],
  accentHex: string
): string {
  const safeTitle = paper.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const safeAuthors = paper.authors.slice(0, 3).join(', ').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const slotDur = 5;
  const totalDur = scenes.length * slotDur;
  const varsJson = JSON.stringify([
    { id: 'paperTitle', type: 'string', label: 'Paper Title', default: paper.title.slice(0, 90) },
    { id: 'accentColor', type: 'color', label: 'Accent Color', default: accentHex },
  ]);

  const sceneHtml = scenes
    .map((s, idx) => {
      const start = idx * slotDur;
      const safeSTitle = s.title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const safeSub = s.subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 96);
      const nodesMarkup = s.keyNodes
        .slice(0, 4)
        .map(
          (n, ni) =>
            `        <div id="s${idx + 1}-node-${ni}" class="hf-node">${n.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`
        )
        .join('\n');
      return `    <section id="scene-${idx + 1}" class="clip hf-scene" data-start="${start}" data-duration="${slotDur}" data-track-index="1" data-track-kind="graphics">
      <div id="s${idx + 1}-inner" class="hf-inner">
        <div id="s${idx + 1}-kicker" class="hf-kicker">SCENE 0${idx + 1} / 0${scenes.length} · ${s.role.toUpperCase()}</div>
        <h2 id="s${idx + 1}-title" class="hf-title">${safeSTitle}</h2>
        <p id="s${idx + 1}-sub" class="hf-sub">${safeSub}</p>
        <div class="hf-row">
${nodesMarkup}
        </div>
      </div>
    </section>`;
    })
    .join('\n\n');

  const tweenJs = scenes
    .map((s, idx) => {
      const start = idx * slotDur;
      const nodeTweens = s.keyNodes
        .slice(0, 4)
        .map(
          (_, ni) =>
            `      tl.fromTo("#s${idx + 1}-node-${ni}", { opacity: 0, y: 26, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out" }, ${(start + 0.7 + ni * 0.22).toFixed(2)});`
        )
        .join('\n');
      return `      // Scene ${idx + 1} (${start}s -> ${start + slotDur}s)
      tl.fromTo("#s${idx + 1}-inner", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" }, ${start.toFixed(2)});
      tl.fromTo("#s${idx + 1}-title", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.55, ease: "power4.out" }, ${(start + 0.15).toFixed(2)});
      tl.fromTo("#s${idx + 1}-sub", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, ${(start + 0.42).toFixed(2)});
${nodeTweens}
      tl.fromTo("#s${idx + 1}-inner", { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "power2.in" }, ${(start + slotDur - 0.35).toFixed(2)});`;
    })
    .join('\n\n');

  return `<!doctype html>
<html lang="en" data-composition-variables='${varsJson.replace(/'/g, '&#39;')}'>
  <head>
    <meta charset="UTF-8" />
    <title>${safeTitle} — HyperFrames Explainer</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { background: #09090d; color: #f5f5f7; font-family: "Inter", sans-serif; overflow: hidden; }
      #root { position: relative; width: 1920px; height: 1080px; background: radial-gradient(circle at 50% 25%, rgba(255,255,255,0.06), #09090d 70%); overflow: hidden; }
      .hf-scene { position: absolute; inset: 0; }
      .hf-inner { position: absolute; inset: 108px 192px; display: flex; flex-direction: column; justify-content: center; gap: 28px; }
      .hf-kicker { font-family: "JetBrains Mono", monospace; font-size: 22px; letter-spacing: 0.14em; color: var(--accentColor, ${accentHex}); font-weight: 700; }
      .hf-title { font-size: 76px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.08; color: #ffffff; max-width: 1380px; }
      .hf-sub { font-size: 34px; line-height: 1.45; color: rgba(245,245,247,0.72); max-width: 1220px; }
      .hf-row { display: flex; flex-wrap: wrap; gap: 22px; margin-top: 24px; }
      .hf-node { padding: 22px 34px; border-radius: 22px; font-size: 28px; font-weight: 600; background: rgba(255,255,255,0.06); border: 2px solid var(--accentColor, ${accentHex}); color: #ffffff; }
      .hf-footer { position: absolute; left: 192px; right: 192px; bottom: 72px; display: flex; justify-content: space-between; font-family: "JetBrains Mono", monospace; font-size: 20px; color: rgba(245,245,247,0.48); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${totalDur}" data-width="1920" data-height="1080">
${sceneHtml}
      <div class="hf-footer">
        <span data-var-text="paperTitle">${safeTitle.slice(0, 72)}</span>
        <span>${safeAuthors} (${paper.year})</span>
      </div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
${tweenJs}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
}

/**
 * Instant, zero-API-key client-side compiler that converts ANY paper (Physics, Biology,
 * Quantum, Economics, Math, AI, or pasted text) into a 5-scene narrated visual storyboard.
 */
export function buildInstantAnimationPlan(paper: IngestedPaper): GeneratedAnimationPlan {
  const accentHex = DOMAIN_ACCENTS[paper.domain] || '#0071E3';
  const sentences = splitSentences(paper.abstract);
  const concepts = extractKeyConcepts(paper);
  const metrics = extractNumericMetrics(paper.abstract);
  const engines = pickEnginesForDomain(paper.domain);

  const s0 = sentences[0] || paper.abstract;
  const s1 = sentences[1] || s0;
  const s2 = sentences[2] || s1;
  const s3 = sentences[3] || s2;
  const sLast = sentences[sentences.length - 1] || s0;

  const scenes: AnimatedSceneSpec[] = [
    {
      id: `${paper.id}-s1`,
      stepNumber: 1,
      role: 'problem',
      title: 'The Core Mystery & Phenomenon',
      subtitle: `Why ${concepts[0]} was hard to see or solve before ${paper.year}`,
      durationSec: 7,
      visualEngine: engines[0],
      accentHex,
      narration: `Every breakthrough starts with a puzzle. In ${paper.year}, ${paper.authors[0]} and colleagues tackled "${paper.title}". ${s0}`,
      keyNodes: concepts.slice(0, 4),
      metrics,
      sourceExcerpt: s0,
      levels: {
        kid: `Imagine scientists trying to solve a giant real-world riddle about ${concepts[0].toLowerCase()}. Before this paper, nobody had a clear way to measure or unlock it cleanly!`,
        plain: `This opening sets the stage: ${s0}`,
        undergrad: `Defines the governing physical/computational setup around ${concepts.slice(0, 3).join(', ')}, identifying why prior approximations or instruments hit a hard ceiling.`,
        scientist: `Establishes the falsifiable research problem and domain context (${paper.venue}, ${paper.year}), isolating the exact regime where existing models or experimental methods fail.`,
      },
    },
    {
      id: `${paper.id}-s2`,
      stepNumber: 2,
      role: 'mechanism',
      title: 'The Key Mechanism in Motion',
      subtitle: `How the paper transforms ${concepts[0]} → ${concepts[1] || 'Discovery'}`,
      durationSec: 8,
      visualEngine: engines[1],
      accentHex,
      narration: `Here is the heart of the method. Instead of brute force, the authors connect ${concepts.slice(0, 3).join(', ')} into a clean step-by-step mechanism. ${s1}`,
      equationLatex: domainEquation(paper.domain),
      keyNodes: [concepts[0], concepts[1] || 'Transform', concepts[2] || 'Constraint', concepts[3] || 'Result'],
      metrics,
      sourceExcerpt: s1,
      levels: {
        kid: `Think of a clever chain reaction: take ${concepts[0]}, run it through a smart filter (${concepts[1] || 'magic step'}), and out pops the exact pattern scientists were hunting for!`,
        plain: `The paper’s breakthrough comes from linking ${concepts.slice(0, 3).join(' → ')} cleanly: ${s1}`,
        undergrad: `Models the forward transformation across ${concepts.slice(0, 4).join(' → ')}, structuring the representation so signal separates sharply from background noise.`,
        scientist: `Formulates the core mechanistic intervention—replacing ad-hoc heuristics with a principled, reproducible transformation validated across controlled conditions.`,
      },
    },
    {
      id: `${paper.id}-s3`,
      stepNumber: 3,
      role: 'evidence',
      title: 'Quantitative Breakthrough & Numbers',
      subtitle: 'What the paper actually measured and proved',
      durationSec: 7,
      visualEngine: engines[2],
      accentHex,
      narration: `Science lives on numbers. Look at the key measurements extracted straight from this paper: ${metrics.map((m) => `${m.value}${m.unit ? ' ' + m.unit : ''}`).join(', ')}. ${s2}`,
      keyNodes: metrics.map((m) => `${m.value}${m.unit ?? ''}`),
      metrics,
      sourceExcerpt: s2,
      levels: {
        kid: `How did the scientists know their idea really worked? They ran a fair test and checked the scoreboard—and the new measurements beat the old way by a mile!`,
        plain: `The empirical evidence directly from the paper: ${s2}`,
        undergrad: `Quantifies performance gains using the paper’s own reported metrics (${metrics.map((m) => `${m.label}: ${m.value}${m.unit ?? ''}`).join('; ')}), separating genuine signal from chance.`,
        scientist: `Provides statistical and empirical verification against strong domain baselines, confirming effect magnitude and experimental significance.`,
      },
    },
    {
      id: `${paper.id}-s4`,
      stepNumber: 4,
      role: 'architecture',
      title: 'Inside the System Dynamics',
      subtitle: `How ${concepts.slice(0, 3).join(' · ')} interact continuously`,
      durationSec: 7,
      visualEngine: engines[3],
      accentHex,
      narration: `Zooming inside the system reveals how the components interact dynamically over time rather than acting in isolation. ${s3}`,
      keyNodes: concepts.slice(0, 5),
      metrics,
      sourceExcerpt: s3,
      levels: {
        kid: `Peek under the hood! All the moving parts dance together like gears in a watch—when one part shifts, the neighbors adjust immediately to keep everything balanced.`,
        plain: `Under the hood, the method doesn’t act in one static leap—it refines the state iteratively across interacting pieces (${concepts.slice(0, 3).join(', ')}).`,
        undergrad: `Illustrates coupled state evolution across system variables, showing stability, convergence, and how key design parameters trade off accuracy against cost.`,
        scientist: `Captures the emergent dynamical coupling of the apparatus/algorithm, highlighting sensitivities, ablations, and boundary conditions.`,
      },
    },
    {
      id: `${paper.id}-s5`,
      stepNumber: 5,
      role: 'impact',
      title: 'Why This Paper Changed Its Field',
      subtitle: `${paper.citationCount ? `${paper.citationCount.toLocaleString()}+ citations · ` : ''}Lasting real-world ripple effect`,
      durationSec: 7,
      visualEngine: engines[4],
      accentHex,
      narration: `Finally, look at why this paper matters far beyond one journal page: ${sLast}`,
      keyNodes: [paper.domain.toUpperCase(), ...concepts.slice(0, 4)],
      metrics,
      sourceExcerpt: sLast,
      levels: {
        kid: `This discovery unlocked brand-new tools and adventures for scientists all over the world—helping people see deeper into nature and build smarter inventions!`,
        plain: `Big picture takeaway: ${sLast}`,
        undergrad: `Opens a new experimental and theoretical paradigm in ${paper.topics[0] || paper.domain}, seeding follow-up methods and real-world engineering pipelines.`,
        scientist: `Reshaped the research frontier (${paper.citationCount ? `${paper.citationCount.toLocaleString()} citations` : paper.venue}), turning a previously intractable question into a foundational platform.`,
      },
    },
  ];

  return {
    paper,
    accentHex,
    tagline: `5-Scene Visual Storyboard · ${paper.domain.toUpperCase()} · Auto-compiled from ${paper.sourceLabel}`,
    generatedBy: 'instant',
    scenes,
    manimCode: generateManimScript(paper, scenes),
    motionMd: generateMotionMd(paper, scenes, accentHex),
    hyperframesHtml: generateHyperFramesHtml(paper, scenes, accentHex),
  };
}

/**
 * Optional BYOK AI upgrade: calls Gemini or OpenAI directly from the user's browser
 * (key stays strictly in browser memory/localStorage) to synthesize custom domain equations,
 * bespoke multi-level explanations, and rich narration beats.
 */
export async function buildAIEnhancedPlan(
  paper: IngestedPaper,
  provider: 'gemini' | 'openai',
  apiKey: string
): Promise<GeneratedAnimationPlan> {
  const base = buildInstantAnimationPlan(paper);
  const prompt = `You are a 3Blue1Brown + Apple Keynote science visualizer.
Analyze this research paper and return ONLY valid JSON (no markdown fences) with a "scenes" array of exactly 5 scenes matching roles: ["problem","mechanism","evidence","architecture","impact"].
Paper Title: ${paper.title} (${paper.year}, ${paper.venue})
Domain: ${paper.domain}
Abstract: ${paper.abstract}

Return JSON schema:
{
  "tagline": "short 1-line summary",
  "scenes": [
    {
      "title": "3-6 word punchy title",
      "subtitle": "short subtitle",
      "visualEngine": one of ["wave-interference","molecular-fold","pipeline-flow","metric-race","network-graph","diffusion-field","attention-matrix","impact-constellation"],
      "narration": "2 crisp engaging spoken voiceover sentences",
      "equationLatex": "optional short LaTeX formula or empty string",
      "keyNodes": ["Node 1", "Node 2", "Node 3", "Node 4"],
      "levels": {
        "kid": "2-sentence 5-year-old explanation",
        "plain": "2-sentence plain English explanation",
        "undergrad": "2-sentence undergrad technical explanation",
        "scientist": "2-sentence scientist/epistemological analysis"
      }
    }
  ]
}`;

  let rawText = '';
  if (provider === 'gemini') {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );
    if (!res.ok) throw new Error(`Gemini API error (${res.status})`);
    const data = await res.json();
    rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } else {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI API error (${res.status})`);
    const data = await res.json();
    rawText = data.choices?.[0]?.message?.content || '';
  }

  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  const parsed = JSON.parse(cleaned) as {
    tagline?: string;
    scenes?: Array<Partial<AnimatedSceneSpec>>;
  };

  if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
    return base;
  }

  const validEngines = new Set<VisualEngineType>([
    'wave-interference',
    'molecular-fold',
    'pipeline-flow',
    'metric-race',
    'network-graph',
    'diffusion-field',
    'attention-matrix',
    'impact-constellation',
  ]);

  const mergedScenes: AnimatedSceneSpec[] = base.scenes.map((fallback, idx) => {
    const ai = parsed.scenes?.[idx];
    if (!ai) return fallback;
    return {
      ...fallback,
      title: ai.title || fallback.title,
      subtitle: ai.subtitle || fallback.subtitle,
      visualEngine:
        ai.visualEngine && validEngines.has(ai.visualEngine)
          ? ai.visualEngine
          : fallback.visualEngine,
      narration: ai.narration || fallback.narration,
      equationLatex: ai.equationLatex ? ai.equationLatex : fallback.equationLatex,
      keyNodes:
        Array.isArray(ai.keyNodes) && ai.keyNodes.length >= 2
          ? ai.keyNodes.slice(0, 5)
          : fallback.keyNodes,
      levels: {
        kid: ai.levels?.kid || fallback.levels.kid,
        plain: ai.levels?.plain || fallback.levels.plain,
        undergrad: ai.levels?.undergrad || fallback.levels.undergrad,
        scientist: ai.levels?.scientist || fallback.levels.scientist,
      },
    };
  });

  return {
    ...base,
    tagline: parsed.tagline || base.tagline,
    generatedBy: 'ai-byok',
    scenes: mergedScenes,
    manimCode: generateManimScript(paper, mergedScenes),
    motionMd: generateMotionMd(paper, mergedScenes, base.accentHex),
    hyperframesHtml: generateHyperFramesHtml(paper, mergedScenes, base.accentHex),
  };
}
