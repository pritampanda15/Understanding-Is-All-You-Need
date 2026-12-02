import type { PaperData } from '../../types/papers';

export const GPT3_PAPER: PaperData = {
  id: 'gpt3',
  order: 4,
  year: 2020,
  shortTitle: 'GPT-3',
  fullTitle: 'Language Models are Few-Shot Learners',
  authors: 'Tom B. Brown, Benjamin Mann, Nick Ryder, Melanie Subbiah, Jared Kaplan, Prafulla Dhariwal, Arvind Neelakantan, Pranav Shyam, Girish Sastry, Amanda Askell, Dario Amodei, Ilya Sutskever, et al.',
  venue: 'NeurIPS 2020 (Best Paper Award · OpenAI)',
  url: 'https://arxiv.org/abs/2005.14165',
  accentHex: '#10A37F',
  accentGradient: 'from-[#10A37F] to-[#30D158]',
  eraTag: 'Chapter IV · The Scale Miracle',
  oneLiner: 'Proved that simply scaling "predict the next word" to 175 billion knobs unlocks an astonishing superpower: learning brand-new tasks from a prompt alone—with zero retraining.',
  whyNobodyUnderstandsIt:
    'People think GPT-3 introduced a clever new neural architecture. Its architecture was practically IDENTICAL to GPT-2 (a vanilla decoder-only Transformer)! The earth-shattering discovery was behavioral: scale a next-token predictor 100× larger, and "prompting" replaces gradient-based fine-tuning—the model performs meta-learning inside its own forward pass ("In-Context Learning").',
  bridgeToNext:
    'GPT-3 was breathtakingly capable—yet maddeningly unruly: ask it a question and it might just autocomplete MORE questions instead of answering! It predicted the internet, not what humans actually wanted. InstructGPT solved that.',
  stats: [
    { label: 'Parameters', value: '175B', detail: '96 layers, 96 heads, d_model=12,288 (116× larger than GPT-2)' },
    { label: 'Training Data', value: '300B Tokens', detail: 'Filtered Common Crawl, WebText2, Books, Wikipedia' },
    { label: 'Compute', value: '3.14×10²³ FLOPs', detail: '3,640 petaflop/s-days (~10× jump in frontier scale)' },
    { label: 'Core Discovery', value: 'In-Context', detail: '0/1/few-shot task learning with ZERO weight updates' },
  ],
  levels: {
    age5: {
      headline: 'The Giant Story-Finisher That Learned Almost Every Game Just by Reading Millions of Books',
      summary:
        'Imagine a giant friendly robot whose ONLY job was playing "Guess the Next Word" across almost every book and webpage ever written. When it grew HUGE, something magical happened: show it just TWO examples of a new puzzle, and it figures out the rules immediately!',
      deepDive: [
        'Before GPT-3, if you wanted a robot to translate French, you had to train a French robot. If you wanted it to write poems, you had to build a separate Poem robot.',
        'OpenAI wondered: "What if we make ONE Transformer robot 100 times bigger and have it practice guessing the next word across a giant mountain of books, stories, and websites?"',
        'Surprise! Without anyone ever teaching it a "French class" or "Math class," you could simply type: "dog -> chien, cat -> chat, apple ->" and the robot guessed "pomme!" It learned how to learn on the fly!',
      ],
      analogyOrMechanismLabel: 'Picture-Book Analogy',
      analogyOrMechanism:
        'Imagine a kid who read EVERY book in the world’s biggest library. You don’t need to send them to school for a year to learn a new word game—you just show them two quick turns of the game on a napkin, and they instantly say "Oh, I get it!" and play along!',
      keyTakeaway: 'When a next-word guesser gets big enough, it stops being a single-purpose tool and becomes a general helper you can teach just by talking to it.',
      commonMisconception: 'GPT-3 did NOT memorize a giant answer sheet for every task—its brain weights never even changed when you showed it examples in your prompt!',
      concreteExample: 'Type 3 examples of turning English sentences into legalese—and GPT-3 writes a brand-new legal clause on the 4th line without a single line of code or retraining.',
    },
    age10: {
      headline: 'How "Guess the Next Word" Accidentally Invented Prompting',
      summary:
        'GPT-3 proved that making a Transformer massive (175 billion weights across 96 layers) unlocked "Few-Shot Learning"—teaching an AI a brand-new job in 10 seconds inside the text box instead of retraining it for weeks.',
      deepDive: [
        'Wait—how can merely predicting the next word make a computer do math, write Python code, and translate languages? Because to accurately predict the next word in a math textbook, a code repo, or a bilingual article, you HAVE to understand the underlying rules!',
        'OpenAI tested 8 sizes of the exact same model—from tiny (125 million knobs) up to massive (175 billion knobs). Small models barely improved when given examples in the prompt. Huge models suddenly shot upward in skill!',
        'This birthed "Prompt Engineering": for the first time in computer history, plain English became a programming language.',
      ],
      analogyOrMechanismLabel: 'Zero-Shot vs. One-Shot vs. Few-Shot',
      analogyOrMechanism:
        'Zero-shot: "Translate cheese to French." (No examples)\nOne-shot: "sea otter => loutre de mer. cheese =>" (1 example)\nFew-shot: Give 5–20 examples in the prompt → GPT-3 matches specialized models trained on 100,000 examples!',
      keyTakeaway: 'Scale didn’t just make the model slightly better—it unlocked an entirely new ability (in-context learning) that smaller models barely showed at all.',
      commonMisconception: 'GPT-3 isn’t "updating its brain" when you give it examples in a prompt. The moment you start a new chat, it forgets those examples—the learning happened temporarily inside its active attention patterns.',
      concreteExample: 'On the SuperGLUE benchmark and TriviaQA (71.2% few-shot), GPT-3 rivaled or beat fine-tuned models that had been explicitly trained on thousands of labeled task answers.',
    },
    age15: {
      headline: 'The Scaling Law Breakthrough: Emergent In-Context Meta-Learning',
      summary:
        'GPT-3 tested a bold hypothesis: instead of fine-tuning a separate model for every task, what happens if you scale a vanilla decoder-only Transformer by 100× in parameters and compute? Answer: smooth log-linear loss drops trigger dramatic jumps in few-shot capability.',
      deepDive: [
        'The two loops of learning: During pre-training (the "outer loop"), gradient descent updates 175B weights over 300 billion tokens. At inference time (the "inner loop"), weights are completely FROZEN—yet GPT-3 adapts to a new task purely by reading examples in its 2,048-token context window!',
        'Why scale mattered so dramatically: Plotting performance across 8 model sizes (125M → 175B) revealed a striking slope gap: on tasks like unscrambling anagrams or 3-digit arithmetic, 1.3B and 13B models sat near 0% accuracy—then at 175B, capability suddenly took off.',
        'Honest limitations documented in the paper: GPT-3 still struggled with bidirectional comparisons ("are these two sentences saying the same thing?"), multi-digit multiplication, physical common sense, hallucinations, and social biases absorbed from the raw web.',
      ],
      analogyOrMechanismLabel: 'Outer Loop vs. Inner Loop',
      analogyOrMechanism:
        'Outer Loop (Pre-training): Billions of gradient steps teach broad world patterns & "how to recognize tasks."\nInner Loop (Prompting): Zero gradient steps—Self-Attention recognizes the pattern in your 5 examples and executes it immediately.',
      keyEquationLatex: 'P(x_1, \\dots, x_T) = \\prod_{t=1}^{T} P_\\theta(x_t \\mid x_{<t}), \\qquad L(N) \\approx \\left(\\frac{N_c}{N}\\right)^{\\alpha_N}',
      keyEquationCaption: 'Autoregressive next-token objective (left) and Kaplan power-law scaling of cross-entropy loss with parameter count N (right).',
      keyTakeaway: 'In-context learning turned one general pre-trained model into a universal Swiss Army knife controlled entirely through natural language.',
      commonMisconception: 'GPT-3 was NOT a chatbot yet! It was a raw text-completion engine—if you typed a question, it might continue by generating a list of 5 more questions unless you carefully formatted a Q&A prompt.',
      concreteExample: 'Humans could distinguish GPT-3-generated 200-word news articles from real journalist articles only 52% of the time—barely above a 50% coin flip!',
    },
    undergrad: {
      headline: '175B Decoder-Only Architecture, Power-Law Scaling, and Few-Shot Evaluation Protocol',
      summary:
        'GPT-3 scales the GPT-2 autoregressive Transformer to 96 layers (d_model=12,288, 96 heads of d_k=128, context n_ctx=2,048) using alternating dense and locally banded sparse attention, trained with cross-entropy loss across 300B BPE tokens.',
      deepDive: [
        'Model family controlled experiment: Brown et al. trained 8 models spanning 3 orders of magnitude (125M, 350M, 760M, 1.3B, 2.7B, 6.7B, 13B, 175B) on the exact same dataset mixture (60% filtered Common Crawl, 22% WebText2, 16% Books1/2, 3% Wikipedia) to isolate scale as the independent variable.',
        'Data hygiene & quality filtering: Raw Common Crawl (45 TB) was filtered down to 570 GB by training a classifier to keep pages resembling high-quality WebText, followed by fuzzy MinHash/LSH deduplication and deliberate contamination analysis against downstream benchmarks.',
        'Training dynamics at massive scale: Batch size scaled up to 3.2 million tokens per step with a tiny learning rate (6×10⁻⁵) and cosine decay, requiring model parallelism across both width (tensor) and depth dimensions on a Microsoft-built cluster of V100 GPUs.',
      ],
      analogyOrMechanismLabel: 'Architecture Specs (GPT-3 175B)',
      analogyOrMechanism:
        'n_params = 175.0B | n_layers = 96 | d_model = 12,288 | n_heads = 96 | d_head = 128 | n_ctx = 2,048 | Batch = 3.2M tokens | LR = 6.0×10⁻⁵ | Objective = Standard causal LM cross-entropy.',
      keyEquationLatex: '\\mathcal{L}(\\theta) = -\\sum_{t=1}^{T} \\log P_\\theta(x_t \\mid x_1, \\dots, x_{t-1}; \\, \\underbrace{\\text{desc}, (u_1, v_1), \\dots, (u_K, v_K)}_{\\text{in-context prompt, } \\nabla_\\theta = 0})',
      keyEquationCaption: 'Few-shot evaluation: K task demonstrations sit inside the context prefix with parameters θ strictly frozen (zero gradient updates).',
      keyTakeaway: 'The gap between Zero-Shot, One-Shot, and Few-Shot performance WIDENS dramatically with model size—larger models are disproportionately better in-context learners.',
      commonMisconception: 'GPT-3 did NOT train equally on every token in its 499B-token corpus—high-quality datasets (Wikipedia, Books2, WebText2) were upsampled for ~2–3.4 epochs while Common Crawl was seen only 0.44× during the 300B-token run.',
      concreteExample: 'On LAMBADA (predicting the final word of a narrative requiring long-range context), few-shot GPT-3 surged to 86.4% accuracy—beating the previous SOTA by +18 percentage points.',
    },
    masters: {
      headline: 'In-Context Meta-Learning Dynamics, Benchmark Contamination, and Compute-Optimal Trade-offs',
      summary:
        'GPT-3 validated empirical power-law scaling over 7 orders of magnitude of compute while introducing a rigorous task-agnostic evaluation suite (42+ benchmarks), contamination auditing, and the pre-Chinchilla scale frontier.',
      deepDive: [
        'Meta-learning interpretation: Each pre-training document containing repetitive patterns, translations, or Q&A structures acts as an implicit meta-training episode. Minimizing next-token perplexity over diverse web distributions forces the Transformer’s forward pass to implement fast pattern-induction algorithms.',
        'Compute optimality hindsight (Chinchilla, 2022): GPT-3 followed Kaplan et al. (2020) scaling prescriptions—allocating 175B parameters to 300B tokens (~1.7 tokens/param). Two years later, Hoffmann et al. (Chinchilla) proved GPT-3 was severely under-trained: a 70B model on 1.4T tokens (~20 tokens/param) dramatically outperformed 175B/300B for the exact same FLOP budget!',
        'Data contamination forensics: Because Common Crawl overlaps with public NLP test sets (like TriviaQA or SQuAD), the authors ran 13-gram overlap audits and compared clean vs. contaminated subsets—setting the modern standard for honest web-scale evaluation.',
      ],
      analogyOrMechanismLabel: 'Scaling Trade-off Retrospective',
      analogyOrMechanism:
        'GPT-3 (2020): 175B params × 300B tokens (~1.7 tok/param) → Proved massive scale unlocks few-shot learning.\nChinchilla (2022): Same FLOPs at 70B × 1.4T tokens (~20 tok/param) → Much lower loss & cheaper inference.',
      keyEquationLatex: 'C_{\\text{train}} \\approx 6 N D \\approx 6 \\times (1.75\\times 10^{11}) \\times (3\\times 10^{11}) \\approx 3.15 \\times 10^{23}\\text{ FLOPs}',
      keyEquationCaption: 'Canonical Transformer training compute rule C ≈ 6ND: 2ND forward + 4ND backward FLOPs per token.',
      keyTakeaway: 'GPT-3 shifted the entire ML workflow from "pre-train → collect 10k labels → fine-tune per task" to "scale one foundation model → prompt/steer at inference."',
      commonMisconception: 'GPT-3 did NOT beat fine-tuned SOTA on every benchmark—on bidirectional NLI/reading benchmarks (ANLI, WiC, SuperGLUE overall), fine-tuned DeBERTa/T5 still outperformed raw few-shot GPT-3 due to unidirectional causal masking.',
      concreteExample: 'Prompt sensitivity emerged immediately: rephrasing a prompt or changing the order of 3 few-shot examples could swing accuracy by 10–20%, kicking off prompt-engineering and alignment research.',
    },
    phd: {
      headline: 'Bayesian Inference Over Latent Concepts, Implicit Gradient Descent in Attention, and Emergent Capabilities',
      summary:
        'GPT-3 sparked deep theoretical inquiry into how frozen self-attention layers execute in-context learning—formalized variously as implicit Bayesian posterior inference over latent document concepts, implicit gradient descent on linear/kernel heads, and phase transitions via induction-head circuits.',
      deepDive: [
        'Mechanistic & theoretical accounts of ICL: (1) Xie et al. (2022) modeled ICL as implicit Bayesian inference p(y|x, prompt) = ∫ p(y|x, c) p(c|prompt) dc over latent task concepts c learned during pre-training; (2) von Oswald et al. / Akyürek et al. proved linear-attention Transformers can literally construct single-step gradient descent updates inside forward-pass activations; (3) Olsson et al. linked sudden ICL jumps during training to the formation of two-layer "Induction Heads."',
        'Smooth loss vs. sharp task emergence: Cross-entropy loss decreases as a smooth power law L(C) ∝ C^{-α}, yet downstream discrete metrics (exact-match 3-digit arithmetic, multi-step word unscrambling) appear to exhibit sharp phase transitions—a phenomenon later debated as nonlinear metric sensitivity (Schaeffer et al.) vs. genuine circuit composition thresholds.',
        'The Pre-training / Alignment Gap: Maximizing log-likelihood over web text trains an unconditional simulator of the internet’s distribution P_web(x)—which mixes truth, fiction, toxicity, and non-answers equally. Capabilities exist in latent representation space, but remain unsteered without post-training.',
      ],
      analogyOrMechanismLabel: 'Bayesian ICL Formulation',
      analogyOrMechanism:
        'In-context examples (u₁,v₁)…(u_K,v_K) do not alter θ; they collapse the posterior distribution P(concept c | context) onto the user’s desired task manifold inside the residual stream.',
      keyEquationLatex: 'P_\\theta(y \\mid x, S_K) = \\int_{\\mathcal{C}} P_\\theta(y \\mid x, c)\\, P_\\theta(c \\mid S_K)\\, dc \\quad \\xrightarrow{K\\to\\infty} \\quad P_\\theta(y \\mid x, c^*)',
      keyEquationCaption: 'Implicit Bayesian concept inference: few-shot demonstrations S_K concentrate posterior mass onto the latent task concept c*.',
      keyTakeaway: 'Next-token prediction at scale is not mere statistical memorization—it is a universal compression objective whose optimal compressor must internalize latent world models and meta-learning algorithms.',
      commonMisconception: 'In-context learning doesn’t always mean "learning a completely novel rule from scratch"—Min et al. (2022) showed that in many classification prompts, examples primarily specify label space, format, and input distribution rather than novel input-label mappings, though larger models do perform genuine task learning.',
      concreteExample: 'GPT-3’s 75-page paper dedicated an entire section (Section 6) to Broader Impacts—disinformation, bias, energy footprint—foreshadowing modern AI safety and governance.',
    },
    executive: {
      headline: 'The Birth of "Foundation Models" and the API Economy of Intelligence',
      summary:
        'GPT-3 transformed AI from a custom consulting business (building bespoke models per enterprise problem) into a horizontal cloud utility—one single massive model serving thousands of software use cases through a single text API.',
      deepDive: [
        'Business model revolution: Before GPT-3, every AI feature required months of collecting labeled data, training a bespoke ML pipeline, and maintaining separate inference infrastructure. GPT-3 collapsed prototype-to-product time from 6 months to 6 minutes via an API prompt.',
        'Capital as a competitive moat: Training GPT-3 cost an estimated ~$4–12M in 2020 compute (and paved the way for $100M–$1B+ frontier clusters). For the first time, hyperscale capital expenditure directly translated into predictable capability gains via Scaling Laws.',
        'Birth of the AI-native software wave: OpenAI’s decision to commercialize GPT-3 as a hosted API (rather than releasing weights) + its partnership with Microsoft Azure created the modern foundation-model-as-a-service industry.',
      ],
      analogyOrMechanismLabel: 'Strategic Value Shift',
      analogyOrMechanism:
        'Before GPT-3: 100 use cases = 100 specialized ML models + 100 labeled datasets.\nAfter GPT-3: 1 general Foundation Model API + natural language prompts = 1,000+ software products.',
      keyTakeaway: 'When a single general-purpose model can be steered in plain English, the bottleneck shifts from "can we train a model?" to product UX, proprietary context, and workflow integration.',
      commonMisconception: 'GPT-3 was NOT yet a mass-market consumer hit—its raw API required careful prompt crafting and often produced weird completions. It took InstructGPT/RLHF (Paper #5) to turn GPT-3’s raw engine into ChatGPT.',
      concreteExample: 'Jasper, Copy.ai, GitHub Copilot (via Codex, a GPT-3 descendant), and hundreds of generative AI startups launched directly on top of the GPT-3 model family.',
    },
    scientist: {
      headline: 'Scaling Laws as an Empirical Physics of Intelligence',
      summary:
        'GPT-3 demonstrated that deep learning obeys remarkably clean, predictive macroscopic power laws across orders of magnitude—turning AI research from artisanal model tinkering into a quantitative scaling science.',
      deepDive: [
        'Predictive empirical laws: Just as thermodynamics predicts macroscopic pressure/temperature without tracking every gas molecule, neural scaling laws predicted GPT-3’s validation loss accurately BEFORE spending millions of dollars to train it.',
        'Controlled factorial methodology at unprecedented cost: Rather than training only one giant 175B model, the authors trained a full 8-point logarithmic ladder (125M to 175B) so every single capability curve could be measured scientifically as a function of scale.',
        'Qualitative phase shifts from quantitative growth: Echoing physicist P. W. Anderson’s famous essay "More Is Different," GPT-3 showed that purely quantitative increases in parameter count and data produce qualitatively new cognitive phenomena (in-context learning, code synthesis, analogical reasoning).',
      ],
      analogyOrMechanismLabel: 'Scientific Principle',
      analogyOrMechanism:
        '"More Is Different" (P. W. Anderson, 1972): Quantitative scaling of a simple microscopic rule (next-token prediction) yields qualitatively novel macroscopic behavior (few-shot meta-learning).',
      keyTakeaway: 'A simple, unified objective scaled cleanly across orders of magnitude outperformed decades of complex, task-specific architectural engineering.',
      commonMisconception: 'The paper did NOT claim scale solves everything—it explicitly identified fundamental weaknesses of pure autoregressive pre-training (lack of grounding, bidirectional tasks, sample inefficiency compared to humans) as open scientific problems.',
      concreteExample: 'GPT-3’s 13-gram data-contamination methodology established a vital new scientific norm for measuring generalization when training corpora approach the size of the public internet.',
    },
  },
  motionMdHeader: `# Motion.md · GPT-3 (2020)
title: "More Is Different: The 175-Billion-Parameter Leap"
fps: 60 | aspect: 16:9 | palette: ["#10A37F", "#30D158", "#1D1D1F"]
style: Apple Keynote Kinetic Vector`,
  shots: [
    {
      id: 'gpt-1',
      title: 'The 1,000× Scaling Ladder',
      durationSec: 6,
      camera: 'Logarithmic Zoom-Out · 125M → 175B',
      visualType: 'gpt3-scaling',
      captionByTier: {
        simple: 'Scientists built 8 robots of the exact same shape—from tiny to GIANT—and watched the error drop in a straight magic line!',
        technical: '8 decoder-only Transformers (125M → 175B params) over 300B tokens confirm smooth power-law loss scaling L(N) ∝ N^-α.',
        strategic: 'Proved capital + compute predictably convert into capability—launching the hyperscale foundation model era.',
      },
      highlightStat: '125M → 175B Params',
      motionScript: `shot: 01_scaling_ladder
duration: 6.0s
elements: [PowerLawCurve, EightModelPillars, ComputeMeter]
animate: climbLogScale(125M -> 175B) + traceSmoothPowerLaw()`,
    },
    {
      id: 'gpt-2',
      title: 'Zero-Shot → One-Shot → Few-Shot',
      durationSec: 6,
      camera: 'Prompt Window Focus · Frozen Weights Lock',
      visualType: 'gpt3-fewshot',
      captionByTier: {
        simple: 'Lock the brain! No studying allowed! Just type 3 examples in the text box—and GPT-3 figures out the 4th answer instantly!',
        technical: 'In-Context Learning (ICL): with θ strictly frozen (∇θ = 0), K prompt examples condition the forward pass onto the task.',
        strategic: 'Replaced months of custom ML labeling and fine-tuning with 30 seconds of natural-language prompting.',
      },
      highlightStat: '∇θ = 0 · Few-Shot',
      motionScript: `shot: 02_in_context_learning
duration: 6.0s
elements: [FrozenWeightsPadlock, PromptBox, FewShotAccuracyRise]
spring: { stiffness: 290, damping: 24 }
animate: lockWeights() -> injectExamples(0 -> 1 -> 5) -> surgeScore()`,
    },
    {
      id: 'gpt-3',
      title: 'Sudden Emergent Capabilities',
      durationSec: 6,
      camera: 'Phase-Transition Graph · Flatline to Takeoff',
      visualType: 'gpt3-emergent',
      captionByTier: {
        simple: 'Little models got ZERO on word puzzles and 3-digit math—then suddenly at 175 billion knobs, the light bulb turned ON!',
        technical: 'While cross-entropy drops smoothly, discrete reasoning tasks (anagrams, 3-digit arithmetic) jump sharply past 13B→175B.',
        strategic: 'Demonstrated why frontier scale yields nonlinear product breakthroughs unavailable to smaller models.',
      },
      highlightStat: 'Emergent Takeoff @ 175B',
      motionScript: `shot: 03_emergent_jump
duration: 6.0s
elements: [FlatCurve_Small, SteepTakeoff_175B, SparkBurst]
animate: crawlNearZero(125M..13B) -> verticalIgnition(175B)`,
    },
    {
      id: 'gpt-4',
      title: 'One Model, Infinite Tasks',
      durationSec: 6,
      camera: 'Hub-and-Spoke Orbit · Foundation API',
      visualType: 'gpt3-paradigm',
      captionByTier: {
        simple: 'One single super-reader can now translate, code, summarize, and write stories—all just by talking to it in plain English!',
        technical: 'Autoregressive pre-training at 3.14×10²³ FLOPs unified 42+ NLP benchmarks under a single task-agnostic foundation model.',
        strategic: 'Created the Foundation Model API economy—making natural language the universal software interface.',
      },
      highlightStat: '3.14×10²³ FLOPs',
      motionScript: `shot: 04_foundation_hub
duration: 6.0s
elements: [Core175B, TaskSatellites(["Translate", "Code", "QA", "Summarize"])]
spring: { stiffness: 260, damping: 22 }
animate: radiateTasksFromSingleCore()`,
    },
  ],
  rederiveMapTitle: '.rederive/gpt3.map.md — Rederiving In-Context Scale',
  rederiveSteps: [
    {
      stepNumber: 1,
      problemTitle: 'Escaping the 10,000-Label Fine-Tuning Trap',
      constraint:
        'It is 2020. BERT and GPT-2 work great—but EVERY time you want to solve a new task (medical coding, legal extraction, SQL generation), you must hire labelers to build a 10,000-example dataset and run gradient fine-tuning, which often overfits to dataset shortcuts.',
      question: 'Humans can do a new task after reading a one-sentence instruction and 2 examples. How could you test if a pure language model can do the same WITHOUT updating its weights?',
      hint: 'What if the instructions and 2–3 examples are simply typed into the input text prefix?',
      choices: [
        {
          id: 'a',
          label: 'Scale pre-training by 100× and place the task description + K demonstrations directly inside the context window (In-Context Learning)',
          isOptimal: true,
          socraticReply:
            'Yes! You just rederived GPT-3’s central hypothesis: massive next-token pre-training turns the forward pass itself into a fast, zero-gradient meta-learner controlled by text prompts.',
        },
        {
          id: 'b',
          label: 'Add 42 separate output classification heads to the Transformer, one for each benchmark',
          isOptimal: false,
          socraticReply:
            'Hard-coding 42 task heads locks you into those 42 tasks forever—it can never generalize zero-shot to a brand-new task #43 that a user invents tomorrow.',
        },
        {
          id: 'c',
          label: 'Train on only Wikipedia so the model stays small and clean',
          isOptimal: false,
          socraticReply:
            'Wikipedia is only ~3 billion tokens—100× too small to support 175B parameters without massive overfitting and narrow domain coverage.',
        },
      ],
      paperInsight:
        'GPT-3 evaluated 42+ benchmarks in zero-shot, one-shot, and few-shot settings with ZERO gradient updates—proving the gap between small and huge models widens dramatically in few-shot mode.',
      codeOrFormula: 'Prompt = [Task Instruction] + (x₁→y₁) + (x₂→y₂) + x_test → Predict y_test (∇θ = 0)',
    },
    {
      stepNumber: 2,
      problemTitle: 'Turning 45 Terabytes of Messy Internet Into High-Signal Fuel',
      constraint:
        'To feed a 175-billion-parameter beast, you download 45 TB of Common Crawl web text. Problem: raw web crawls are flooded with SEO spam, boilerplate menus, gibberish, and duplicated pages—which will poison your model.',
      question: 'How do you clean 45 TB of raw web text down to gold without manually reading billions of webpages?',
      hint: 'You already have a smaller curated dataset of high-quality links (WebText). Can a classifier help?',
      choices: [
        {
          id: 'a',
          label: 'Train a quality classifier against WebText to filter Common Crawl, run fuzzy deduplication, and upsample Books & Wikipedia',
          isOptimal: true,
          socraticReply:
            'Exact recipe from Section 2.2 of the GPT-3 paper! That pipeline distilled 45 TB down to 570 GB of clean text (~410B tokens), then upsampled Books, WebText2, and Wikipedia into the 300B-token training mix.',
        },
        {
          id: 'b',
          label: 'Train uniformly on all 45 TB raw—more data is always better',
          isOptimal: false,
          socraticReply:
            'Garbage in, garbage out! Unfiltered Common Crawl wastes huge compute memorizing spam templates and degrades reasoning quality.',
        },
        {
          id: 'c',
          label: 'Keep only pages shorter than 50 words so they fit easily',
          isOptimal: false,
          socraticReply:
            'Short snippets destroy long-range reasoning, storytelling, and multi-step context—exactly the patterns needed for in-context learning!',
        },
      ],
      paperInsight:
        'Data quality weighting was crucial: Wikipedia was only 0.6% of raw tokens yet received 3% of training weight (seen 3.4 epochs), while Common Crawl was seen less than once (0.44 epochs).',
      codeOrFormula: '45 TB Raw Crawl → Quality Classifier + MinHash Dedup → 570 GB Clean + Weighted Mix',
    },
    {
      stepNumber: 3,
      problemTitle: 'Discovering the Hidden Flaw of Pure Internet Prediction',
      constraint:
        'Congratulations! Your 175B GPT-3 model is astonishingly smart. You hand it to a real user who types: "Explain the moon landing to a 6-year-old." Instead of explaining it, GPT-3 responds:\n"Explain the theory of gravity to a 6-year-old.\nExplain the big bang to a 6-year-old."',
      question: 'Why did GPT-3 do that—even though it clearly KNOWS what the moon landing is?',
      hint: 'What exact objective was GPT-3 trained to optimize?',
      choices: [
        {
          id: 'a',
          label: 'Objective mismatch: predicting likely internet text (a list of homework prompts!) ≠ following a user’s intent helpfully',
          isOptimal: true,
          socraticReply:
            'You just rederived the exact motivation for Paper #5 (InstructGPT)! Predicting the next internet token is NOT aligned with being helpful, honest, and harmless. Fixing that requires RLHF!',
        },
        {
          id: 'b',
          label: 'GPT-3 forgot what the moon landing was',
          isOptimal: false,
          socraticReply:
            'No—if you rephrase the prompt as "A scientist explained the moon landing to a 6-year-old like this:", GPT-3 nails it! The knowledge is there; the alignment is missing.',
        },
        {
          id: 'c',
          label: 'The Transformer needs 10× more attention heads to read the word "moon"',
          isOptimal: false,
          socraticReply:
            'More heads won’t fix an objective mismatch—a bigger internet predictor just becomes an even better predictor of internet homework lists!',
        },
      ],
      paperInsight:
        'Raw next-token pre-training yields immense raw capability but misaligned behavior—directly motivating InstructGPT’s RLHF alignment pipeline.',
      codeOrFormula: 'max P_internet(next_token | prompt)  ≠  max Utility_human(response | instruction)',
    },
  ],
};
