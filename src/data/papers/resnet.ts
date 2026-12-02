import type { PaperData } from '../../types/papers';

export const RESNET_PAPER: PaperData = {
  id: 'resnet',
  order: 2,
  year: 2015,
  shortTitle: 'ResNet',
  fullTitle: 'Deep Residual Learning for Image Recognition',
  authors: 'Kaiming He, Xiangyu Zhang, Shaoqing Ren, Jian Sun',
  venue: 'CVPR 2016 (Best Paper) · ILSVRC-2015 Winner',
  url: 'https://arxiv.org/abs/1512.03385',
  accentHex: '#0071E3',
  accentGradient: 'from-[#0071E3] to-[#34C759]',
  eraTag: 'Chapter II · Infinite Depth',
  oneLiner: 'A single wire — y = F(x) + x — solved the vanishing signal wall and let neural networks grow from 19 layers to 1,000+.',
  whyNobodyUnderstandsIt:
    'Almost everyone thinks ResNet fixed overfitting or only fixed vanishing gradients. The paper’s shock discovery was the "Degradation Problem": a 56-layer plain network had WORSE training error than a 20-layer network—even though a 56-layer net could trivially copy the 20-layer net and do nothing in the extra 36 layers! Neural layers struggle to learn "do nothing" (identity). Adding "+ x" makes "do nothing" the effortless zero default.',
  bridgeToNext:
    'ResNet’s residual connection (+ x) became universal plumbing—two years later, every single Transformer block wrapped Self-Attention and MLPs inside ResNet’s exact residual highway.',
  stats: [
    { label: 'Top-5 Error', value: '3.57%', detail: 'First network to surpass estimated human ImageNet accuracy (~5.1%)' },
    { label: 'Depth Leap', value: '152 Layers', detail: '8× deeper than VGG-19 yet lower computational complexity (FLOPs)' },
    { label: 'Core Equation', value: 'F(x) + x', detail: 'Zero extra parameters for identity skip connections' },
    { label: 'Citations', value: '250,000+', detail: 'Most cited deep learning paper in history; inside every LLM today' },
  ],
  levels: {
    age5: {
      headline: 'The Magic Shortcut Slide That Stopped the Whisper Game From Breaking',
      summary:
        'Have you ever played the Telephone whisper game with 50 kids in a row? By the last kid, "purple elephant" turns into "squishy pancake"! ResNet added a magic megaphone wire so the original message skips right past and kids only add tiny helpful edits.',
      deepDive: [
        'Scientists thought: "If an 8-floor robot brain is smart, a 50-floor robot brain must be SUPER smart!" But when they built it, the 50-floor brain actually got MORE confused than the 20-floor brain.',
        'Why? Because every floor had to rebuild the whole picture from scratch. If even a few floors got clumsy, the picture got blurry and disappeared.',
        'ResNet added a bright express slide next to every pair of floors! The original picture rides safely down the slide, and each floor only paints a tiny sticker on top if needed. If a floor isn’t needed, it paints nothing—and the picture stays crystal clear!',
      ],
      analogyOrMechanismLabel: 'Picture-Book Analogy',
      analogyOrMechanism:
        'Imagine tracing a drawing over 100 sheets of paper. Normally, each kid redraws the whole drawing from memory—by kid 50 it’s a scribble. With ResNet, you pass the original drawing forward and each kid only adds ONE tiny detail (like eyelashes or shadows) on a clear plastic sheet!',
      keyTakeaway: 'It is much easier to make a small improvement to something good than to rebuild the whole thing from scratch every single step.',
      commonMisconception: 'The shortcut doesn’t skip learning—it keeps the original information safe so each layer can focus purely on adding new helpful details.',
      concreteExample: 'With shortcuts, ResNet climbed all the way to 152 layers—and beat human eyes on the giant ImageNet picture test!',
    },
    age10: {
      headline: 'Why Making a Network Deeper Broke It—And How "+ x" Fixed AI Forever',
      summary:
        'ResNet discovered something weird: stacking too many layers made networks worse even on practice questions they were studying! The fix was astonishingly simple: pass the input straight around each block and add it back at the end.',
      deepDive: [
        'In a plain deep network, every layer has to learn the entire transformation from input to output. Asking 50 layers in a row to pass information cleanly without scrambling it turns out to be super hard for training.',
        'Kaiming He’s team asked: "What if a layer only has to learn the DIFFERENCE (the residual) between what came in and what should go out?" That means Output = Change(Input) + Input.',
        'Now if a layer isn’t needed, setting its weights to zero simply passes the Input straight through untouched! Better yet, when the network checks its mistakes at the end, the correction signal zooms straight back down the shortcut highway to Layer 1 without fading away.',
      ],
      analogyOrMechanismLabel: 'The Express Highway',
      analogyOrMechanism:
        'Picture a 152-exit freeway. In an old network, every car had to get off at EVERY exit, drive through traffic lights, and get back on—by exit 50, traffic was deadlocked. ResNet built an express lane right alongside the exits: cars cruise smoothly and only dip onto side streets when they need to pick something up.',
      keyTakeaway: 'Adding a simple bypass wire lets networks grow 10× deeper while actually becoming EASIER to train.',
      commonMisconception: 'People think deeper always means heavier and slower—ResNet-152 was 8× deeper than VGG-19 yet needed LESS computer math to run!',
      concreteExample: 'Every modern AI—including GPT, Claude, Gemini, AlphaFold, and Stable Diffusion—uses ResNet’s "+ x" highway inside every single layer.',
    },
    age15: {
      headline: 'Learning Edits Instead of Whole Functions: F(x) + x',
      summary:
        'ResNet solved the "degradation problem" by re-parameterizing every block to learn a residual edit F(x) = H(x) − x instead of the full mapping H(x), giving both forward signals and backward gradients an unobstructed superhighway.',
      deepDive: [
        'The paradox: Adding more layers should NEVER increase training error, because a deeper network could always copy the shallower network in its first 20 layers and set the remaining 36 layers to the identity function f(x) = x. Yet in practice, a 56-layer plain net had higher training error than a 20-layer one!',
        'The diagnosis: Optimization algorithms (SGD) struggle to push stacks of nonlinear ReLU layers toward the identity function f(x) = x. But pushing weights toward ZERO is effortless!',
        'The cure: Rewrite the block output as y = F(x) + x. Now, learning the identity mapping just means pushing F(x) → 0. And by the chain rule of calculus, the derivative of (F(x) + x) with respect to x is (F’(x) + 1)—that "+ 1" guarantees gradients never vanish to zero!',
      ],
      analogyOrMechanismLabel: 'Calculus Intuition',
      analogyOrMechanism:
        'Plain layer derivative: multiply 100 small numbers like 0.8 × 0.8 × … × 0.8 = 0.0000000002 (signal dies). Residual block derivative: (1 + F’(x)) — the "+ 1" preserves a direct copy of the error signal all the way back to layer 1.',
      keyEquationLatex: 'y = \\mathcal{F}(x, \\{W_i\\}) + x',
      keyEquationCaption: 'The single most influential equation in deep learning architecture: learn the residual delta F(x) and add the identity shortcut x.',
      keyTakeaway: 'Reparameterizing a hard target (identity) into an easy target (zero) unlocked arbitrary neural network depth.',
      commonMisconception: 'Degradation is NOT overfitting! Overfitting means low training error and high test error. In deep plain nets, TRAINING error itself got worse.',
      concreteExample: 'On CIFAR-10, a 56-layer plain net had higher training AND test error than a 20-layer net. Adding skip connections made a 110-layer—and even 1,202-layer—ResNet train smoothly.',
    },
    undergrad: {
      headline: 'Identity Shortcuts, Bottleneck Blocks, and Gradient Superhighways',
      summary:
        'ResNet introduces parameter-free identity skip connections across 2- or 3-layer convolutional blocks (with BatchNorm and ReLU), enabling 50/101/152-layer architectures via 1×1→3×3→1×1 bottleneck modules.',
      deepDive: [
        'Basic Block (ResNet-18/34): Two 3×3 Conv layers with BatchNorm and ReLU, outputting ReLU(F(x) + x). When spatial resolution halves (stride 2) and channels double, a lightweight 1×1 projection shortcut W_s x matches tensor dimensions.',
        'Bottleneck Block (ResNet-50/101/152): Uses a 1×1 Conv to compress 256 channels → 64, runs a 3×3 Conv at 64 channels, then expands 64 → 256 via 1×1 Conv. This slashes FLOPs so ResNet-152 (11.3B FLOPs) is actually cheaper than VGG-16 (15.3B FLOPs)!',
        'Backpropagation mechanics: Stacking L residual blocks yields x_L = x_l + Σ_{i=l}^{L-1} F(x_i, W_i). Differentiating loss L with respect to x_l gives ∂L/∂x_l = (∂L/∂x_L) · (1 + ∂/∂x_l Σ F(x_i)), ensuring an additive direct gradient path unimpeded by repeated weight matrix multiplications.',
      ],
      analogyOrMechanismLabel: 'Bottleneck Tensor Flow',
      analogyOrMechanism:
        'x (256-ch) ──[1×1 Conv → 64]──[3×3 Conv → 64]──[1×1 Conv → 256]──(+)──► ReLU\n   └───────────────────────── Identity (+ x) ──────────────────────┘',
      keyEquationLatex: '\\frac{\\partial \\mathcal{L}}{\\partial x_l} = \\frac{\\partial \\mathcal{L}}{\\partial x_L}\\left(1 + \\frac{\\partial}{\\partial x_l}\\sum_{i=l}^{L-1} \\mathcal{F}(x_i, W_i)\\right)',
      keyEquationCaption: 'Additive gradient decomposition: the "+ 1" term propagates loss gradients directly from the deepest layer L to any earlier layer l.',
      keyTakeaway: 'Residual blocks + BatchNorm + Global Average Pooling (replacing AlexNet’s massive FC6/FC7 layers) created the clean, modular modern backbone.',
      commonMisconception: 'Highway Networks (Srivastava et al., 2015) had gated shortcuts earlier, but required learnable gate parameters and could still close the highway; ResNet’s parameter-free always-open identity shortcut proved strictly better at extreme depth.',
      concreteExample: 'ResNet also dropped AlexNet/VGG’s giant 4096-unit FC layers in favor of Global Average Pooling → single 1000-way linear layer, cutting parameter bloat dramatically.',
    },
    masters: {
      headline: 'Conditioning Optimization Landscapes, Iterative Refinement, and Ensemble Views',
      summary:
        'Beyond fixing gradient flow, residual connections fundamentally reshape the non-convex loss landscape from chaotic rugged cliffs into smooth, nearly convex basins—and behave structurally like an exponential ensemble of shallow paths.',
      deepDive: [
        'Loss landscape geometry (Li et al., 2018): Visualizing 2D slices of the loss surface of a 56-layer plain CNN reveals violent, chaotic local minima; adding skip connections transforms the identical depth into a smooth funnel amenable to standard SGD.',
        'Unraveled ensemble interpretation (Veit et al., 2016): Expanding an n-block ResNet yields 2ⁿ distinct paths of varying lengths from input to output. Empirically, deleting a single residual block at test time barely degrades accuracy—unlike plain nets, which collapse—showing ResNets operate via iterative refinement of a shared feature representation.',
        'Initialization & Variance Control: Combined with He (Kaiming) initialization and Batch Normalization, each residual branch starts with small-magnitude perturbations around the identity, preventing signal explosion at depth L=100+.',
      ],
      analogyOrMechanismLabel: 'Design & Empirical Insights',
      analogyOrMechanism:
        'Identity shortcuts beat learned 1×1 projection shortcuts across all blocks in ablation (Option A/B vs C) because multiplicative projections reintroduce gradient attenuation across depth.',
      keyEquationLatex: 'x_L = x_l + \\sum_{i=l}^{L-1} \\mathcal{F}(x_i, \\mathcal{W}_i), \\qquad \\mathcal{F}(x) = W_2\\,\\sigma\\big(\\text{BN}(W_1\\,x)\\big)',
      keyEquationCaption: 'Recursive forward expansion showing every deep representation x_L is an additive accumulation of iterative residual updates.',
      keyTakeaway: 'A ResNet is not a sequential pipeline that overwrites state at every layer—it is a shared "residual stream" memory bus that each layer reads from and writes small deltas into.',
      commonMisconception: 'The original 2015 paper placed ReLU AFTER the addition (`ReLU(F(x)+x)`). The authors’ 2016 follow-up ("Identity Mappings in Deep Residual Networks") showed pre-activation (`x + F(ReLU(BN(x)))`) makes the highway truly clean—the exact Pre-LN convention used in modern LLMs.',
      concreteExample: 'ResNet swept 1st place in ALL five competitions in 2015: ImageNet Classification (3.57%), ImageNet Detection, ImageNet Localization, COCO Detection (+28% relative improvement), and COCO Segmentation.',
    },
    phd: {
      headline: 'Discrete Neural ODEs, Jacobian Spectral Conditioning, and the Residual Stream Abstraction',
      summary:
        'Formally, residual networks implement forward Euler discretization of continuous-time dynamical systems dx/dt = F(x(t), θ(t)), conditioning layerwise Jacobians around the identity I + J_F and avoiding exponential singular-value collapse.',
      deepDive: [
        'Spectral / Jacobian analysis: For a plain L-layer network, the end-to-end input-output Jacobian is a product ∏ J_l. Unless every J_l has singular values near 1 (dynamical isometry), singular values collapse or explode exponentially in L. In a ResNet, J = ∏ (I + J_{F_l}); keeping ||J_{F_l}|| small (e.g., O(1/√L)) guarantees well-conditioned singular spectra at arbitrary depth.',
        'Continuous-depth limit (Neural ODEs): Viewing x_{t+1} = x_t + Δt · F(x_t, θ_t) connects ResNets to optimal control and diffeomorphic flows, explaining why features evolve smoothly across depth in a shared ambient space R^d rather than jumping between incompatible subspaces.',
        'Universality into Transformers: In mechanistic interpretability of LLMs (Elhage et al., 2021), the "residual stream" inherited from ResNet is the central linear communication channel through which Attention heads and MLP layers read/write orthogonal feature subspaces.',
      ],
      analogyOrMechanismLabel: 'Dynamical Systems Perspective',
      analogyOrMechanism:
        'Plain Net: x_{t+1} = F_t(x_t) (arbitrary non-diffeomorphic distortion). ResNet: x_{t+1} = x_t + F_t(x_t) (Euler integration of a vector field on a shared feature manifold).',
      keyEquationLatex: 'J_{x_l \\to x_L} = \\prod_{i=l}^{L-1}\\left(I + \\frac{\\partial \\mathcal{F}(x_i, W_i)}{\\partial x_i}\\right) = I + \\sum_{i} J_i + \\sum_{i<j} J_j J_i + \\cdots',
      keyEquationCaption: 'Neumann-like expansion of the layerwise Jacobian: eigenvalues stay clustered near 1, preventing rank collapse and shattered gradients.',
      keyTakeaway: 'ResNet’s enduring theoretical contribution isn’t CNN-specific—it is the architectural discovery of the additive residual stream, which remains the invariant skeleton of every Transformer, Diffusion U-Net, and State-Space Model.',
      commonMisconception: 'Skip connections alone do not eliminate gradient variance growth—without normalization (BN/LN) or 1/√L branch scaling, the residual stream variance grows linearly with depth L.',
      concreteExample: 'Modern GPT/LLaMA architectures scale residual output projections by 1/√(2L) at initialization specifically to keep the residual stream norm O(1) across 100+ layers.',
    },
    executive: {
      headline: 'The Architectural Standard That Turned Deep Learning Into Scalable Infrastructure',
      summary:
        'ResNet removed the ceiling on model depth, surpassing human accuracy on ImageNet and proving that clean, modular architectural primitives can unlock massive performance gains at LOWER compute cost.',
      deepDive: [
        'Efficiency beats brute force: ResNet-152 was 8× deeper than the prior state-of-the-art (VGG-19) yet required LESS compute per image—delivering superior accuracy and lower inference cost simultaneously.',
        'Platform standardization: ResNet became the default visual backbone across autonomous driving, medical imaging, factory quality inspection, and retail search for nearly a decade, slashing engineering risk for enterprise AI teams.',
        'Compounding architectural IP: Though invented at Microsoft Research Asia for computer vision, ResNet’s residual connection was quietly embedded into Google’s Transformer (2017) and OpenAI’s GPT series—making it arguably the highest-leverage line of math in modern software.',
      ],
      analogyOrMechanismLabel: 'Strategic Value',
      analogyOrMechanism:
        'Like standardized shipping containers in global logistics, the Residual Block created a composable building block that scaled reliably from mobile phones (ResNet-18) to hyperscale foundation models.',
      keyTakeaway: 'True breakthroughs often simplify systems rather than complicating them—ResNet added zero parameters to the shortcut yet unlocked an order of magnitude more depth.',
      commonMisconception: 'Executives sometimes dismiss ResNet as "old vision tech." In reality, every frontier LLM and multimodal AI system in production today runs on ResNet’s core skip-connection primitive.',
      concreteExample: 'Crossing the 5.1% human error benchmark on ImageNet (ResNet hit 3.57%) unlocked immediate commercial deployment of computer vision in healthcare radiology, logistics, and ADAS.',
    },
    scientist: {
      headline: 'A Masterclass in Diagnostic Empiricism: Falsifying Overfitting to Uncover Optimization Degradation',
      summary:
        'ResNet is one of the cleanest examples of the scientific method in machine learning: isolating a counterintuitive anomaly through controlled experiments, falsifying the obvious hypothesis, and deriving a minimal universal mechanism.',
      deepDive: [
        'Falsifying the default hypothesis: When deeper nets underperformed shallower ones in 2014–2015, the community blamed vanishing gradients (already largely mitigated by BatchNorm + ReLU) or overfitting. He et al. plotted TRAINING error on 20- vs. 56-layer plain nets—immediately falsifying overfitting.',
        'Constructive existence proof: By noting that a deeper network CAN represent any shallower network via identity layers, the authors cleanly separated representational capacity from optimization accessibility—pinpointing the exact scientific puzzle.',
        'Parsimony (Occam’s Razor): Rather than adding complex gating networks or auxiliary losses, they tested the minimal hypothesis—a parameter-free identity addition—and validated it across ImageNet, CIFAR-10, PASCAL VOC, and MS COCO.',
      ],
      analogyOrMechanismLabel: 'Scientific Method Breakdown',
      analogyOrMechanism:
        'Observation: Deeper nets perform worse → Control: Check training error (also worse → not overfitting) → Constructive Thought Experiment: Identity layers prove solution exists → Minimal Intervention: Reparameterize around identity (+ x) → Universal Replication.',
      keyTakeaway: 'Never blame "lack of capacity" or "overfitting" before separating training optimization failure from generalization error via controlled ablations.',
      commonMisconception: 'ResNet’s triumph wasn’t lucky hyperparameter tuning—it was a clean hypothesis-driven isolation of an optimization bias (zero is easier to learn than identity).',
      concreteExample: 'The paper’s Figure 1 (20-layer vs. 56-layer training & test curves) remains a textbook exemplar of how a single well-designed diagnostic plot can redirect an entire scientific discipline.',
    },
  },
  motionMdHeader: `# Motion.md · ResNet (2015)
title: "The Highway That Unlocked Infinite Depth"
fps: 60 | aspect: 16:9 | palette: ["#0071E3", "#34C759", "#1D1D1F"]
style: Apple Keynote Kinetic Vector`,
  shots: [
    {
      id: 'res-1',
      title: 'The 56-Layer Paradox',
      durationSec: 6,
      camera: 'Split-Graph Push · Plain Net Collapse',
      visualType: 'resnet-degradation',
      captionByTier: {
        simple: 'Weird! Stacking 56 layers made the robot WORSE at its own practice questions than 20 layers!',
        technical: 'Degradation problem: 56-layer plain CNN shows higher training AND test error than 20-layer CNN—ruling out overfitting.',
        strategic: 'Deep learning hit a hard scaling wall: throwing more layers and compute actually made models worse.',
      },
      highlightStat: '56-Layer > 20-Layer Error',
      motionScript: `shot: 01_degradation_paradox
duration: 6.0s
elements: [Curve20Layer, Curve56Layer, ParadoxCallout]
animate: drawTrainingCurves() -> highlightGap("Not Overfitting!")`,
    },
    {
      id: 'res-2',
      title: 'The Identity Bypass: F(x) + x',
      durationSec: 6,
      camera: 'Architectural Zoom · Shortcut Arc Ignition',
      visualType: 'resnet-highway',
      captionByTier: {
        simple: 'Add one glowing express slide around each block! Now layers only paint tiny improvements instead of redrawing everything.',
        technical: 'Reparameterizing H(x) := F(x) + x makes the identity mapping trivial (drive F(x) → 0) with zero extra parameters.',
        strategic: 'One parameter-free wire unlocked 152+ layers—and became the universal skeleton inside every modern LLM.',
      },
      highlightStat: 'y = F(x) + x',
      motionScript: `shot: 02_identity_bypass
duration: 6.0s
elements: [ConvBlock, IdentityArc, SumNode]
spring: { stiffness: 300, damping: 24 }
animate: igniteBypassArc(#0071E3) -> pulseAddition("+ x")`,
    },
    {
      id: 'res-3',
      title: 'The Unbroken Gradient Pulse',
      durationSec: 6,
      camera: 'Reverse-Flow Tracking Shot · Layer 152 → Layer 1',
      visualType: 'resnet-gradient',
      captionByTier: {
        simple: 'When the robot checks its answer, the learning signal zips straight back down the express slide without fading out!',
        technical: 'Backprop gradient ∂L/∂x_l = (∂L/∂x_L)(1 + ∂ΣF/∂x_l): the additive "+1" prevents vanishing gradients across 100+ layers.',
        strategic: 'Eliminated unstable training bottlenecks, making ultra-deep models predictable and reproducible at industrial scale.',
      },
      highlightStat: '∂/∂x = 1 + F′(x)',
      motionScript: `shot: 03_gradient_highway
duration: 6.0s
elements: [LayerStack152, PlainPulse_Fading, ResidualPulse_Bright]
animate: raceBackwardPulses(plain=decay(0.8^L), residual=constant(1.0))`,
    },
    {
      id: 'res-4',
      title: 'Surpassing Human Vision',
      durationSec: 6,
      camera: 'Hero Elevation · 152 Layers, 3.57% Error',
      visualType: 'resnet-scale',
      captionByTier: {
        simple: '152 layers tall—and for the first time in history, a computer beat human eyes on ImageNet!',
        technical: 'ResNet-152 hit 3.57% top-5 error (vs ~5.1% human benchmark) at lower FLOPs than 19-layer VGG.',
        strategic: 'Swept all 5 ILSVRC & COCO benchmarks and established the modular residual stream behind all modern AI.',
      },
      highlightStat: '3.57% Top-5 · 152 Layers',
      motionScript: `shot: 04_surpassing_human
duration: 6.0s
elements: [HumanLine_5_1, ResNetBar_3_57, DepthTower152]
spring: { stiffness: 260, damping: 22 }
animate: elevateTower(152) + crossBenchmarkLine("5.1% Human")`,
    },
  ],
  rederiveMapTitle: '.rederive/resnet.map.md — Rederiving Residual Learning',
  rederiveSteps: [
    {
      stepNumber: 1,
      problemTitle: 'Diagnosing Why the 56-Layer Network Failed',
      constraint:
        'You already have ReLU and BatchNorm. You compare a 20-layer CNN and a 56-layer CNN on CIFAR-10. Shockingly, the 56-layer network has HIGHER error on BOTH the training set and the test set.',
      question: 'What did you just prove is NOT the cause of this failure?',
      hint: 'Look closely at the TRAINING error—not just the test error.',
      choices: [
        {
          id: 'a',
          label: 'It is NOT overfitting—overfitting would produce LOWER training error and higher test error',
          isOptimal: true,
          socraticReply:
            'Exact diagnosis! A 56-layer net has strictly more capacity than a 20-layer net (the extra 36 layers could simply act as identity copies). Failing on the training set proves this is an OPTIMIZATION problem, not overfitting.',
        },
        {
          id: 'b',
          label: 'It means 56 layers has too few parameters for CIFAR-10',
          isOptimal: false,
          socraticReply:
            'No—the 56-layer net has nearly 3× MORE parameters than the 20-layer net that beat it!',
        },
        {
          id: 'c',
          label: 'It proves deeper networks are mathematically less expressive',
          isOptimal: false,
          socraticReply:
            'By construction, any 20-layer function can be represented by a 56-layer network by setting the extra 36 layers to f(x) = x. So expressivity is NOT the issue.',
        },
      ],
      paperInsight:
        'He et al. named this the "Degradation Problem": solvers struggle to approximate identity mappings using multiple stacked nonlinear layers.',
      codeOrFormula: 'If H_56(x) = I(I(...H_20(x))) exists, worse train error ⇒ optimization barrier',
    },
    {
      stepNumber: 2,
      problemTitle: 'Making "Do Nothing" Effortless',
      constraint:
        'You now know the solver struggles to push a stack of nonlinear Conv+ReLU layers to equal the identity function H(x) = x. Yet SGD is great at pushing weights toward ZERO (via small initialization and weight decay).',
      question: 'How do you rewrite a block’s output so that driving its weights to zero makes the block compute the exact identity function?',
      hint: 'If F(x) = 0, what must you add to F(x) to get x back?',
      choices: [
        {
          id: 'a',
          label: 'Define the output as y = F(x) + x, forcing the layers to learn only the residual delta F(x) = H(x) − x',
          isOptimal: true,
          socraticReply:
            'Boom! You just rederived the Residual Block. Now if an extra layer isn’t needed, pushing its weights to 0 gives y = 0 + x = x effortlessly—and gradients get an automatic "+ 1" highway!',
        },
        {
          id: 'b',
          label: 'Multiply the block output by x: y = F(x) · x',
          isOptimal: false,
          socraticReply:
            'Close intuition, but if weights go to 0 then y = 0 · x = 0 (signal destroyed!), and multiplying across 100 layers causes activations/gradients to explode or vanish exponentially.',
        },
        {
          id: 'c',
          label: 'Add a learnable matrix W_s to every shortcut: y = F(x) + W_s x',
          isOptimal: false,
          socraticReply:
            'He et al. actually tested this! Adding dense projection matrices on every shortcut adds parameters AND reintroduces multiplicative distortion to gradients. Parameter-free identity (+ x) works better!',
        },
      ],
      paperInsight:
        'With y = F(x, {W_i}) + x, the shortcut adds zero extra parameters and zero extra computational complexity, while turning deep optimization smooth.',
      codeOrFormula: 'y = F(x, {W_i}) + x   ⇒   F(x) = 0 gives exact identity y = x',
    },
    {
      stepNumber: 3,
      problemTitle: 'Scaling to 152 Layers Without Melting the GPU',
      constraint:
        'Your skip connections work! You want to scale from 34 layers to 152 layers on ImageNet. Stacking 3×3 convolutions at 256 channels for 152 layers will blow past your compute budget.',
      question: 'How can you redesign the 2-layer 3×3 block into a 3-layer "Bottleneck" block that stays deep while slashing FLOPs?',
      hint: 'What does a 1×1 convolution do to the channel count before and after the expensive 3×3 convolution?',
      choices: [
        {
          id: 'a',
          label: '1×1 Conv (256→64 compress) → 3×3 Conv (64→64) → 1×1 Conv (64→256 expand), plus identity skip',
          isOptimal: true,
          socraticReply:
            'Masterful! You rederived the ResNet Bottleneck block. Doing the expensive 3×3 spatial math in a narrow 64-channel throat lets ResNet-152 run with FEWER FLOPs than 16-layer VGG!',
        },
        {
          id: 'b',
          label: 'Use 7×7 convolutions everywhere so you need fewer channels',
          isOptimal: false,
          socraticReply:
            'A 7×7 kernel costs (49/9) ≈ 5.4× more FLOPs than a 3×3 kernel—making extreme depth even more expensive.',
        },
        {
          id: 'c',
          label: 'Keep two 4,096-unit fully connected layers at the end to compensate for fewer Conv channels',
          isOptimal: false,
          socraticReply:
            'Those FC layers alone add ~100M parameters! ResNet actually deleted them and replaced them with parameter-free Global Average Pooling.',
        },
      ],
      paperInsight:
        'ResNet-152 has 11.3 billion FLOPs vs. VGG-16’s 15.3 billion FLOPs—8× deeper, faster to compute, and 3.57% top-5 error.',
      codeOrFormula: 'Bottleneck: [1×1, 64] → [3×3, 64] → [1×1, 256] + x',
    },
  ],
};
