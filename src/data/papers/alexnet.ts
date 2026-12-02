import type { PaperData } from '../../types/papers';

export const ALEXNET_PAPER: PaperData = {
  id: 'alexnet',
  order: 1,
  year: 2012,
  shortTitle: 'AlexNet',
  fullTitle: 'ImageNet Classification with Deep Convolutional Neural Networks',
  authors: 'Alex Krizhevsky, Ilya Sutskever, Geoffrey E. Hinton',
  venue: 'NeurIPS 2012 (ILSVRC-2012 Winner)',
  url: 'https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html',
  accentHex: '#FF6B00',
  accentGradient: 'from-[#FF6B00] to-[#FF9F0A]',
  eraTag: 'Chapter I · The Ignition',
  oneLiner: 'The night video-game graphics cards taught a computer to truly see—and ignited the modern AI revolution.',
  whyNobodyUnderstandsIt:
    'People think AlexNet invented neural networks or convolutions. Neither is true (both existed in the 1980s). AlexNet’s real genius was an engineering synthesis: harnessing two consumer gaming GPUs, swapping smooth curves for a dead-simple hinge (ReLU), and randomly turning off half the neurons (Dropout) so 60 million knobs could learn from 1.2 million photos without memorizing them.',
  bridgeToNext:
    'AlexNet proved deeper networks see better—but when researchers tried stacking 20, 50, or 100 layers like AlexNet, training mysteriously collapsed. ResNet solved that wall.',
  stats: [
    { label: 'Top-5 Error', value: '15.3%', detail: 'Crushed runner-up (26.2%) by 10.9 percentage points' },
    { label: 'Parameters', value: '60M', detail: '650,000 neurons across 5 Conv + 3 FC layers' },
    { label: 'Hardware', value: '2× GTX 580', detail: '3 GB gaming GPUs in a bedroom desktop, 5–6 days' },
    { label: 'Speedup', value: '6× Faster', detail: 'ReLU reached 25% train error 6× faster than tanh' },
  ],
  levels: {
    age5: {
      headline: 'Teaching a Robot to Play "I Spy" With Video-Game Superpowers',
      summary:
        'Imagine showing a little robot a million picture cards of dogs, firetrucks, and bananas until it learns to spot them all by itself—without anyone telling it what ears or wheels look like.',
      deepDive: [
        'Before AlexNet, grown-ups had to write giant rulebooks for computers: "A cat has two pointy triangles on top and whiskers in the middle." That broke the moment a cat curled into a ball.',
        'Three scientists built a giant stack of magnifying glasses called AlexNet. The bottom magnifying glasses only look for tiny crayons strokes and edges. The middle ones glue edges into noses and wheels. The top ones yell "THAT’S A PUPPY!"',
        'Because looking at a million pictures takes forever, they plugged the robot’s brain into two fast video-game cards—and even played a silly game where half the robot’s helper brains took a nap during practice so nobody could get lazy!',
      ],
      analogyOrMechanismLabel: 'Picture-Book Analogy',
      analogyOrMechanism:
        'Think of an assembly line of 8 kids sorting Lego pictures. Kid 1 spots red bricks and straight lines. Kid 3 spots wheels. Kid 8 shouts "Firetruck!" And every round, half the kids close their eyes so every single kid has to actually learn the game instead of copying their neighbor.',
      keyTakeaway: 'Let the computer discover its own clues from lots of examples instead of writing fragile rules by hand.',
      commonMisconception: 'AlexNet did not "memorize" every photo like a flashcard deck—it learned reusable visual building blocks like edges, textures, and shapes.',
      concreteExample: 'Show AlexNet a photo of a leopard hiding in grass: Layer 1 sees slanted dark stripes, Layer 3 sees spotted fur patterns, Layer 5 sees cat faces, and Layer 8 votes 94% Leopard.',
    },
    age10: {
      headline: 'How Gaming Graphics Cards Beat Every Hand-Coded Vision Program',
      summary:
        'In 2012, AlexNet entered the world’s toughest picture-guessing contest (1,000 categories, 1.2 million photos) and won by a landslide so huge that the entire field of computer vision changed overnight.',
      deepDive: [
        'AlexNet stacked 8 layers of pattern detectors. Each layer takes the patterns found by the previous layer and combines them into bigger concepts—from simple lines to eyes, tires, and whole animals.',
        'Normal computer processors (CPUs) do math one step at a time, like one chef chopping 1,000 carrots. Graphics cards (GPUs) made for 3D video games have thousands of mini-calculators working together, like 1,000 chefs chopping simultaneously.',
        'The team also used a clever shortcut called ReLU: if a detector’s score is negative, just set it to zero; if positive, keep it. That simple rule made learning 6 times faster than the curvy math everyone else used.',
      ],
      analogyOrMechanismLabel: 'How It Works',
      analogyOrMechanism:
        'Imagine a detective squad split across two walkie-talkie rooms (two GPUs). Each room scans half the clues in parallel, occasionally trades notes in the middle, and practices with tilted, cropped, and re-tinted photos so they can’t cheat by memorizing background lighting.',
      keyTakeaway: 'Combining massive data, parallel gaming hardware, and a few simple mathematical tricks beat decades of hand-engineered vision rules.',
      commonMisconception: 'People assume you needed a billion-dollar supercomputer—AlexNet was trained on two $500 desktop NVIDIA GTX 580 graphics cards.',
      concreteExample: 'Runner-up systems made mistakes on 26.2% of test images. AlexNet slashed that error down to 15.3%—a leap larger than the previous several years of progress combined.',
    },
    age15: {
      headline: 'The Four Engineering Tricks That Unlocked Deep Learning',
      summary:
        'AlexNet wasn’t one magic idea—it was the exact recipe of four practical breakthroughs (GPU parallelism, ReLU activations, Dropout regularization, and Data Augmentation) that finally made deep neural networks trainable at scale.',
      deepDive: [
        'Convolutional layers slide small grids of numbers (filters) across an image. Early filters learn edge/color detectors; deeper filters detect object parts. Because the same filter slides everywhere, a cat detector works whether the cat is top-left or bottom-right.',
        'Old networks used smooth S-shaped functions (sigmoid or tanh) whose slopes become nearly flat for big numbers, starving learning. AlexNet replaced them with ReLU: f(x) = max(0, x). Its slope is always 1 for positive values, so error signals flow fast.',
        'With 60 million adjustable weights, AlexNet could easily overfit (memorize the training set and fail on new images). The authors stopped this in two ways: randomly zeroing 50% of neurons during training (Dropout) and multiplying the dataset by flipping, cropping, and tinting images.',
      ],
      analogyOrMechanismLabel: 'The 4-Part Formula',
      analogyOrMechanism:
        '1) Data: 1.2M labeled ImageNet photos → 2) Compute: Custom CUDA kernels split across 2 GPUs → 3) Speed: ReLU non-saturating activation → 4) Generalization: Dropout + Image Augmentation.',
      keyEquationLatex: 'f(x) = \\max(0, x)',
      keyEquationCaption: 'ReLU (Rectified Linear Unit): dead simple, non-saturating for x > 0, and 6× faster to converge than tanh.',
      keyTakeaway: 'Deep networks had been theoretically known for decades; AlexNet showed that scale + non-saturating activations + strong regularization turns theory into unstoppable reality.',
      commonMisconception: 'Dropout is NOT used at test time—at test time all neurons are active, and their outputs are simply multiplied by 0.5 to match the expected magnitude.',
      concreteExample: 'When feeding a 256×256 image, AlexNet extracts random 224×224 crops and horizontal reflections—effectively expanding the training data by 2,048× without taking a single new photo.',
    },
    undergrad: {
      headline: '8-Layer Split-GPU CNN Architecture & Regularization Blueprint',
      summary:
        'AlexNet maps a 224×224×3 RGB tensor through 5 convolutional layers (with overlapping max-pooling and local response normalization) and 3 fully connected layers ending in a 1000-way softmax classifier.',
      deepDive: [
        'Layer progression: Conv1 (96 kernels of 11×11×3, stride 4) → MaxPool (3×3, stride 2) → Conv2 (256 of 5×5×48) → MaxPool → Conv3 (384 of 3×3×256) → Conv4 (384 of 3×3×192) → Conv5 (256 of 3×3×192) → MaxPool → FC6 (4096) → FC7 (4096) → FC8 (1000-class Softmax).',
        'Because a single GTX 580 only had 3 GB VRAM, Krizhevsky split the channel dimension in half across 2 GPUs using hand-written CUDA (`cuda-convnet`). GPUs only communicated at Conv3 and the FC layers—an accidental grouped convolution that actually improved specialization (GPU 0 learned color-agnostic edges; GPU 1 learned color blobs).',
        'Optimization used SGD with momentum (0.9), batch size 128, weight decay 0.0005, and initial learning rate 0.01 (manually divided by 10 three times when validation error plateaued). Crucially, weight decay wasn’t just regularization—it reduced training error too.',
      ],
      analogyOrMechanismLabel: 'Architecture Pipeline',
      analogyOrMechanism:
        'Input (224×224×3) → [Conv1→ReLU→LRN→Pool] → [Conv2→ReLU→LRN→Pool] → [Conv3→ReLU] → [Conv4→ReLU] → [Conv5→ReLU→Pool] → [FC6→ReLU→Drop 0.5] → [FC7→ReLU→Drop 0.5] → [FC8→Softmax 1000].',
      keyEquationLatex: 'b_{x,y}^{i} = a_{x,y}^{i} \\bigg/ \\left( k + \\alpha \\sum_{j=\\max(0, i-n/2)}^{\\min(N-1, i+n/2)} (a_{x,y}^{j})^2 \\right)^{\\beta}',
      keyEquationCaption: 'Local Response Normalization (LRN) across adjacent feature maps (k=2, n=5, α=10⁻⁴, β=0.75) — later superseded by BatchNorm.',
      keyTakeaway: 'Over 90% of AlexNet’s 60M parameters live in FC6–FC8, whereas most FLOPs live in Conv1–Conv5—a compute/memory split that shaped every CNN design for the next decade.',
      commonMisconception: 'The paper lists input size as 224×224, though the exact arithmetic for Conv1 (stride 4, 11×11 kernel → 55×55 output) actually implies 227×227 (with implicit padding).',
      concreteExample: 'At inference, AlexNet averages predictions over 10 crops (4 corners + center, plus horizontal flips) — reducing top-5 error even further via test-time augmentation.',
    },
    masters: {
      headline: 'Breaking Gradient Saturation & Co-Adaptation at Million-Image Scale',
      summary:
        'AlexNet’s empirical ablations demonstrate that removing even a single middle convolutional layer degrades top-1 accuracy by ~2%, establishing depth itself as a primary representational driver once optimization bottlenecks are removed.',
      deepDive: [
        'Why ReLU mattered mathematically: Sigmoid/tanh activations saturate as |z| grows, driving ∂σ/∂z → 0 and stalling SGD in deep stacks. ReLU maintains unit gradient on the positive orthant, trading smoothness for piecewise-linear conditioning and sparse activations.',
        'Why Dropout works as an implicit ensemble: Randomly masking hidden units with p=0.5 samples from 2ⁿ sub-networks sharing weights. This suppresses complex neuronal co-adaptations and approximates geometric model averaging at O(1) test-time cost by scaling weights by 0.5.',
        'Data augmentation via PCA Color Jittering: The authors performed PCA on RGB pixel values across ImageNet and added multiples of principal components scaled by N(0, 0.1) eigenvalues—encoding illumination and color-temperature invariance directly into the data distribution, shaving >1% off top-1 error.',
      ],
      analogyOrMechanismLabel: 'Ablation & Design Trade-offs',
      analogyOrMechanism:
        'LRN shaved 1.4% top-1 error; overlapping pooling (stride 2 < kernel 3) shaved 0.4% and reduced overfitting; Dropout doubled convergence epochs but prevented severe overfitting in the 4096-wide FC layers; 7-model ensemble reached 15.3% top-5 (single model: 18.2%).',
      keyEquationLatex: '\\mathbf{v}_{t+1} = 0.9\\,\\mathbf{v}_t - 0.0005\\,\\epsilon\\,\\mathbf{w}_t - \\epsilon \\left\\langle \\frac{\\partial L}{\\partial \\mathbf{w}} \\Big|_{\\mathbf{w}_t} \\right\\rangle_{D_t}, \\quad \\mathbf{w}_{t+1} = \\mathbf{w}_t + \\mathbf{v}_{t+1}',
      keyEquationCaption: 'Exact SGD + Momentum + L2 weight decay update rule from Section 5 of Krizhevsky et al. (2012).',
      keyTakeaway: 'AlexNet proved that end-to-end learned hierarchical features dominate hand-crafted descriptors (SIFT, HOG, Fisher Vectors) once dataset size, GPU throughput, and regularization cross a critical threshold.',
      commonMisconception: 'LRN was not the main reason AlexNet worked—later studies (e.g., VGG) showed LRN contributes minimally compared to ReLU, Dropout, and GPU-enabled scale.',
      concreteExample: 'Nearest-neighbor retrieval in FC7’s 4096-D Euclidean space grouped semantically similar images (e.g., elephants in totally different poses) even when pixel-space L2 distance was huge.',
    },
    phd: {
      headline: 'Piecewise-Linear Feature Hierarchies, Implicit Grouped Convolutions, and Representation Geometry',
      summary:
        'From a theoretical lens, AlexNet demonstrated that deep compositions of locally connected, translation-equivariant piecewise-linear maps achieve superior sample efficiency on natural image manifolds compared to shallow kernel methods over engineered invariances.',
      deepDive: [
        'Representational geometry: ReLU networks partition the input space into an exponential number of linear regions with depth. Combined with spatial convolution (imposing locality + weight sharing) and overlapping max-pooling (local translation invariance), AlexNet learns a hierarchical manifold flattening where Euclidean proximity in FC7 aligns with semantic class topology.',
        'Hardware-induced architectural discovery: The dual-GPU split (no cross-GPU connectivity in Conv2, Conv4, Conv5) accidentally introduced grouped convolutions—later formalized in ResNeXt—which decoupled frequency/orientation Gabor filters (GPU 1) from chromatic blob filters (GPU 2) consistently across random seeds.',
        'Limitations exposed immediately: Despite 15.3% top-5 error, AlexNet suffered from massive parameter bloat in FC6 (37.7M of 60M params), coarse 11×11 stride-4 first-layer receptive fields (discarding fine spatial detail), lack of normalization stability (no BatchNorm yet), and inability to scale past ~15–20 layers due to optimization degradation.',
      ],
      analogyOrMechanismLabel: 'Theoretical Lens',
      analogyOrMechanism:
        'Inductive bias = Translation equivariance (Conv) + Piecewise-linear non-saturating cones (ReLU) + Stochastic structural regularization (Dropout) + Illumination-invariant data measure (PCA jitter).',
      keyEquationLatex: '\\mathcal{L}(\\theta) = -\\frac{1}{B}\\sum_{i=1}^{B} \\log \\frac{\\exp(z_{i,y_i})}{\\sum_{c=1}^{1000} \\exp(z_{i,c})} + \\frac{\\lambda}{2}\\|\\theta\\|_2^2, \\quad \\tilde{\\mathbf{h}}^{(l)} = \\mathbf{m}^{(l)} \\odot \\max(0, W^{(l)}\\tilde{\\mathbf{h}}^{(l-1)} + b^{(l)})',
      keyEquationCaption: 'Cross-entropy objective with L2 decay and Bernoulli Dropout masks m^(l) ~ Bernoulli(0.5) applied to FC6/FC7.',
      keyTakeaway: 'AlexNet didn’t solve the theory of why overparameterized non-convex SGD generalizes—in fact, it created the modern generalization puzzle by succeeding wildly in a regime classical VC-dimension bounds predicted should catastrophically overfit.',
      commonMisconception: 'The 2-GPU column split was NOT motivated by neuroscience—it was pure 3 GB VRAM necessity that happened to yield emergent functional specialization reminiscent of biological visual pathways.',
      concreteExample: 'Replacing SIFT + Spatial Pyramid Matching + SVM pipelines with a single differentiable end-to-end map initiated the transition from feature engineering to architecture engineering.',
    },
    executive: {
      headline: 'The "Hardware × Data" Inflection Point That Created a Multi-Trillion-Dollar Industry',
      summary:
        'AlexNet was the moment AI moved from an academic curiosity into an industrial engine—proving that commoditized parallel compute (GPUs) + large labeled datasets outperform decades of expert human rule-writing.',
      deepDive: [
        'The strategic shockwave: For 30 years, computer vision teams hired PhDs to hand-craft specialized domain heuristics. In one week in October 2012, three researchers with two consumer NVIDIA GPUs rendered that entire R&D playbook obsolete.',
        'Why NVIDIA won the decade: AlexNet revealed that deep learning is fundamentally matrix multiplication at scale. NVIDIA’s early bet on CUDA (2006) turned gaming silicon into the indispensable pick-and-shovel infrastructure of the AI era.',
        'The M&A signal: Within months, Google acquired Geoffrey Hinton’s newly formed 3-person company (DNNresearch) for $44M—kickstarting the Big Tech AI talent war across Google, Meta, Microsoft, and Baidu.',
      ],
      analogyOrMechanismLabel: 'Executive Strategic Lens',
      analogyOrMechanism:
        'Shift in Competitive Moat: Before 2012, moat = proprietary hand-coded algorithms. After 2012, moat = proprietary data flywheels + GPU compute infrastructure + end-to-end learning talent.',
      keyTakeaway: 'Whenever a problem can be framed as learning from massive labeled data on parallel compute, hand-crafted domain rules will eventually be outscaled.',
      commonMisconception: 'Executives often think ChatGPT started the AI wave in 2022. Every modern foundation model stands directly on the GPU-accelerated deep learning revolution triggered by AlexNet in 2012.',
      concreteExample: 'ImageNet error dropped by >40% relative in a single leap—analogous to aviation jumping from biplanes straight to jet turbines in one year.',
    },
    scientist: {
      headline: 'The Empirical Vindication of Connectionism Over Symbolic Feature Engineering',
      summary:
        'AlexNet functioned as a decisive Popperian refutation of the prevailing 2000s consensus that deep neural networks were unoptimizable local-minima traps inferior to convex kernel machines (SVMs).',
      deepDive: [
        'Epistemological shift: For a decade, statistical learning theory favored convex objectives (SVMs, boosting) with provable global optima over hand-designed features. AlexNet showed that non-convex optimization in high-dimensional parameter spaces finds remarkably generalizable solutions when paired with sufficient data.',
        'The role of benchmarks as scientific instruments: Fei-Fei Li’s ImageNet dataset (14M+ images, 1000-class ILSVRC benchmark) acted like the telescope for deep learning—without a standardized, high-variance empirical benchmark, the superiority of deep hierarchies remained invisible on toy datasets like MNIST or CIFAR-10.',
        'Reproducibility and open science: By publishing exact hyperparameters, error ablations, and releasing `cuda-convnet`, the authors enabled immediate worldwide replication, turning a single lab result into a reproducible scientific paradigm shift (Kuhn’s paradigm revolution).',
      ],
      analogyOrMechanismLabel: 'Scientific Paradigm Shift',
      analogyOrMechanism:
        'Old Paradigm: Domain-crafted invariant features + convex classifier (guaranteed optimum on weak representation). New Paradigm: End-to-end non-convex representation learning driven by benchmark scale.',
      keyTakeaway: 'In empirical AI, measurement infrastructure (ImageNet) + instrumentation (GPUs) can overturn deeply entrenched theoretical priors almost overnight.',
      commonMisconception: 'AlexNet did not invalidate statistical learning theory; rather, it revealed that classical worst-case uniform convergence bounds fail to capture the implicit regularization of SGD on structured natural distributions.',
      concreteExample: 'Within 24 months of ILSVRC-2012, virtually 100% of ImageNet entrants switched to deep CNNs, and top-5 error plunged from 26% (2011) to 15.3% (2012) to human-level ~5% by 2015.',
    },
  },
  motionMdHeader: `# Motion.md · AlexNet (2012)
title: "The Night GPUs Learned to See"
fps: 60 | aspect: 16:9 | palette: ["#FF6B00", "#FF9F0A", "#1D1D1F"]
style: Apple Keynote Kinetic Vector`,
  shots: [
    {
      id: 'alex-1',
      title: 'The Dual-GPU Split',
      durationSec: 6,
      camera: 'Dolly-in · Isometric Twin-Tower Reveal',
      visualType: 'alexnet-split',
      captionByTier: {
        simple: 'Two video-game cards split the picture in half so the robot can look twice as fast!',
        technical: '60M parameters partitioned across 2× GTX 580 (3 GB VRAM) with cross-GPU sync only at Conv3 & FC layers.',
        strategic: 'Consumer gaming silicon ($1,000 total) outperformed decades of hand-engineered vision systems.',
      },
      highlightStat: '2× GTX 580 · 3 GB',
      motionScript: `shot: 01_dual_gpu_split
duration: 6.0s
elements: [InputImage224, GPU0_Tower, GPU1_Tower, CrossSyncBeam]
spring: { stiffness: 280, damping: 26 }
animate: splitChannels(224x224x3) -> parallelConv([GPU0, GPU1]) -> bridge(Conv3)`,
    },
    {
      id: 'alex-2',
      title: 'ReLU Shatters Saturation',
      durationSec: 6,
      camera: 'Macro Pan · Curve Morph (tanh → ReLU)',
      visualType: 'alexnet-relu',
      captionByTier: {
        simple: 'Instead of squishy curvy math that gets tired, ReLU uses a sharp ramp: zero on the left, straight up on the right!',
        technical: 'f(x) = max(0, x) eliminates vanishing gradients for x > 0, accelerating training convergence by 6× over tanh.',
        strategic: 'A one-line mathematical simplification slashed compute time by 83%, unlocking billion-operation experiments.',
      },
      highlightStat: '6× Faster Training',
      motionScript: `shot: 02_relu_morph
duration: 6.0s
elements: [TanhCurve, ReLURamp, GradientPulse]
ease: cubic-bezier(0.22, 1, 0.36, 1)
animate: morphPath(tanh -> relu) + acceleratePulse(6x)`,
    },
    {
      id: 'alex-3',
      title: 'Dropout Breaks Memorization',
      durationSec: 6,
      camera: 'Top-Down Matrix · Stochastic Flicker',
      visualType: 'alexnet-dropout',
      captionByTier: {
        simple: 'Every practice round, half the helper brain cells take a nap so nobody can cheat by copying their friend!',
        technical: 'Bernoulli(0.5) masking in FC6 & FC7 suppresses neuronal co-adaptation and approximates an exponential ensemble.',
        strategic: 'Turned massive 60M-parameter capacity from a memorization liability into genuine real-world generalization.',
      },
      highlightStat: 'p = 0.5 Dropout',
      motionScript: `shot: 03_dropout_mask
duration: 6.0s
elements: [NeuronGrid4096, BernoulliMask]
animate: sampleMask(p=0.5, interval=0.8s) -> dimMaskedNodes() -> strengthenSurvivors()`,
    },
    {
      id: 'alex-4',
      title: 'The 10.9-Point Shockwave',
      durationSec: 6,
      camera: 'Hero Bar Reveal · ILSVRC-2012 Leaderboard',
      visualType: 'alexnet-score',
      captionByTier: {
        simple: 'AlexNet smashed the world championship score—and every scientist in the world realized a new age had begun!',
        technical: '15.3% top-5 error vs. 26.2% runner-up (SIFT + Fisher Vectors): a 41.6% relative error reduction in one year.',
        strategic: 'Triggered the global Big Tech AI race, NVIDIA’s GPU dominance, and the modern deep learning economy.',
      },
      highlightStat: '15.3% vs 26.2%',
      motionScript: `shot: 04_imagenet_shockwave
duration: 6.0s
elements: [BarRunnerUp_26_2, BarAlexNet_15_3, DeltaCallout]
spring: { stiffness: 320, damping: 24 }
animate: dropErrorBar(26.2 -> 15.3) + flashBadge("-10.9 pts")`,
    },
  ],
  rederiveMapTitle: '.rederive/alexnet.map.md — Rederiving the 2012 Breakthrough',
  rederiveSteps: [
    {
      stepNumber: 1,
      problemTitle: 'Escaping Slow Saturating Activations',
      constraint:
        'It is 2012. You built an 8-layer CNN for 1.2 million ImageNet photos using standard tanh neurons. Training crawls at a snail’s pace—taking weeks just to drop error slightly—because gradients shrink whenever neurons get large.',
      question: 'How would you change the neuron activation function to train 6× faster without breaking backpropagation?',
      hint: 'What is the simplest possible nonlinear function whose slope never flattens out for positive numbers?',
      choices: [
        {
          id: 'a',
          label: 'Use a steeper sigmoid curve (1 / (1 + e^-10x))',
          isOptimal: false,
          socraticReply:
            'Careful! Making sigmoid steeper actually makes saturation WORSE—outside a tiny band around zero, the derivative is practically 0.0000, freezing learning completely.',
        },
        {
          id: 'b',
          label: 'Replace tanh with a half-wave rectifier: f(x) = max(0, x)',
          isOptimal: true,
          socraticReply:
            'Spot on! You just rederived ReLU in deep CNNs. For x > 0, the derivative is identically 1—zero saturation, dead-cheap computation, and 6× faster convergence on CIFAR/ImageNet.',
        },
        {
          id: 'c',
          label: 'Remove nonlinearities altogether so gradients stay constant',
          isOptimal: false,
          socraticReply:
            'If you remove nonlinearities, stacking 8 linear matrix multiplications collapses algebraically into a SINGLE linear layer—losing all hierarchical visual power.',
        },
      ],
      paperInsight:
        'Krizhevsky et al. demonstrated that deep CNNs with ReLUs train several times faster than equivalents with tanh units—making large-scale ImageNet experiments feasible within 5–6 days.',
      codeOrFormula: 'ReLU(x) = max(0, x)  ⇒  d/dx ReLU(x) = 1 if x > 0 else 0',
    },
    {
      stepNumber: 2,
      problemTitle: 'Fitting 60 Million Parameters onto 3 GB GPUs',
      constraint:
        'Your network is fast now, but it needs ~60M parameters to capture 1,000 visual categories. Your NVIDIA GTX 580 only has 3 GB of memory—your model crashes with Out-Of-Memory.',
      question: 'You have two GTX 580 cards in your workstation. How do you partition the network without drowning in slow GPU-to-GPU communication?',
      hint: 'Can each GPU own half the channels and only sync at strategic layers?',
      choices: [
        {
          id: 'a',
          label: 'Split channels 50/50 across both GPUs and only exchange feature maps at select layers (Conv3 & FC)',
          isOptimal: true,
          socraticReply:
            'Brilliant! That’s AlexNet’s exact dual-GPU architecture. Limiting cross-GPU sync kept bandwidth fast AND accidentally created grouped convolutions where one GPU specialized in edges and the other in color!',
        },
        {
          id: 'b',
          label: 'Shrink the model by 75% so it fits on a single GPU',
          isOptimal: false,
          socraticReply:
            'Shrinkage sacrifices capacity on 1.2M high-resolution images. The authors proved removing capacity hurt top-1 accuracy immediately—scale was essential.',
        },
        {
          id: 'c',
          label: 'Swap every layer back and forth to CPU RAM each forward pass',
          isOptimal: false,
          socraticReply:
            'PCIe bus transfers on every layer would wipe out the GPU speedup by 10–50×, turning a 5-day run into months.',
        },
      ],
      paperInsight:
        'Splitting the network across two GTX 580 GPUs with sparse inter-GPU communication reduced error by 1.7% (top-1) compared to a single-GPU half-size net while training slightly faster.',
      codeOrFormula: 'GPU₀ (half kernels) ⇄ sync @ Conv3, FC6–FC8 ⇄ GPU₁ (half kernels)',
    },
    {
      stepNumber: 3,
      problemTitle: 'Stopping 60 Million Knobs From Memorizing Training Photos',
      constraint:
        'Your 2-GPU model trains fast and hits near-zero training error—but validation accuracy stalls terribly! Your two 4,096-unit fully connected layers are memorizing exact training images via fragile neuron conspiracies.',
      question: 'How do you force neurons to learn robust, independent features without training 50 separate expensive neural networks?',
      hint: 'What if every forward pass forced a different random subset of neurons to do the job alone?',
      choices: [
        {
          id: 'a',
          label: 'Randomly zero out 50% of hidden neurons on every training step (Dropout) + augment images',
          isOptimal: true,
          socraticReply:
            'You rederived Dropout + Data Augmentation! Randomly silencing half the FC neurons prevents fragile co-adaptations and behaves like averaging exponentially many sub-networks—for free at test time (just multiply by 0.5).',
        },
        {
          id: 'b',
          label: 'Stop training after 2 epochs before it learns much',
          isOptimal: false,
          socraticReply:
            'Early stopping alone leaves the network severely undertrained on fine-grained 1,000-class boundaries (like distinguishing 120 dog breeds).',
        },
        {
          id: 'c',
          label: 'Train only the last layer and freeze the convolutions randomly',
          isOptimal: false,
          socraticReply:
            'Random frozen convolutions miss the whole magic of deep learning—end-to-end learned hierarchical features are what crushed SIFT.',
        },
      ],
      paperInsight:
        'AlexNet paired Dropout (p=0.5 in FC6 & FC7) with 2,048× crop/flip augmentation and PCA RGB color jittering—eliminating catastrophic overfitting.',
      codeOrFormula: 'h_drop = m ⊙ h,  m_i ~ Bernoulli(0.5)   |   Test: h_test = 0.5 · h',
    },
    {
      stepNumber: 4,
      problemTitle: 'Extracting Maximum Accuracy at Inference',
      constraint:
        'Your model is trained and beats every competitor—yet a single center crop of a test image might chop off a dog’s head or a boat’s sail near the edge.',
      question: 'Without retraining the network at all, how can you make test-time predictions dramatically more reliable?',
      hint: 'You already trained the network on random crops and horizontal flips…',
      choices: [
        {
          id: 'a',
          label: 'Average the softmax predictions across 10 crops (4 corners + center, plus horizontal mirrors)',
          isOptimal: true,
          socraticReply:
            'Exactly! Test-Time Augmentation (10-crop averaging) plus ensembling 7 CNNs drove AlexNet down to its historic 15.3% top-5 error on ILSVRC-2012.',
        },
        {
          id: 'b',
          label: 'Resize the test image to 32×32 so everything fits in one filter',
          isOptimal: false,
          socraticReply:
            'Downsampling to 32×32 destroys fine textures and mismatches the 224×224 scale the filters were trained on.',
        },
        {
          id: 'c',
          label: 'Keep Dropout turned ON during testing and pick one random pass',
          isOptimal: false,
          socraticReply:
            'A single noisy Dropout pass randomly deletes half your learned features, hurting accuracy rather than averaging them cleanly.',
        },
      ],
      paperInsight:
        'Single CNN: 18.2% top-5 error → 5-CNN ensemble: 16.4% → 7-CNN ensemble (with ImageNet-2011 pretraining): 15.3% top-5 error, beating 26.2% runner-up.',
      codeOrFormula: 'P_final(y|x) = (1/10) Σ_{k=1..10} Softmax(f_θ(crop_k(x)))',
    },
  ],
};
