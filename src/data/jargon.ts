import { BASIC_ITEMS } from './jargonBasics';
import { BASIC_ITEMS_2 } from './jargonBasics2';
import { BASIC_ITEMS_3 } from './jargonBasics3';
import { BASIC_ITEMS_4 } from './jargonBasics4';

export type JargonCategory = 'all' | 'basics' | 'foundations' | 'training' | 'vision' | 'llms';

export type JargonDepth = 'kid' | 'plain' | 'intuitive' | 'technical';

export interface JargonItem {
  id: string;
  term: string;
  aka: string;
  category: Exclude<JargonCategory, 'all'>;
  accentHex: string;
  oneLiner: string;
  analogy: string;
  whyItMatters: string;
  usedInPapers: string[];
  equationLatex?: string;
  explanations: Record<JargonDepth, string>;
}

export const JARGON_CATEGORIES: Array<{ id: JargonCategory; label: string }> = [
  { id: 'all', label: 'All Lessons' },
  { id: 'basics', label: 'Math Basics' },
  { id: 'foundations', label: 'Foundations' },
  { id: 'training', label: 'Training & Math' },
  { id: 'vision', label: 'Vision & Curves' },
  { id: 'llms', label: 'LLMs & Alignment' },
];

export const JARGON_DEPTHS: Array<{ id: JargonDepth; label: string; sub: string }> = [
  { id: 'kid', label: '5-Year-Old', sub: 'Playful Story' },
  { id: 'plain', label: 'Plain English', sub: 'Zero Jargon' },
  { id: 'intuitive', label: 'High School', sub: 'Visual Logic' },
  { id: 'technical', label: 'Undergrad+', sub: 'Real Math' },
];

const CORE_ITEMS: JargonItem[] = [
  {
    id: 'ml',
    term: 'Machine Learning (ML)',
    aka: 'Learning from Examples instead of Hard-Coded Rules',
    category: 'foundations',
    accentHex: '#0071E3',
    oneLiner: 'Instead of humans writing strict if/else rules, the computer discovers its own rules by studying thousands of examples.',
    analogy: 'You didn’t learn to recognize a dog by memorizing a 50-page geometry manual—you just saw lots of dogs and your brain figured out the pattern automatically.',
    whyItMatters: 'Traditional code breaks the moment the real world gets messy (shadows, slang, accents). ML thrives on messy real-world patterns.',
    usedInPapers: ['AlexNet', 'ResNet', 'Attention', 'GPT-3', 'InstructGPT'],
    explanations: {
      kid: 'Normal computer games follow strict rules written by grown-ups ("if button pressed, jump"). Machine Learning is like teaching a puppy by showing lots of pictures and giving treats when it guesses right—until it learns the game all by itself!',
      plain: 'In regular programming, you feed in Data + Rules to get Answers. Machine Learning flips that around: you feed in Data + Answers, and the computer automatically figures out the hidden Rules for you!',
      intuitive: 'Every ML model starts as a flexible mathematical template full of random numbers. Showing it thousands of labeled examples gradually tunes those numbers until the function maps new unseen inputs to accurate outputs.',
      technical: 'Supervised and self-supervised ML approximate an unknown target distribution P(y | x) by searching a parameterized hypothesis class f_θ to minimize empirical risk L(θ) over data while generalizing to unseen samples.',
    },
  },
  {
    id: 'neural-net',
    term: 'Neural Network, Weights & Parameters',
    aka: 'Millions of Tiny Adjustable Volume Knobs',
    category: 'foundations',
    accentHex: '#5856D6',
    oneLiner: 'A web of simple math nodes connected by adjustable numbers ("weights" or "parameters") that strengthen or weaken signals.',
    analogy: 'Picture a giant studio mixing board with millions of volume knobs. Turning the knobs just right transforms raw pixels or words into smart predictions.',
    whyItMatters: 'When people say "GPT-3 has 175 billion parameters," they literally mean 175 billion decimal numbers tuned during training!',
    usedInPapers: ['AlexNet (60M)', 'ResNet', 'Transformer', 'GPT-3 (175B)'],
    equationLatex: 'y = \\sigma(w_1 x_1 + w_2 x_2 + \\dots + w_n x_n + b)',
    explanations: {
      kid: 'Imagine a giant team of tiny fireflies passing light messages across rows. Each connection has a dimmer switch (a weight): bright switches shout "YES, important!" and dim switches whisper "ignore this!"',
      plain: 'A "neuron" simply multiplies each incoming number by a weight, adds them up, and passes the total forward. Stack thousands of these simple calculators in layers and they can recognize faces, translate languages, and write code.',
      intuitive: 'Each weight measures how much one feature influences the next layer. Early layers detect simple building blocks (edges or letter pairs); deeper layers combine those blocks into complex ideas (faces or grammar).',
      technical: 'A feedforward neural network composes parameterized affine transformations W^(l)h^(l-1) + b^(l) with element-wise nonlinearities σ, forming a universal function approximator optimized via first-order stochastic methods.',
    },
  },
  {
    id: 'gradient-descent',
    term: 'Gradient Descent & Loss',
    aka: 'Rolling a Ball Downhill in Thick Fog',
    category: 'training',
    accentHex: '#FF6B00',
    oneLiner: 'The universal algorithm that measures how wrong the AI is ("Loss") and takes small downhill steps until errors shrink to zero.',
    analogy: 'Imagine standing blindfolded on a foggy mountain trying to reach the lowest valley. You feel which way the ground slopes under your feet (the gradient) and take a step downhill—repeat a million times!',
    whyItMatters: 'Literally EVERY paper in modern AI—from 2012 AlexNet to frontier LLMs—learns by running variations of Gradient Descent (SGD / Adam).',
    usedInPapers: ['AlexNet (SGD)', 'ResNet (SGD)', 'Attention (Adam)', 'GPT-3 (Adam)'],
    equationLatex: '\\theta_{\\text{new}} = \\theta_{\\text{old}} - \\eta \\,\\nabla_\\theta \\mathcal{L}(\\theta)',
    explanations: {
      kid: 'Imagine rolling a marble down a big bumpy bowl until it settles at the very bottom! The height of the marble is how many mistakes the robot makes—rolling downhill means getting smarter every single step!',
      plain: 'First, compute a "Loss" score measuring how wrong the AI’s guess was. Next, check which direction each knob should turn to shrink that error (the "gradient"). Finally, nudge every knob slightly downhill by a step size called the Learning Rate!',
      intuitive: 'Step size (Learning Rate η) is crucial: too tiny and training takes forever; too huge and your ball jumps right over the valley and explodes! Good optimizers smoothly shrink the learning rate as you near the bottom.',
      technical: 'Stochastic Gradient Descent estimates ∇_θ L(θ) over random minibatches B and updates θ ← θ − η·g_t (often with momentum or adaptive second-moment scaling in Adam) to descend high-dimensional non-convex loss landscapes.',
    },
  },
  {
    id: 'backprop',
    term: 'Backpropagation',
    aka: 'Passing the Blame Backward to Fix Every Knob',
    category: 'training',
    accentHex: '#FF2D55',
    oneLiner: 'Once the network makes a wrong guess at the end, Backpropagation sends error signals backward from the last layer to the first so every weight knows how to fix itself.',
    analogy: 'If a relay team drops the baton at the finish line, the coach walks backward down the track telling Runner 4, then Runner 3, then Runner 2, then Runner 1 their exact share of the fix.',
    whyItMatters: 'Without Backprop, you couldn’t tell which of 175 billion knobs caused a mistake. ResNet’s "+ x" highway was invented specifically to stop Backprop signals from fading in deep stacks!',
    usedInPapers: ['AlexNet', 'ResNet (Gradient Highway)', 'Attention', 'GPT-3'],
    equationLatex: '\\frac{\\partial \\mathcal{L}}{\\partial w_1} = \\frac{\\partial \\mathcal{L}}{\\partial y} \\cdot \\frac{\\partial y}{\\partial h_2} \\cdot \\frac{\\partial h_2}{\\partial h_1} \\cdot \\frac{\\partial h_1}{\\partial w_1}',
    explanations: {
      kid: 'Step 1 (Forward): the robot guesses "Cat!" when the picture is a Dog. Step 2 (Backward): an "Oops!" wave travels backward through every floor so every single helper adjusts its knobs for next time!',
      plain: 'Forward Pass makes a guess; Backpropagation assigns credit or blame to every single weight inside the network in one fast backward sweep—telling each knob whether to turn up or turn down.',
      intuitive: 'Backprop is simply the Chain Rule from calculus applied efficiently from right to left. Notice the catch: multiplying 100 small numbers together makes the blame wave shrink to 0.0000 ("vanishing gradient")—unless you add ReLU and ResNet skip wires!',
      technical: 'Reverse-mode automatic differentiation computes exact gradients ∂L/∂θ for all N parameters in a single backward pass costing roughly 2× the FLOPs of the forward pass, caching intermediate activations along the DAG.',
    },
  },
  {
    id: 's-curve-relu',
    term: 'S-Shaped Curves (Sigmoid / Tanh) vs. ReLU',
    aka: 'Why Squishy S-Curves Froze Learning & Why ReLU Fixed It',
    category: 'vision',
    accentHex: '#FF9F0A',
    oneLiner: 'Neurons need a curved "activation function" so stacking layers actually learns complex shapes—but old S-shaped curves went flat and killed learning, while ReLU stayed sharp and fast.',
    analogy: 'An S-shaped hill goes totally flat at the top and bottom—like pushing a sled on flat ice where you can’t tell which way is downhill. ReLU is a clean straight ramp on the right so your sled always speeds smoothly!',
    whyItMatters: 'Swapping S-shaped tanh for ReLU (f(x) = max(0, x)) made AlexNet train 6× faster—unlocking deep learning on real-world datasets!',
    usedInPapers: ['AlexNet (§3.1)', 'ResNet', 'Attention (FFN)'],
    equationLatex: '\\sigma(x)=\\frac{1}{1+e^{-x}} \\quad\\text{vs.}\\quad \\text{ReLU}(x)=\\max(0, x)',
    explanations: {
      kid: 'Old robot cells used squishy S-shaped slides that got completely flat at the ends—so big numbers got stuck and stopped moving! ReLU uses a sharp "zero-then-uphill" ramp so learning never gets sleepy!',
      plain: 'Without a bend (nonlinearity) between layers, stacking 100 layers mathematically collapses into just 1 boring straight line! Early AI used smooth S-curves (sigmoid/tanh) to add that bend—until AlexNet proved a dead-simple hinge (ReLU) learns 6× faster.',
      intuitive: 'Look at the slope (derivative) at the left and right tails of an S-curve: it drops close to 0.000! During Backprop, multiplying by 0.000 erases the error signal ("saturation"). ReLU’s slope is identically 1 for every positive number—zero saturation!',
      technical: 'Sigmoidal nonlinearities have bounded derivatives (max σ′(x) = 0.25) causing exponential Jacobian decay with depth. Piecewise-linear rectifiers (ReLU, and later smooth variants GELU/SwiGLU in Transformers) maintain O(1) positive-orthant gradients.',
    },
  },
  {
    id: 'cnn',
    term: 'CNN (Convolutional Neural Network)',
    aka: 'Sliding Smart Magnifying Glasses Across Pixels',
    category: 'vision',
    accentHex: '#34C759',
    oneLiner: 'A vision network that slides small shared pattern detectors (filters/kernels) across an image—spotting edges first, then textures, then whole objects anywhere in the frame.',
    analogy: 'Instead of memorizing a separate "cat-ear detector" for every single corner of a photo, slide ONE small magnifying glass across the entire image to spot cat ears wherever they hide!',
    whyItMatters: 'CNNs powered AlexNet (2012) and ResNet (2015)—slashing image errors from 26.2% all the way past human accuracy at 3.57%!',
    usedInPapers: ['AlexNet (5 Conv)', 'ResNet (152 Layers)'],
    equationLatex: '(I * K)_{x,y} = \\sum_{u}\\sum_{v} I_{x+u,\\, y+v}\\, K_{u,v}',
    explanations: {
      kid: 'A CNN slides tiny magic stencil cards across a picture! Stencil 1 lights up on slanted lines, Stencil 2 lights up on fluffy fur, and Stencil 5 lights up whenever it spots a whole puppy—no matter where the puppy sits!',
      plain: 'Images are giant grids of colored pixel numbers. A Convolutional layer slides a tiny 3×3 grid of weights across every patch of the image, multiplying and summing to build a "heat map" showing where that pattern appeared.',
      intuitive: 'Two superpowers make CNNs crush plain networks on photos: (1) Local Focus (nearby pixels matter together) and (2) Weight Sharing (one filter slides everywhere, slashing parameter count by 1,000× while recognizing objects regardless of position!).',
      technical: '2D discrete cross-correlation imposes translation equivariance and spatial locality via Toeplitz weight sharing; stacking strided convolutions and pooling progressively expands receptive field while trading spatial resolution for semantic channel depth.',
    },
  },
  {
    id: 'overfitting-dropout',
    term: 'Overfitting & Dropout',
    aka: 'Memorizing Flashcards vs. Truly Understanding',
    category: 'training',
    accentHex: '#AF52DE',
    oneLiner: 'Overfitting happens when a model memorizes training quirks and flops on new data; Dropout stops it by randomly turning off half the neurons during every training step.',
    analogy: 'If you memorize "Question 3’s answer is B" for a practice quiz, you ace the practice quiz but bomb the real exam when the questions shuffle. Dropout forces every neuron to actually understand the topic!',
    whyItMatters: 'AlexNet had 60 million weights—it would have trivially memorized ImageNet without Dropout (p = 0.5) and image augmentation.',
    usedInPapers: ['AlexNet (§4.2)', 'Attention (Residual Dropout)'],
    explanations: {
      kid: 'If a robot just memorizes exact photo backgrounds ("grass = cow!"), it gets tricked the moment a cow stands on a beach! Turning off half the robot’s helper cells at random during practice makes every cell learn real clues!',
      plain: 'A giant model can draw a crazy zig-zag line through every single training dot (0% practice error!) while predicting wildly wrong answers on new points. Regularization like Dropout keeps the learned pattern smooth and general.',
      intuitive: 'When 50% of neurons randomly shut off on every training step, neurons can’t rely on fragile buddy-system cliques. Effectively, you train a giant ensemble of overlapping mini-networks—and average them all automatically at test time!',
      technical: 'Overfitting reflects high variance / excess generalization gap (L_test ≫ L_train). Bernoulli(p) Dropout masks inject multiplicative noise suppressing co-adaptation while approximating geometric model averaging in O(1) inference passes.',
    },
  },
  {
    id: 'tokens-embeddings',
    term: 'Tokens & Embeddings',
    aka: 'Turning Words Into GPS Coordinates of Meaning',
    category: 'llms',
    accentHex: '#10A37F',
    oneLiner: 'AI can’t read English letters directly—so it slices text into chunks ("Tokens") and maps each chunk to a list of numbers ("Embedding") where similar meanings live close together.',
    analogy: 'Think of a giant 3D library map: "puppy" and "dog" sit right next to each other on the map, "king − man + woman" lands right next to "queen," and "banana" sits over in the fruit aisle!',
    whyItMatters: 'Every Transformer (Attention, GPT-3, InstructGPT) converts your prompt into Token IDs → Embedding vectors before Layer 1 even begins.',
    usedInPapers: ['Attention', 'GPT-3 (50k BPE Tokens)', 'InstructGPT'],
    explanations: {
      kid: 'Computers only speak numbers, not ABCs! First we chop sentences into Lego word-bricks ("Tokens"), then give every brick a secret map address ("Embedding") so words with matching meanings become next-door neighbors!',
      plain: 'A Token is roughly 3/4 of an English word (common words are 1 token; rare words split into pieces like "un-" + "believ" + "-able"). An Embedding turns each token into a rich list of hundreds of numbers capturing its meaning.',
      intuitive: 'Because every word becomes a geometric vector (an arrow in space), math becomes meaning! Taking dot products measures similarity, and adding vectors combines concepts—letting matrix math reason over language.',
      technical: 'Subword tokenization (Byte-Pair Encoding / BPE) maps raw UTF-8 strings into discrete vocabulary indices V; a learned lookup matrix E ∈ ℝ^{|V|×d_model} projects tokens into a continuous semantic manifold where inner products encode distributional similarity.',
    },
  },
  {
    id: 'softmax-temp',
    term: 'Softmax & Temperature',
    aka: 'Turning Raw Scores Into Percentages That Sum to 100%',
    category: 'training',
    accentHex: '#0A84FF',
    oneLiner: 'Softmax converts arbitrary raw model scores ("logits") into clean probabilities adding up to 100%—and Temperature controls whether the AI plays it safe or gets creative.',
    analogy: 'Imagine judges holding up raw scores [4.2, 2.1, 0.5]. Softmax turns them into winning odds [87%, 11%, 2%]. Lower temperature puts all bets on #1; higher temperature spreads chances around!',
    whyItMatters: 'Softmax powers the final prediction of AlexNet & ResNet, the attention weights of Transformers, AND next-word sampling in GPT-3 & ChatGPT!',
    usedInPapers: ['AlexNet (1000-way)', 'Attention (QKᵀ)', 'GPT-3 (Next Token)'],
    equationLatex: 'P_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}',
    explanations: {
      kid: 'After guessing how much a picture looks like a Dog, Cat, or Frog, Softmax turns those messy points into a fair 100% pie chart—like 85% Dog, 12% Cat, 3% Frog!',
      plain: 'Neural networks output raw scores from −∞ to +∞. Exponentiating each score (e^z) makes everything positive and amplifies winners, and dividing by the total guarantees every option is a neat percentage summing to 100%.',
      intuitive: 'Dividing scores by Temperature T before Softmax reshapes randomness: T → 0 makes the highest score snap to 99.9% (focused, factual); T > 1 flattens the pie chart so surprising, creative words get picked more often!',
      technical: 'Softmax maps ℝ^K → Δ^{K-1} (the probability simplex) as the Gibbs-Boltzmann distribution with inverse temperature 1/T; it is the canonical link function for multinomial cross-entropy loss and scaled dot-product attention.',
    },
  },
  {
    id: 'self-attention',
    term: 'Self-Attention (Query, Key, Value)',
    aka: 'A Live Search Engine Running Inside Every Sentence',
    category: 'llms',
    accentHex: '#AF52DE',
    oneLiner: 'Lets every word in a sentence look directly at every other word at once to figure out context—like knowing whether "it" refers to "animal" or "street."',
    analogy: 'Every word wears a Search Bar (Query: "Who am I looking for?"), holds up a Title Tag (Key: "Here’s what I am!"), and shares its Content (Value) proportionally to how strongly the Search Bar matches the Title Tag!',
    whyItMatters: 'Literally the title and engine of "Attention Is All You Need" (2017)—replacing slow word-by-word RNNs and unlocking GPT-3, ChatGPT, Gemini, and Claude.',
    usedInPapers: ['Attention Is All You Need', 'GPT-3', 'InstructGPT'],
    equationLatex: '\\text{Attention}(Q,K,V)=\\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V',
    explanations: {
      kid: 'In "The puppy chased the ball because IT was bouncy," the word "IT" sends glowing beams across the whole sentence, sees "ball" and "bouncy" light up brightly, and instantly knows what "it" means!',
      plain: 'Instead of reading words one by one and forgetting the start, Self-Attention lets every word score its relevance to every other word simultaneously—dynamically blending context so "bank" means river-bank or money-bank depending on surrounding words.',
      intuitive: 'Every token vector x gets multiplied by three weight matrices to create Q, K, and V. Dot products Q·Kᵀ measure all-pairs compatibility, dividing by √d_k keeps Softmax calm, and multiplying by V pulls in the matching context.',
      technical: 'Computes content-addressable bilinear routing over all n tokens in O(1) sequential hops via parallel multi-head subspace projections, decomposing into QK (addressing) and OV (feature transport) circuits.',
    },
  },
  {
    id: 'pretrain-finetune',
    term: 'Pre-Training vs. Fine-Tuning',
    aka: 'Reading the Whole Library vs. Job Coaching',
    category: 'llms',
    accentHex: '#30D158',
    oneLiner: 'Pre-training feeds trillions of raw words to build broad general intelligence; Fine-tuning uses a tiny, curated set of examples to specialize that intelligence for helpful tasks.',
    analogy: 'Pre-training is 16 years of general school learning reading, math, and history. Fine-tuning is a 6-week specialty apprenticeship teaching you how to be a great doctor, coder, or tutor!',
    whyItMatters: 'GPT-3 spent 99.99% of its compute on Pre-training (300B tokens); InstructGPT needed only 13,000 Fine-tuning examples (<0.01% of tokens!) to dramatically reshape its behavior.',
    usedInPapers: ['GPT-3 (Pre-training)', 'InstructGPT (SFT Fine-Tuning)'],
    explanations: {
      kid: 'Step 1 (Pre-training): the robot reads millions of books so it knows almost everything in the world! Step 2 (Fine-tuning): a teacher gives it a short, careful lesson on how to be a polite, focused helper!',
      plain: 'Pre-training is hugely expensive and uses unlabeled internet text ("predict the next word") to learn language, facts, and reasoning. Fine-tuning is fast and cheap—updating the trained brain on curated examples for your exact goal.',
      intuitive: 'Pre-training builds the broad world model and latent skills; Fine-tuning (and prompting) steers and unlocks those skills. Without pre-training, fine-tuning on 13,000 examples wouldn’t even learn English grammar!',
      technical: 'Self-supervised autoregressive pre-training learns a rich foundation prior π_base over massive web corpora; supervised fine-tuning (SFT) performs low-LR cross-entropy adaptation on targeted instruction pairs D_SFT to shift behavioral manifolds.',
    },
  },
  {
    id: 'rlhf',
    term: 'RLHF & Reward Model',
    aka: 'Coaching AI With Human Rankings + a Safety Leash',
    category: 'llms',
    accentHex: '#FF2D55',
    oneLiner: 'Reinforcement Learning from Human Feedback trains a "Judge AI" from human answer rankings, then coaches the chatbot to earn high scores while staying tethered to natural English.',
    analogy: 'Imagine teaching a super-smart puppy: humans rank its best tricks, a Coach AI learns what earns gold medals, and the puppy practices earning treats while wearing a gentle elastic leash (KL penalty) so it never cheats!',
    whyItMatters: 'This exact 3-step loop (SFT → Reward Model → PPO + KL) in InstructGPT made a tiny 1.3B model beat 175B raw GPT-3—directly creating ChatGPT!',
    usedInPapers: ['InstructGPT (2022 · Blueprint for ChatGPT)'],
    equationLatex: '\\max_\\phi\\; \\mathbb{E}\\big[r_\\theta(x,y) - \\beta\\,D_{\\text{KL}}(\\pi_\\phi \\|\\, \\pi^{\\text{SFT}})\\big]',
    explanations: {
      kid: 'First humans rank which robot answers are nicest and most honest. Then a little Judge Robot learns human taste, and the main robot practices winning gold stars—with a stretchy safety band so it can’t talk silly gibberish to trick the judge!',
      plain: 'You can’t write a math formula for "helpful and honest." Instead, humans compare 4 AI answers and pick the winners. A Reward Model learns to predict human preference, and Reinforcement Learning (PPO) steers the AI toward answers humans love.',
      intuitive: 'Two clever guardrails make RLHF work: (1) Pairwise ranking beats 1–10 grading because humans agree much more on "A > B", and (2) Subtracting a KL penalty stops the AI from finding weird loopholes ("reward hacking") in the Reward Model.',
      technical: 'Fits a Bradley-Terry scalar reward surrogate r_θ(x, y) over human preference tuples (y_w ≻ y_l), then optimizes π_φ via KL-regularized PPO-ptx—whose closed-form Gibbs optimum π* ∝ π_SFT exp(r/β) directly motivated DPO.',
    },
  },
];

// Learning path: each lesson only leans on ideas from the ones before it.
const ORDER = [
  'ml', 'vectors-dot', 'matrix-transform', 'probability', 'bayes', 'derivative', 'chain-rule',
  'knn', 'kmeans', 'decision-tree', 'ensemble', 'svm', 'pca', 'linear-regression', 'loss-function', 'gradient-descent',
  'learning-rate', 'momentum-adam', 'normalization', 'train-test-split', 'bias-variance', 'regularization',
  'precision-recall', 'minibatch-epoch', 'neuron', 'neural-net', 'layers-warp', 's-curve-relu', 'backprop',
  'overfitting-dropout', 'cross-entropy', 'softmax-temp', 'cnn', 'residual', 'autoencoder', 'gan', 'diffusion', 'rnn',
  'bpe', 'tokens-embeddings', 'positional-encoding', 'self-attention', 'pretrain-finetune', 'scaling-laws',
  'decoding-sampling', 'rag', 'lora', 'rl-basics', 'rlhf',
];
const BY_ID = new Map([...CORE_ITEMS, ...BASIC_ITEMS, ...BASIC_ITEMS_2, ...BASIC_ITEMS_3, ...BASIC_ITEMS_4].map((i) => [i.id, i]));
export const ML_JARGON_ITEMS: JargonItem[] = ORDER.map((id) => BY_ID.get(id)!);
console.assert(ML_JARGON_ITEMS.every(Boolean) && BY_ID.size === ORDER.length, 'jargon ORDER out of sync with items');

