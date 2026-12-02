import type { PaperData } from '../../types/papers';

export const ATTENTION_PAPER: PaperData = {
  id: 'attention',
  order: 3,
  year: 2017,
  shortTitle: 'Attention Is All You Need',
  fullTitle: 'Attention Is All You Need',
  authors: 'Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Łukasz Kaiser, Illia Polosukhin',
  venue: 'NeurIPS 2017 (Google Brain & Google Research)',
  url: 'https://arxiv.org/abs/1706.03762',
  accentHex: '#AF52DE',
  accentGradient: 'from-[#AF52DE] to-[#5856D6]',
  eraTag: 'Chapter III · The Universal Engine',
  oneLiner: 'Threw out step-by-step reading forever—letting every word look at every other word at once via Queries, Keys, and Values.',
  whyNobodyUnderstandsIt:
    'Everyone hears "Self-Attention" and imagines a mysterious human spotlight, getting lost in Q, K, V matrices. In reality, Q/K/V is literally a soft dictionary lookup where every word asks a question (Query), every other word holds up a name tag (Key), and the matching words blend their meanings (Values) together—all computed in parallel in a single giant GPU matrix multiply!',
  bridgeToNext:
    'The Transformer’s pure matrix parallelism meant you could suddenly feed an entire internet of text into thousands of GPUs at once. OpenAI took ONLY the Decoder half of this architecture and scaled it 1,000× to create GPT-3.',
  stats: [
    { label: 'WMT14 EN-DE', value: '28.4 BLEU', detail: 'Beat all prior RNN/CNN ensembles by >2.0 BLEU' },
    { label: 'Training Time', value: '3.5 Days', detail: '8× NVIDIA P100 GPUs — a fraction of RNN compute cost' },
    { label: 'Path Length', value: 'O(1) Hops', detail: 'Any two words connect directly vs O(n) steps in RNNs' },
    { label: 'Architecture', value: '8 Heads · 512d', detail: 'Multi-Head Scaled Dot-Product Attention + ResNet skips' },
  ],
  levels: {
    age5: {
      headline: 'A Giant Classroom Where Every Word Can Talk to Every Other Word at the Same Time',
      summary:
        'Before Transformers, computers had to read a story through a tiny straw—one word at a time—and forgot the beginning by the end. The Transformer opened the whole page at once so every word could wave at its best friends instantly!',
      deepDive: [
        'Imagine reading: "The sleepy puppy chased the red ball because IT was bouncy." Wait—what does "IT" mean? The puppy or the ball? To know, the word "it" has to glance back at "ball" and "bouncy"!',
        'Old computer brains (called RNNs) passed a note down a long line of kids, one kid at a time. By the time the note reached "it", the note was crumpled and the robot forgot about "ball."',
        'The Transformer put every word in a circle so "it" can shout across the room straight to "ball" and "bouncy" in ONE hop—and 8 different listening teams ("heads") listen for grammar, feelings, and who-did-what all at the same moment!',
      ],
      analogyOrMechanismLabel: 'Picture-Book Analogy',
      analogyOrMechanism:
        'Imagine a library where each word wears a question hat (Query: "Who am I talking about?"), holds up a name tag (Key: "I’m a bouncy ball!"), and carries a backpack of meaning (Value). Matching hats and name tags share snacks from their backpacks!',
      keyTakeaway: 'Letting every word connect directly to every other word all at once makes computers understand context way faster and way deeper.',
      commonMisconception: 'Transformers don’t read left-to-right like humans during training—they look at the ENTIRE sentence simultaneously and use special number stamps (positional encodings) to remember word order.',
      concreteExample: 'Change ONE word—"The animal didn’t cross the street because it was too TIRED" vs "...too WIDE." Attention instantly snaps "it" to "animal" in the first and "street" in the second!',
    },
    age10: {
      headline: 'How Q, K, and V Turned Reading Into a Parallel Superpower',
      summary:
        'Older AI models (RNNs/LSTMs) had to process sentences strictly word-by-word, which made them slow on GPUs and forgetful on long paragraphs. The Transformer deleted recurrence entirely and replaced it with Self-Attention.',
      deepDive: [
        'Why RNNs were stuck: You couldn’t calculate Word #50 until you finished Word #49. Even with a super-fast GPU that wants to do 10,000 calculations at once, the GPU sat idle waiting in line.',
        'The Transformer’s breakthrough: Every word in a sentence creates three tiny lists of numbers—a Query ("what I’m looking for"), a Key ("what I offer"), and a Value ("my actual info"). Comparing every Query with every Key creates a spotlight map showing how much each word should pay attention to every other word.',
        'Because you don’t need ONE spotlight, the Transformer runs 8 parallel spotlights ("Multi-Head Attention") at the same time: Head 1 tracks pronouns, Head 2 tracks verbs and subjects, Head 3 tracks punctuation and phrasing.',
      ],
      analogyOrMechanismLabel: 'The Smart Search Engine Inside Every Word',
      analogyOrMechanism:
        'Think of YouTube search inside a single sentence: your search bar text is the Query (Q), every video title is a Key (K), and the video itself is the Value (V). Self-attention lets EVERY word search the whole sentence simultaneously and mix the best matching answers!',
      keyTakeaway: 'Replacing sequential word-by-word loops with all-to-all attention unlocked both long-range memory AND massive GPU parallelism.',
      commonMisconception: '"Attention" existed before 2017—as an add-on to RNNs. The radical shock of this paper was literally its title: throw the RNN in the trash; Attention IS ALL you need.',
      concreteExample: 'The original Transformer trained a world-record English-to-German translator in just 3.5 days on 8 GPUs—beating models that took weeks!',
    },
    age15: {
      headline: 'Scaled Dot-Product Attention: Soft Lookup Tables Powered by Matrix Math',
      summary:
        'A Transformer turns a sequence of words into vectors, lets every vector compare itself to every other vector via dot products (QKᵀ / √d_k), converts similarities into percentages with Softmax, and takes a weighted average of Values.',
      deepDive: [
        'Step 1 (Compare): Multiply each word’s Query vector with every word’s Key vector using a dot product. Similar vectors produce a high positive score; unrelated ones stay low.',
        'Step 2 (Why divide by √d_k?): If vectors have 64 numbers, their dot products can get huge (like +40 vs +2). Feeding huge numbers into Softmax makes it slam 99.999% onto one word and 0% everywhere else, killing gradients. Dividing by √d_k keeps scores calm and trainable.',
        'Step 3 (Order matters!): Since all words are processed in parallel with no left-to-right loop, the sentence "Dog bites man" and "Man bites dog" would look identical! The authors added sine/cosine wave fingerprints (Positional Encodings) to every word so the model knows exact distances.',
      ],
      analogyOrMechanismLabel: 'The 4-Step Attention Recipe',
      analogyOrMechanism:
        '1) Project each token x → (Q, K, V)  |  2) Score all pairs: S = QKᵀ / √d_k  |  3) Normalize rows to probabilities: A = softmax(S)  |  4) Mix meanings: Output = A · V.',
      keyEquationLatex: '\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V',
      keyEquationCaption: 'Scaled Dot-Product Attention — the single formula running billions of times per second inside every modern LLM.',
      keyTakeaway: 'Every word dynamically updates its meaning based on context ("bank" next to "river" vs. "bank" next to "loan") in O(1) sequential steps.',
      commonMisconception: 'Attention alone has no non-linear reasoning memory—each Transformer layer ALSO has a position-wise Feed-Forward MLP network AND ResNet’s "+ x" residual connection + LayerNorm.',
      concreteExample: 'In a 100-word sentence, Self-Attention builds a 100×100 grid of attention weights—letting word #100 connect directly to word #3 in a single matrix multiply.',
    },
    undergrad: {
      headline: 'Encoder-Decoder Transformer: Multi-Head Attention, Causal Masking & FFN Blocks',
      summary:
        'The Transformer stacks N=6 Encoder and N=6 Decoder layers built solely from Multi-Head Attention, position-wise 2-layer MLPs (d_model=512 → d_ff=2048 → 512), LayerNorm, residual shortcuts, and sinusoidal positional encodings.',
      deepDive: [
        'Multi-Head Attention splits d_model=512 into h=8 heads of dimension d_k = d_v = 64 via learned linear projections W_i^Q, W_i^K, W_i^V, runs scaled dot-product attention in parallel on each subspace, concatenates the 8 outputs, and projects via W^O. Total FLOPs equal a single 512-d head, but expressivity jumps dramatically.',
        'Three attention flavors in the original paper: (1) Encoder Self-Attention (bidirectional—every source token sees every source token), (2) Decoder Masked Self-Attention (adds −∞ to upper triangle before softmax so token t cannot peek at t+1), and (3) Cross-Attention (Decoder Queries attend over Encoder Keys/Values).',
        'Complexity comparison: Self-Attention has O(n²·d) compute per layer vs. O(n·d²) for RNNs—faster whenever sequence length n < d, with O(1) sequential operations (fully parallelizable on GPUs) and O(1) maximum path length between distant tokens.',
      ],
      analogyOrMechanismLabel: 'Transformer Block Blueprint',
      analogyOrMechanism:
        'Sublayer 1: x ← LayerNorm(x + MultiHeadAttention(x))\nSublayer 2: x ← LayerNorm(x + FFN(x)), where FFN(x) = max(0, xW₁ + b₁)W₂ + b₂.',
      keyEquationLatex: '\\text{MultiHead}(Q,K,V) = \\text{Concat}(\\text{head}_1, \\dots, \\text{head}_h)W^O, \\quad \\text{head}_i = \\text{Attention}(QW_i^Q, KW_i^K, VW_i^V)',
      keyEquationCaption: 'Parallel subspace attention: 8 heads simultaneously track syntax, coreference, locality, and semantics across 64-D subspaces.',
      keyTakeaway: 'Sinusoidal positional encodings PE(pos, 2i) = sin(pos/10000^(2i/d)) allow relative offsets PE(pos+k) to be expressed as linear rotations of PE(pos)—a geometric precursor to modern RoPE.',
      commonMisconception: 'The 2017 paper used Post-LN (`LayerNorm(x + Sublayer(x))`), which required a fragile learning-rate warmup schedule (4,000 steps). Virtually all modern LLMs switched to Pre-LN (`x + Sublayer(LayerNorm(x))`) for training stability.',
      concreteExample: 'For WMT14 English-French, Transformer Big (213M params) achieved 41.8 BLEU in 3.5 days on 8 P100s—using < 1/4 the FLOPs of the best competing ConvS2S/GNMT models.',
    },
    masters: {
      headline: 'Inductive Bias Trading, Variance Stabilization, and Hardware-Sympathetic Compute',
      summary:
        'The Transformer sacrifices hard-coded sequential/spatial locality biases in exchange for dynamic, content-addressable routing whose operations map almost 100% onto dense GEMM (matrix-multiply) tensor cores.',
      deepDive: [
        'Why √d_k scaling is derived from variance math: If entries of q, k are independent zero-mean unit-variance random variables, q·k = Σ q_i k_i has mean 0 and variance d_k. Dividing by √d_k restores unit variance so softmax logits stay in the high-gradient linear regime.',
        'Computational trade-off & KV-caching: While training is O(1) sequential depth over n tokens, autoregressive inference is O(n) sequential steps with O(n·d) memory per layer for the KV cache—making attention memory-bandwidth bound at long context and motivating FlashAttention, MQA/GQA, and RoPE.',
        'Role of the FFN vs. Attention: Attention mixes information ACROSS token positions (token-mixing) via data-dependent bilinear weights; the 4×-expanded FFN mixes information ACROSS channels (channel-mixing) and acts as a key-value associative memory storing factual knowledge (Geva et al., 2021).',
      ],
      analogyOrMechanismLabel: 'Systems & Optimization Analysis',
      analogyOrMechanism:
        'Adam (β₁=0.9, β₂=0.98, ε=10⁻⁹) + inverse-sqrt warmup schedule + label smoothing (ε_ls = 0.1) + residual dropout (0.1). Label smoothing slightly hurt perplexity yet improved BLEU accuracy!',
      keyEquationLatex: 'PE_{(pos, 2i)} = \\sin\\!\\left(\\frac{pos}{10000^{2i/d_{\\text{model}}}}\\right), \\quad PE_{(pos, 2i+1)} = \\cos\\!\\left(\\frac{pos}{10000^{2i/d_{\\text{model}}}}\\right)',
      keyEquationCaption: 'Sinusoidal positional encoding: multi-frequency Fourier basis enabling linear relative-shift transformations.',
      keyTakeaway: 'The Transformer wasn’t just a better NLP model—it was the first architecture whose computational graph matched modern GPU/TPU systolic arrays at nearly peak FLOP utilization.',
      commonMisconception: 'Quadratic O(n²) attention cost isn’t always the bottleneck at moderate n (e.g., n ≤ 2048); projection GEMMs (Q/K/V/O) and the 4× FFN actually dominate FLOPs until sequence length grows very large.',
      concreteExample: 'Encoder-only descendants became BERT (2018); Decoder-only descendants became GPT (2018–2026); Encoder-Decoder became T5; patching images into tokens became ViT (2020) and DiT (Sora).',
    },
    phd: {
      headline: 'Input-Dependent Graph Message Passing, Equivariance, and Universal Sequence Computation',
      summary:
        'Theoretically, a Transformer layer is an attention-weighted complete-graph neural network (GNN) with permutation equivariance broken only by positional encodings—combining dynamic bilinear routing with universal approximation over sequence-to-sequence maps.',
      deepDive: [
        'Permutation equivariance & graph duality: Without positional encodings or causal masks, Self-Attention is strictly permutation-equivariant over a complete directed graph K_n where edge weights α_{ij} = softmax_j(q_iᵀ k_j / √d_k) are dynamically synthesized from node features—unlike CNNs (fixed local Toeplitz kernels) or RNNs (fixed chain Markov state).',
        'Circuit-level mechanics (Induction Heads & QK/OV factorization): Factorizing each attention head into two low-rank bilinear operators—the QK circuit W_Q W_Kᵀ (which determines WHERE to attend) and the OV circuit W_V W_O (which determines WHAT feature subspace to copy/transform into the residual stream)—reveals how multi-layer composition constructs algorithmic circuits like induction heads ([A][B]…[A] → [B]).',
        'Theoretical expressivity & limits: While Transformers are Turing-complete under arbitrary precision and chain-of-thought scratchpads (Pérez et al.; Merrill & Sabharwal), constant-depth fixed-precision Transformers lie inside log-precision TC⁰, explaining why multi-step parity or deep state-tracking requires intermediate tokens (CoT) rather than single-pass depth.',
      ],
      analogyOrMechanismLabel: 'Formal Structural Factorization',
      analogyOrMechanism:
        'Attention Head = Residual Read/Write Operator:  Δx_i = Σ_j softmax_j(x_iᵀ W_{QK} x_j / √d_k) · (x_j W_{OV}),  where W_{QK} = W_Q W_Kᵀ and W_{OV} = W_V W_O.',
      keyEquationLatex: '\\mathcal{T}(X) = X + \\sum_{h=1}^{H} \\text{softmax}\\!\\left(\\frac{X W_{QK}^{(h)} X^\\top}{\\sqrt{d_k}} + M\\right) X W_{OV}^{(h)}',
      keyEquationCaption: 'QK/OV circuit decomposition of Multi-Head Attention acting additively on the ResNet residual stream X ∈ ℝ^{n×d}.',
      keyTakeaway: 'By replacing fixed transition matrices with data-dependent bilinear routing over a shared residual stream, the Transformer became a differentiable, GPU-native general-purpose computer.',
      commonMisconception: 'Attention weights α_{ij} are NOT a faithful causal explanation of model decisions ("Attention is not Explanation", Jain & Wallace 2019)—value vector norms, OV transformations, and downstream residual cancellations all modulate true causal attribution.',
      concreteExample: 'Because Self-Attention treats any tokenized modality identically (text, image patches, audio spectrograms, DNA bases, 3D protein coordinates in AlphaFold 2/3), it unified previously siloed subfields of AI into a single backbone.',
    },
    executive: {
      headline: 'The "TCP/IP Protocol" of Artificial Intelligence That Unified Every Modality',
      summary:
        'The Transformer became the universal software architecture behind virtually all generative AI—from ChatGPT, Claude, and Gemini to Midjourney, Sora, and AlphaFold—turning parallel GPU clusters into general-purpose intelligence factories.',
      deepDive: [
        'Why it created a $100B+ infrastructure boom: Prior RNN architectures couldn’t efficiently utilize massive parallel GPU clusters because sequences had to be processed one word at a time. The Transformer broke that bottleneck, suddenly making multi-thousand-GPU training runs economically viable.',
        'One architecture to rule every product line: Before 2017, companies needed separate engineering orgs and architectures for vision (CNNs), text (LSTMs), audio (HMMs/RNNs), and biology. The Transformer unified them all onto one standardized hardware/software stack.',
        'The irony of open research: Published openly by 8 Google researchers in 2017, the Transformer was immediately adopted by OpenAI (GPT = Generative Pre-trained Transformer), Anthropic, Meta, and xAI—spawning trillions in new enterprise value and startups founded by all 8 co-authors.',
      ],
      analogyOrMechanismLabel: 'Executive Strategic Lens',
      analogyOrMechanism:
        'Think of the Transformer as the internal combustion engine or silicon CMOS transistor of AI: once standardized, every downstream breakthrough (scale, multimodal video, reasoning agents) became a compounding upgrade on the same core engine.',
      keyTakeaway: 'Architectural innovations that unlock hardware parallelism create exponential economic leverage—because they let capital directly convert into capability.',
      commonMisconception: 'The "T" in ChatGPT literally stands for Transformer. Nearly every billion-dollar AI model announced today is still a direct descendant of this single 2017 paper.',
      concreteExample: 'All 8 co-authors of "Attention Is All You Need" went on to found or lead major AI companies collectively valued at tens of billions of dollars (Character.AI, Cohere, Adept, Essential AI, Sakana AI, Inceptive, Near).',
    },
    scientist: {
      headline: 'The Bitter Lesson Realized: Replacing Hand-Wired Temporal Priors With General Relational Computation',
      summary:
        'Vaswani et al. provided the clearest experimental demonstration of Rich Sutton’s "Bitter Lesson": discarding biologically inspired sequential recurrence in favor of general, scalable all-to-all matrix computation yielded superior performance at lower compute cost.',
      deepDive: [
        'Challenging entrenched inductive biases: Linguists and ML researchers long assumed language’s sequential left-to-right structure required recurrent hidden states (Markovian memory). The Transformer showed that removing recurrence entirely and letting attention learn arbitrary dependency graphs worked vastly better.',
        'Cross-disciplinary convergence: Because Self-Attention makes almost no domain-specific assumptions (only relational comparison among sets of tokens), the exact same mathematical operator soon transformed structural biology (AlphaFold 2’s Evoformer), weather forecasting, genomics, and robotic control.',
        'Clean experimental discipline: Table 3 of the paper systematically ablated head count (1 to 32), key/value dimensions, model depth, dropout, and learned vs. sinusoidal positional encodings—proving robustness across design variations rather than cherry-picked tuning.',
      ],
      analogyOrMechanismLabel: 'Epistemological Shift',
      analogyOrMechanism:
        'From Domain-Specific Architectures (CNNs for vision, RNNs for text, GNNs for molecules) → To a Domain-Agnostic Relational Computer where data scale determines the learned topology.',
      keyTakeaway: 'When compute scales exponentially, architectures with minimal rigid priors and maximal hardware parallelism consistently outpace clever domain-tailored heuristics.',
      commonMisconception: 'The paper did not claim O(n²) attention is optimal forever—the authors explicitly noted restricted/local attention for very long sequences as future work in Section 4.',
      concreteExample: 'Notice the continuity: the Transformer explicitly stood on ResNet’s shoulders (wrapping every sublayer in `x + Sublayer(x)`) and AlexNet’s GPU revolution—forming an unbroken scientific lineage.',
    },
  },
  motionMdHeader: `# Motion.md · Attention Is All You Need (2017)
title: "Throwing Out the Straw: Parallel Self-Attention"
fps: 60 | aspect: 16:9 | palette: ["#AF52DE", "#5856D6", "#1D1D1F"]
style: Apple Keynote Kinetic Vector`,
  shots: [
    {
      id: 'attn-1',
      title: 'The Sequential Bottleneck (RNNs)',
      durationSec: 6,
      camera: 'Linear Pan · Token-by-Token Queue',
      visualType: 'attn-bottleneck',
      captionByTier: {
        simple: 'Old AI had to pass a tiny crumpled note down a long line of words—forgetting the start before reaching the end!',
        technical: 'RNNs require O(n) sequential steps h_t = f(h_{t-1}, x_t), blocking GPU parallelism and compressing history into one vector.',
        strategic: 'Sequential bottlenecks stranded expensive GPU clusters idle, capping how big language models could ever grow.',
      },
      highlightStat: 'O(n) Sequential Wall',
      motionScript: `shot: 01_rnn_bottleneck
duration: 6.0s
elements: [TokenChain, FadingHiddenState, IdleGPUBars]
animate: stepOneByOne(t=1..8) -> decayMemory() -> pulseBottleneck()`,
    },
    {
      id: 'attn-2',
      title: 'Q · Kᵀ / √d_k — All Words Talk at Once',
      durationSec: 6,
      camera: 'Radial Constellation · Attention Beam Matrix',
      visualType: 'attn-qkv',
      captionByTier: {
        simple: 'Every word sends out a glowing beam to find its best matches—"it" jumps straight back to "animal" in ONE instant hop!',
        technical: 'Scaled Dot-Product Attention computes all pairwise token affinities simultaneously via Softmax(QKᵀ/√d_k)V in O(1) hops.',
        strategic: 'Turned language understanding into pure dense matrix multiplication—unlocking 100% GPU tensor-core throughput.',
      },
      highlightStat: 'O(1) Direct Path',
      motionScript: `shot: 02_qkv_constellation
duration: 6.0s
elements: [TokenNodes, QueryVectors, KeyTags, GlowingArcs]
spring: { stiffness: 280, damping: 24 }
animate: fireAllToAllBeams("it" -> ["animal":0.82, "tired":0.14])`,
    },
    {
      id: 'attn-3',
      title: '8 Parallel Attention Heads',
      durationSec: 6,
      camera: 'Exploded Multi-Layer Slice · 8 Subspaces',
      visualType: 'attn-heads',
      captionByTier: {
        simple: 'Instead of one spotlight, 8 different teams listen at once—one for grammar, one for pronouns, one for meaning!',
        technical: 'Multi-Head Attention projects d_model=512 into h=8 subspaces (d_k=64) to attend to diverse syntactic & semantic relations.',
        strategic: 'Composable parallel heads made Transformers universal across text, code, images, audio, and protein folding.',
      },
      highlightStat: '8 Heads × 64d = 512d',
      motionScript: `shot: 03_multihead_split
duration: 6.0s
elements: [Stream512, EightSubspaceLanes, ConcatGate]
animate: fanOut(8) -> colorByRelation([syntax, coref, semantics]) -> concat()`,
    },
    {
      id: 'attn-4',
      title: '3.5 Days to Rewrite AI History',
      durationSec: 6,
      camera: 'Hero Telemetry · WMT14 Record',
      visualType: 'attn-parallel',
      captionByTier: {
        simple: 'Faster to train, smarter at translation—the Transformer became the engine inside ChatGPT, Gemini, and Claude!',
        technical: '28.4 BLEU on WMT14 EN-DE in 3.5 days on 8× P100 GPUs at <25% the FLOPs of prior SOTA ensembles.',
        strategic: 'Became the TCP/IP of modern AI—unifying every modality onto one infinitely scalable architecture.',
      },
      highlightStat: '28.4 BLEU · 3.5 Days',
      motionScript: `shot: 04_transformer_triumph
duration: 6.0s
elements: [ComputeBar, BleuScoreRing, DescendantsTree]
spring: { stiffness: 300, damping: 25 }
animate: showEfficiencyLeap() -> branchOut(["GPT", "BERT", "ViT", "AlphaFold"])`,
    },
  ],
  rederiveMapTitle: '.rederive/attention.map.md — Rederiving the Transformer',
  rederiveSteps: [
    {
      stepNumber: 1,
      problemTitle: 'Escaping the Sequential RNN Bottleneck',
      constraint:
        'You have 8 powerful GPUs ready to translate millions of sentences. Your LSTM processes token 1, then token 2, then token 3… Your GPUs sit 80% idle waiting for the previous time step, and word #100 barely remembers word #1.',
      question: 'If you delete recurrence completely, how can word #100 dynamically gather relevant context from ANY word in the sentence in a single parallel step?',
      hint: 'Think of a soft dictionary lookup using vector dot products between every pair of words.',
      choices: [
        {
          id: 'a',
          label: 'Let every token emit a Query, Key, and Value—and compute weighted sums via all-pairs dot products QKᵀ',
          isOptimal: true,
          socraticReply:
            'You just rederived Self-Attention! Every pair of words connects in O(1) hops, and the entire sentence computes simultaneously as one giant GPU matrix multiply.',
        },
        {
          id: 'b',
          label: 'Average all word vectors in the sentence equally together',
          isOptimal: false,
          socraticReply:
            'Simple averaging turns a sentence into a "bag of words"—every word gets the exact same mushy context instead of dynamically focusing on relevant words.',
        },
        {
          id: 'c',
          label: 'Only let each word look at its 2 immediate neighbors',
          isOptimal: false,
          socraticReply:
            'A tiny local window brings back the long-range distance problem: word #100 would need 50 stacked layers just to hear from word #1.',
        },
      ],
      paperInsight:
        'Self-Attention reduces maximum path length between any two positions from O(n) in RNNs (or O(log n) in dilated CNNs) down to O(1).',
      codeOrFormula: 'Scores = Q · Kᵀ  (n × n pairwise affinity matrix in one GEMM)',
    },
    {
      stepNumber: 2,
      problemTitle: 'Fixing Exploding Dot Products Inside Softmax',
      constraint:
        'Your parallel attention runs! Now you increase vector dimension d_k from 8 to 64 (or 512). Suddenly training freezes—your attention weights snap to razor-sharp [0.000, 1.000, 0.000] and gradients vanish!',
      question: 'Why did larger d_k break Softmax, and what exact mathematical scaling fixes its variance?',
      hint: 'If you sum d_k independent unit-variance products, what is the standard deviation of the sum?',
      choices: [
        {
          id: 'a',
          label: 'Divide QKᵀ by √d_k before Softmax so the dot-product variance stays equal to 1',
          isOptimal: true,
          socraticReply:
            'Bullseye! Because Var(Σ_{i=1..d_k} q_i k_i) = d_k, dividing by √d_k restores unit variance—keeping Softmax out of its flat, zero-gradient saturation zones!',
        },
        {
          id: 'b',
          label: 'Multiply QKᵀ by d_k to boost the signal',
          isOptimal: false,
          socraticReply:
            'Multiplying makes the logits even more extreme, pushing Softmax even harder into 0/1 saturation and zero gradients.',
        },
        {
          id: 'c',
          label: 'Delete Softmax and leave raw unbounded dot products',
          isOptimal: false,
          socraticReply:
            'Without Softmax normalization, weighted sums explode with sequence length n and lose clean probability-style routing.',
        },
      ],
      paperInsight:
        'Without 1/√d_k scaling, dot-product attention underperforms additive attention for large d_k; with it, dot-product is both faster and equally stable.',
      codeOrFormula: 'Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k ) · V',
    },
    {
      stepNumber: 3,
      problemTitle: 'Restoring Word Order Without Loops',
      constraint:
        'Oh no! Because your parallel attention compares every word to every other word symmetrically, your model produces the EXACT same output for "The cat chased the mouse" and "The mouse chased the cat"!',
      question: 'Without reintroducing slow sequential loops, how do you inject word order—and make relative distances easy to compute?',
      hint: 'Can you add a unique mathematical wave fingerprint to each position 0, 1, 2, …?',
      choices: [
        {
          id: 'a',
          label: 'Add multi-frequency sine & cosine Positional Encodings to every token embedding',
          isOptimal: true,
          socraticReply:
            'Exact rederivation! Sinusoidal waves give every position a unique geometric clock-hand signature—and shifting by k steps is a clean linear rotation matrix!',
        },
        {
          id: 'b',
          label: 'Add the raw integer position (1, 2, 3, …, 1000) directly to the word embedding',
          isOptimal: false,
          socraticReply:
            'Raw integers like +1000 completely overwhelm unit-scale word embeddings and break wildly if a test sentence is longer than training sentences.',
        },
        {
          id: 'c',
          label: 'Sort the sentence alphabetically before feeding it in',
          isOptimal: false,
          socraticReply:
            'Haha—that destroys grammar completely! "Not good, bad" and "Bad, not good" would collapse.',
        },
      ],
      paperInsight:
        'Sinusoidal Positional Encodings injected order in O(1) time with zero extra parameters and inspired modern Rotary Positional Embeddings (RoPE).',
      codeOrFormula: 'x_pos = TokenEmbed(w) + [sin(pos / 10000^(2i/d)), cos(pos / 10000^(2i/d))]',
    },
    {
      stepNumber: 4,
      problemTitle: 'Stopping the Decoder From Cheating',
      constraint:
        'During training, you want to predict every next word in parallel across the target sentence. Wait—if token #3 can attend to token #4, it will simply copy the answer key instead of learning to predict!',
      question: 'How do you keep full parallel training while preventing token t from peeking into the future (t+1, t+2, …)?',
      hint: 'What value inside Softmax turns into an exact probability of 0.0?',
      choices: [
        {
          id: 'a',
          label: 'Add a Causal Mask of −∞ to all future positions (j > i) right before Softmax',
          isOptimal: true,
          socraticReply:
            'You just rederived Masked Self-Attention—the exact mechanism powering GPT, Claude, and Gemini! Since e^(−∞) = 0, future words get zero weight while all positions still train in parallel.',
        },
        {
          id: 'b',
          label: 'Set future attention weights to 0 BEFORE Softmax',
          isOptimal: false,
          socraticReply:
            'Careful math trap! e^0 = 1, NOT 0! Setting pre-softmax logits to 0 still gives future tokens big positive probability. You must set them to −∞!',
        },
        {
          id: 'c',
          label: 'Train one token at a time in a slow for-loop',
          isOptimal: false,
          socraticReply:
            'A slow token-by-token loop throws away the entire GPU parallelism advantage of the Transformer.',
        },
      ],
      paperInsight:
        'Causal upper-triangular masking (`−∞` above the main diagonal) enables parallel teacher-forced training of autoregressive language models.',
      codeOrFormula: 'M_{i,j} = 0 if j ≤ i else -∞   ⇒   softmax(QKᵀ/√d_k + M)_{i, j>i} = 0',
    },
  ],
};
