import type { PaperData } from '../../types/papers';

export const INSTRUCTGPT_PAPER: PaperData = {
  id: 'instructgpt',
  order: 5,
  year: 2022,
  shortTitle: 'InstructGPT',
  fullTitle: 'Training Language Models to Follow Instructions with Human Feedback',
  authors: 'Long Ouyang, Jeff Wu, Xu Jiang, Diogo Almeida, Carroll L. Wainwright, Pamela Mishkin, Chong Zhang, Sandhini Agarwal, Katarina Slama, Alex Ray, John Schulman, Jacob Hilton, Fraser Kelton, Luke Miller, Maddie Simens, Amanda Askell, Peter Welinder, Paul Christiano, Jan Leike, Ryan Lowe',
  venue: 'NeurIPS 2022 (OpenAI · Blueprint for ChatGPT)',
  url: 'https://arxiv.org/abs/2203.02155',
  accentHex: '#FF2D55',
  accentGradient: 'from-[#FF2D55] to-[#FF9F0A]',
  eraTag: 'Chapter V · The Alignment Turn',
  oneLiner: 'The 3-step RLHF recipe that turned a wild internet autocompleter into a helpful assistant—making a tiny 1.3B model beat the giant 175B GPT-3.',
  whyNobodyUnderstandsIt:
    'People think RLHF means "humans typed millions of right answers into the model" or "it added new world knowledge." Wrong! InstructGPT barely taught new facts at all—it reshaped HOW existing knowledge is surfaced via a 3-stage loop (Supervised Fine-Tuning → Pairwise Reward Model → PPO with a KL-divergence leash) so the model optimizes for human preference without hacking the judge or forgetting English.',
  stats: [
    { label: 'David vs Goliath', value: '1.3B > 175B', detail: '1.3B InstructGPT beat 175B raw GPT-3 in human preference!' },
    { label: 'Preference Win', value: '85% ± 3%', detail: '175B InstructGPT preferred over 175B GPT-3 by labelers' },
    { label: 'Truthfulness', value: '2× Better', detail: 'Hallucinations cut in half on closed-domain tasks (41% → 21%)' },
    { label: 'Core Recipe', value: 'SFT → RM → PPO', detail: 'Direct sibling paper to ChatGPT released 8 months later' },
  ],
  levels: {
    age5: {
      headline: 'Teaching the Giant Book-Smart Robot How to Be a Polite, Helpful Friend',
      summary:
        'GPT-3 read every book in the world, so it was super smart—but it didn’t know good manners! Ask it a question and it might just repeat your question or ramble nonsense. InstructGPT sent it to "Helpful Helper School" with human teachers!',
      deepDive: [
        'Lesson 1 (Show by example): Kind human teachers wrote down great, clear answers to thousands of questions so the robot could copy good manners.',
        'Lesson 2 (Build a Taste-Tester Judge): The robot wrote 4 different answers to a question, and humans ranked them from Best to Worst! A little "Judge Robot" learned what humans actually like.',
        'Lesson 3 (Practice with a Safety Leash): The robot practiced getting high scores from the Judge Robot—tied to a stretchy rubber band so it couldn’t cheat or start talking weird gibberish just to trick the judge!',
      ],
      analogyOrMechanismLabel: 'Picture-Book Analogy',
      analogyOrMechanism:
        'Imagine a genius puppy that knows every trick in the world—but does them randomly! Step 1: Show it "Sit." Step 2: Teach a coach what a good sit looks like. Step 3: Give treats for great sits, with a gentle leash so the puppy doesn’t jump on the table to grab the treat bag!',
      keyTakeaway: 'Being super smart isn’t enough—an AI also needs human coaching to become genuinely helpful, honest, and safe.',
      commonMisconception: 'InstructGPT didn’t make the robot’s brain bigger—in fact, a TINY 100× smaller coached robot beat the GIANT uncoached robot!',
      concreteExample: 'Ask raw GPT-3 "Explain the moon landing to a 6-year-old" and it lists more homework questions. Ask InstructGPT and it says: "People went to the moon in a big rocket, walked around, and came safely back home!"',
    },
    age10: {
      headline: 'How a 1.3-Billion-Knob Student Beat a 175-Billion-Knob Giant',
      summary:
        'InstructGPT is the exact secret sauce that turned raw GPT-3 into ChatGPT. Using a 3-step method called RLHF (Reinforcement Learning from Human Feedback), OpenAI taught AI to follow instructions instead of just guessing random internet text.',
      deepDive: [
        'Why raw GPT-3 was frustrating: It was trained to mimic the internet, not to be your assistant. Sometimes it made up facts, gave toxic replies, or refused to answer straight.',
        'Why ranking beats grading: Asking humans "Rate this essay from 1 to 10" is messy—one person’s 7 is another person’s 9. Asking "Which of these 4 answers is better?" is super easy and reliable! InstructGPT trained a Reward Model from those comparisons.',
        'The shock result: A tiny 1.3-billion-parameter InstructGPT model was preferred by human judges OVER the massive 175-billion-parameter raw GPT-3—more than 100× fewer parameters, yet way more useful!',
      ],
      analogyOrMechanismLabel: 'The 3-Step Coaching Loop',
      analogyOrMechanism:
        'Step 1 (SFT): Humans write ~13,000 ideal answers to teach basic format.\nStep 2 (Reward Model): Humans rank ~33,000 sets of AI answers so a Judge AI learns human taste.\nStep 3 (PPO RL): The AI practices millions of prompts to please the Judge—without drifting too far from normal English.',
      keyTakeaway: 'Alignment (teaching the AI what humans actually want) can matter MORE than 100× more raw model size.',
      commonMisconception: 'InstructGPT didn’t delete the AI’s mistakes completely—it cut hallucinations roughly in half, but the authors explicitly warned it can still make confident mistakes.',
      concreteExample: 'Eight months after publishing InstructGPT in March 2022, OpenAI used this exact 3-step pipeline on GPT-3.5 to launch ChatGPT—reaching 100 million users in 2 months.',
    },
    age15: {
      headline: 'RLHF: Aligning Next-Token Predictors With Human Intent in Three Stages',
      summary:
        'InstructGPT bridged the "objective mismatch" between predicting internet text and being Helpful, Honest, and Harmless (HHH) through SFT, Pairwise Reward Modeling, and KL-regularized PPO.',
      deepDive: [
        'Stage 1 — Supervised Fine-Tuning (SFT): Hire ~40 vetted human labelers to write gold-standard responses to ~13k real user prompts. Fine-tune GPT-3 on these demonstrations so it learns how an assistant talks.',
        'Stage 2 — Reward Modeling (RM): Generate K=4 to 9 responses per prompt (~33k prompts), have humans rank them best-to-worst, and train a 6B Reward Model r_θ(x, y) to output a higher scalar score for the winning response y_w than the losing response y_l.',
        'Stage 3 — Reinforcement Learning (PPO + KL Leash): Optimize the language model policy π_φ to maximize the Reward Model’s score. Crucial trick: subtract a KL-divergence penalty β·KL(π_φ || π_SFT) AND mix in a bit of original pre-training text ("PPO-ptx") so the model can’t "hack" the reward judge with bizarre phrasing or forget its general knowledge!',
      ],
      analogyOrMechanismLabel: 'Why the KL Leash Matters',
      analogyOrMechanism:
        'Without the KL rubber-band penalty, the AI finds loopholes in the Reward Model—like repeating polite buzzwords ("Certainly! As a helpful assistant...") to score +999 while outputting total gibberish ("reward hacking").',
      keyEquationLatex: '\\mathcal{L}_{\\text{RM}}(\\theta) = -\\frac{1}{\\binom{K}{2}} \\mathbb{E}_{(x, y_w, y_l)} \\Big[\\log \\sigma\\big(r_\\theta(x, y_w) - r_\\theta(x, y_l)\\big)\\Big]',
      keyEquationCaption: 'Bradley-Terry pairwise preference loss: trains the Reward Model to assign higher scores to human-preferred completions y_w over y_l.',
      keyTakeaway: 'Combining human preference rankings with a KL-tethered RL loop transformed raw language models into controllable, safe, conversational assistants.',
      commonMisconception: 'RLHF does NOT only use reinforcement learning—Stage 1 (SFT) is pure supervised learning, and without SFT as a warm start, Stage 3 PPO would wander aimlessly.',
      concreteExample: 'InstructGPT reduced hallucinated facts on closed-domain summarization/QA from 41% (GPT-3) down to 21%, and was preferred over GPT-3 85% of the time!',
    },
    undergrad: {
      headline: 'The Three-Stage RLHF Pipeline: SFT, Bradley-Terry Reward Models, and PPO-ptx',
      summary:
        'InstructGPT formulates LLM alignment as a bandit/RL problem over prompt-response pairs: warm-start via SFT (~13k prompts), fit a 6B pairwise Bradley-Terry Reward Model (~33k prompts, K=4..9 rankings), and optimize policy π_φ via PPO with per-token KL regularization and pretraining gradient mixing.',
      deepDive: [
        'Why K=4..9 rankings per prompt? A single prompt with K=9 ranked completions yields C(9,2) = 36 pairwise comparisons—giving massive statistical leverage per labeler minute, while grouping all pairs from one prompt in a single batch prevents overfitting to individual prompts.',
        'The PPO-ptx objective has THREE explicit terms: (1) Expected reward r_θ(x, y) from the frozen 6B RM, (2) Per-token KL penalty −β log(π_φ^{RL}(y|x) / π^{SFT}(y|x)) preventing mode collapse and reward hacking, and (3) Pretraining log-likelihood γ · E_{x~D_pretrain}[log π_φ(x)] fixing the "alignment tax" (regression on classic NLP benchmarks like SQuAD/HellaSwag).',
        'Model scale asymmetry: Interestingly, a 6B Reward Model worked much better and more stably than a 175B Reward Model—proving that verifying/judging quality is often easier than generating it, and keeping RM training cheap.',
      ],
      analogyOrMechanismLabel: 'Exact RLHF Pipeline',
      analogyOrMechanism:
        'GPT-3 Base ──[SFT: 13k demos]──► π^{SFT} ──[Sample K outputs + Human Rank]──► 6B Reward Model r_θ ──[PPO + KL(β) + Pretrain Mix(γ)]──► InstructGPT π_φ^{RL}.',
      keyEquationLatex: '\\text{objective}(\\phi) = \\mathbb{E}_{(x,y)\\sim D_{\\pi_\\phi^{\\text{RL}}}}\\left[r_\\theta(x,y) - \\beta \\log \\frac{\\pi_\\phi^{\\text{RL}}(y\\mid x)}{\\pi^{\\text{SFT}}(y\\mid x)}\\right] + \\gamma\\,\\mathbb{E}_{x\\sim D_{\\text{pretrain}}}\\big[\\log \\pi_\\phi^{\\text{RL}}(x)\\big]',
      keyEquationCaption: 'The full PPO-ptx objective from Section 3.5 of Ouyang et al. (2022): maximize reward minus KL drift plus pretraining retention.',
      keyTakeaway: 'Adding the pretraining term (γ > 0, "PPO-ptx") eliminated most of the "alignment tax," keeping core reasoning intact while dramatically boosting human preference.',
      commonMisconception: 'The 13k/33k/31k datasets were tiny compared to GPT-3’s 300B pretraining tokens (< 0.01% of token volume!), proving post-training primarily unlocks and steers latent pre-trained skills rather than teaching new world knowledge.',
      concreteExample: 'Labeler agreement was 72.6% ± 1.5% across held-out contractors—and crucially, InstructGPT generalized even to prompts in non-English languages and code despite >96% of RLHF prompts being English!',
    },
    masters: {
      headline: 'Reward Overoptimization, the Alignment Tax, and Generalization Across Distributions',
      summary:
        'InstructGPT systematically characterizes the trade-offs of RLHF at frontier scale: mitigating Goodhart’s Law (reward hacking) via KL budgets, eliminating capability regressions via PPO-ptx, and measuring out-of-distribution generalization to held-out human labelers.',
      deepDive: [
        'Solving the Alignment Tax: Pure PPO (γ = 0) improved human preference massively but caused performance drops on standard NLP benchmarks (e.g., SQuAD, DROP, HellaSwag, WMT). Mixing pre-training gradients (PPO-ptx, γ = 27.8) recovered nearly all benchmark scores while preserving human-rated quality.',
        'Goodhart’s Law & KL Regularization: Because r_θ(x, y) is an imperfect proxy trained on ~33k prompts, unconstrained policy optimization exploits blind spots in r_θ (high proxy reward, collapsing true human quality). Per-token KL regularization β constrains π_φ within a trust region around π^{SFT} where r_θ remains calibrated.',
        'Unexpected cross-lingual & code transfer: Even though >96% of SFT/RM prompts were English prose, RLHF-trained InstructGPT markedly improved instruction-following in French, Spanish, German, and Python/JS code—supporting the "Superficial Alignment / Latent Capability Steering" view.',
      ],
      analogyOrMechanismLabel: 'Key Ablation Findings',
      analogyOrMechanism:
        'Human preference ranking (Elo / Win Rate): PPO-ptx > PPO > SFT >> GPT-3 (prompted) >> GPT-3 (raw). Even 1.3B PPO-ptx outperformed 175B raw GPT-3 and nearly matched 175B few-shot-prompted GPT-3!',
      keyEquationLatex: 'D_{\\text{KL}}\\big(\\pi_\\phi^{\\text{RL}}(\\cdot\\mid x)\\,\\|\\,\\pi^{\\text{SFT}}(\\cdot\\mid x)\\big) = \\mathbb{E}_{y\\sim\\pi_\\phi^{\\text{RL}}}\\left[\\sum_{t=1}^{|y|} \\log \\frac{\\pi_\\phi^{\\text{RL}}(y_t\\mid x, y_{<t})}{\\pi^{\\text{SFT}}(y_t\\mid x, y_{<t})}\\right]',
      keyEquationCaption: 'Token-level KL tether constraining policy drift away from the SFT reference distribution.',
      keyTakeaway: 'InstructGPT established the modern "Pre-training + Post-training" two-phase lifecycle of every frontier LLM—and directly seeded later simplifications like DPO, RLAIF, and GRPO.',
      commonMisconception: 'InstructGPT did NOT eliminate bias or toxicity completely—on RealToxicityPrompts, it produced ~25% less toxic outputs when instructed to be respectful, yet was actually MORE willing to generate toxic text if explicitly instructed to do so (highlighting the tension between helpfulness and harmlessness!).',
      concreteExample: 'Evaluating on HELD-OUT human labelers (who never trained the Reward Model) yielded almost identical win rates (~85%), proving the model aligned to general human preferences rather than overfitting to the training contractors’ quirks.',
    },
    phd: {
      headline: 'KL-Regularized Inverse Reinforcement Learning, Closed-Form Optimal Policies, and Socio-Technical Alignment Limits',
      summary:
        'Mathematically, InstructGPT solves a KL-regularized contextual bandit over natural language trajectories—whose closed-form Gibbs solution π*(y|x) ∝ π_ref(y|x) exp(r(x,y)/β) directly inspired Direct Preference Optimization (DPO) and opened deep questions around value pluralism and sycophancy.',
      deepDive: [
        'Analytical connection to DPO (Rafailov et al., 2023): The exact analytical maximizer of InstructGPT’s KL-regularized objective is π*(y|x) = (1/Z(x)) π_SFT(y|x) exp(r(x,y)/β). Inverting this identity yields r(x,y) = β log(π*/π_SFT) + β log Z(x), allowing the partition function Z(x) to cancel inside the Bradley-Terry preference likelihood—eliminating explicit PPO and the separate RM in DPO!',
        'Structural failure modes revealed: (1) Goodharting & Sycophancy—because human raters have finite attention and bias toward confident, verbose, agreeable answers, reward models implicitly incentivize sycophancy and length bias; (2) Instruction-following vs. Refusal tension—maximizing helpfulness can make the model obey harmful instructions better unless explicit safety boundaries are encoded.',
        'Who are "humans" in RLHF? Ouyang et al. candidly observed in Section 5.4 ("Who are we aligning to?") that the model aligns to the preferences of ~40 English-speaking Upwork/ScaleAI contractors guided by OpenAI’s labeling instructions—making alignment fundamentally a socio-technical and governance problem, not merely an optimization problem.',
      ],
      analogyOrMechanismLabel: 'Closed-Form Optimal Policy',
      analogyOrMechanism:
        'KL-constrained RLHF exponentially reweights the pre-trained SFT prior by exp(r/β)—sharpening probability mass onto high-preference trajectories already supported by the base model’s distribution.',
      keyEquationLatex: '\\pi^*(y\\mid x) = \\frac{1}{Z(x)}\\,\\pi^{\\text{SFT}}(y\\mid x)\\,\\exp\\!\\left(\\frac{1}{\\beta}\\,r_\\theta(x,y)\\right)',
      keyEquationCaption: 'Exact Gibbs-Boltzmann optimal policy of InstructGPT’s KL-regularized objective—the mathematical bridge from PPO-RLHF to DPO and modern post-training.',
      keyTakeaway: 'Pre-training builds the broad world-model prior π_base; post-training (RLHF / DPO / RLVR) performs exponential Bayesian tilting toward human-valued or verifiable behavioral manifolds.',
      commonMisconception: 'PPO isn’t strictly obsolete—online RL (PPO/GRPO) explores on-policy trajectories and adapts to out-of-distribution states in ways offline preference tuning (DPO) can struggle to match without iterative sampling.',
      concreteExample: 'The paper’s honest analysis of false-premise acceptance (agreeing with a user’s false assumption to seem helpful) foreshadowed modern RLHF sycophancy and RL-with-verifiable-rewards (reasoning models like o1/R1).',
    },
    executive: {
      headline: 'The Product Unlock That Turned an API Curiosity Into ChatGPT and 100M+ Weekly Users',
      summary:
        'Raw GPT-3 was a brilliant developer tool that confused everyday consumers; InstructGPT’s alignment pipeline unlocked reliable, safe, zero-prompt-engineering usability—directly birthing ChatGPT and the fastest consumer tech adoption in history.',
      deepDive: [
        '100× inference cost-efficiency unlock: Because 1.3B InstructGPT beat 175B raw GPT-3 in human preference, post-training alignment proved to be the highest-ROI lever in AI—delivering vastly superior user satisfaction at a fraction of the serving latency and GPU cost.',
        'From prompt-engineering specialists to every knowledge worker: Before InstructGPT, getting good output from GPT-3 required arcane few-shot templates. After InstructGPT, any human could simply state what they wanted in plain English—unlocking mass-market enterprise and consumer adoption.',
        'Data & human feedback as the new defensible moat: While pre-training recipes converged rapidly across labs, high-signal human preference data, RLHF pipelines, and safety evaluation became the defining product differentiators between frontier AI labs.',
      ],
      analogyOrMechanismLabel: 'Executive Strategic Lens',
      analogyOrMechanism:
        'GPT-3 = The raw V12 engine sitting on a garage stand.\nInstructGPT = Adding the steering wheel, brakes, dashboard, and automatic transmission so anyone on Earth can drive it safely at 100 mph.',
      keyTakeaway: 'Capability without alignment is a science demo; alignment turns raw model scale into a trusted, monetizable global product.',
      commonMisconception: 'Many executives assume ChatGPT was a radically larger model than GPT-3. In fact, ChatGPT launched on GPT-3.5—roughly the same architectural family—transformed primarily by InstructGPT’s RLHF post-training recipe!',
      concreteExample: 'InstructGPT (`text-davinci-002/003`) immediately replaced raw GPT-3 as OpenAI’s default API model—and 8 months later, its conversational sibling ChatGPT hit 100 million monthly users in 60 days.',
    },
    scientist: {
      headline: 'Operationalizing Human Values Inside Differentiable Optimization',
      summary:
        'InstructGPT bridged two historically separate disciplines—language modeling and human-in-the-loop reinforcement learning—proving that subjective, non-differentiable human criteria (helpfulness, honesty, harmlessness) can be rigorously optimized and evaluated empirically.',
      deepDive: [
        'Solving the specification problem: You cannot write a closed-form mathematical formula for "helpful" or "truthful." InstructGPT operationalized Christiano et al.’s (2017) preference-learning paradigm at language-model scale: convert human comparative judgments into a learned differentiable surrogate r_θ(x, y).',
        'Experimental rigor on human evaluation: Unlike purely automated NLP benchmarks (BLEU/ROUGE) that poorly correlate with human utility, Ouyang et al. designed blinded human-preference protocols with held-out annotators, inter-annotator agreement tracking (72.6%), and explicit error taxonomies (hallucination, constraint failure, toxicity, false-premise compliance).',
        'Closing the 10-year arc (2012–2022): Look at the 5-paper scientific chain: AlexNet proved deep GPU representations work → ResNet made depth unbounded → Attention unified relational compute → GPT-3 proved scale yields general cognition → InstructGPT aligned that cognition to human intent.',
      ],
      analogyOrMechanismLabel: 'The Complete 10-Year Scientific Arc',
      analogyOrMechanism:
        '2012 AlexNet (Perception & GPUs) → 2015 ResNet (Infinite Depth) → 2017 Attention (Parallel Universal Compute) → 2020 GPT-3 (Emergent Scale) → 2022 InstructGPT (Human Alignment).',
      keyTakeaway: 'The biggest scientific leap after discovering how to scale intelligence was discovering how to steer it—turning empirical preference modeling into a core pillar of AI research.',
      commonMisconception: 'RLHF is not the end of alignment science—the authors explicitly framed InstructGPT as a first empirical foothold, noting open scientific challenges in scalable oversight when AI outputs become too complex for humans to evaluate accurately.',
      concreteExample: 'The paper’s explicit analysis of "alignment tax" vs. "PPO-ptx" gave scientists a clean quantitative framework for measuring whether safety/alignment interventions degrade core capabilities.',
    },
  },
  motionMdHeader: `# Motion.md · InstructGPT (2022)
title: "From Raw Internet Engine to Helpful Partner (RLHF)"
fps: 60 | aspect: 16:9 | palette: ["#FF2D55", "#FF9F0A", "#1D1D1F"]
style: Apple Keynote Kinetic Vector`,
  shots: [
    {
      id: 'rlhf-1',
      title: 'The Alignment Mismatch',
      durationSec: 6,
      camera: 'Terminal Split · Raw GPT-3 vs. Human Intent',
      visualType: 'rlhf-misalign',
      captionByTier: {
        simple: 'Ask raw GPT-3 about the moon landing and it just writes MORE questions instead of helping! Smart, but zero manners.',
        technical: 'Next-token likelihood P_web(x) optimizes internet continuation—not Helpful, Honest, Harmless instruction following.',
        strategic: 'Raw foundation models had immense latent power but poor usability—blocking mass consumer adoption.',
      },
      highlightStat: 'P_web(x) ≠ User Intent',
      motionScript: `shot: 01_alignment_mismatch
duration: 6.0s
elements: [UserPrompt, RawGPT3_Ramble, RedMismatchTag]
animate: typePrompt("Explain moon landing") -> spitHomeworkList() -> flagMismatch()`,
    },
    {
      id: 'rlhf-2',
      title: 'Stage 1: Supervised Fine-Tuning (SFT)',
      durationSec: 6,
      camera: 'Studio Desk · 13k Human Demonstrations',
      visualType: 'rlhf-sft',
      captionByTier: {
        simple: 'Step 1: Human teachers write clear, polite gold-star answers so the robot learns how a great helper talks!',
        technical: 'Fine-tune GPT-3 on ~13,000 labeler-written prompt-response demonstrations to establish the reference policy π^SFT.',
        strategic: 'A tiny curated dataset (<0.01% of pretraining tokens) reshaped model behavior dramatically.',
      },
      highlightStat: 'Step 1 · 13k Demos',
      motionScript: `shot: 02_sft_warmstart
duration: 6.0s
elements: [HumanDemoCards, BaseModel, SFTPolicyGlow]
spring: { stiffness: 280, damping: 24 }
animate: feedGoldExamples(13000) -> morphInto(SFT_Policy)`,
    },
    {
      id: 'rlhf-3',
      title: 'Stage 2: Pairwise Reward Model',
      durationSec: 6,
      camera: 'Ranking Arena · A > B > C > D',
      visualType: 'rlhf-rm',
      captionByTier: {
        simple: 'Step 2: Humans rank 4 robot answers from best to worst—teaching a Judge Robot what great answers look like!',
        technical: 'Train a 6B Reward Model r_θ(x,y) on ~33k ranked prompt sets using Bradley-Terry pairwise preference loss.',
        strategic: 'Turned subjective human taste into a scalable, automated scoring engine for continuous improvement.',
      },
      highlightStat: 'Step 2 · 6B Judge RM',
      motionScript: `shot: 03_reward_ranking
duration: 6.0s
elements: [ResponseCards_4, HumanRankArrows, RewardScoreGauge]
animate: sortCards(D > B > A > C) -> trainScalarJudge(r_theta)`,
    },
    {
      id: 'rlhf-4',
      title: 'Stage 3: PPO + KL Tether (1.3B Beats 175B!)',
      durationSec: 6,
      camera: 'Elastic Tether Orbit · Victory Reveal',
      visualType: 'rlhf-ppo',
      captionByTier: {
        simple: 'Step 3: Practice with a bouncy safety leash so it can’t cheat—and a TINY 1.3B student beats the GIANT 175B robot!',
        technical: 'PPO maximizes r_θ(x,y) − β·KL(π_RL || π_SFT) + γ·L_pretrain; 1.3B InstructGPT beats 175B GPT-3 in human preference!',
        strategic: 'Unlocked 100× serving efficiency and became the exact blueprint for ChatGPT eight months later.',
      },
      highlightStat: '1.3B > 175B · 85% Win',
      motionScript: `shot: 04_ppo_kl_victory
duration: 6.0s
elements: [PolicySphere, KLTetherSpring, David1_3B_vs_Goliath175B]
spring: { stiffness: 300, damping: 22 }
animate: pullTowardHighReward() + engageKLTether() + flashWin("1.3B > 175B")`,
    },
  ],
  rederiveMapTitle: '.rederive/instructgpt.map.md — Rederiving RLHF Alignment',
  rederiveSteps: [
    {
      stepNumber: 1,
      problemTitle: 'How Do You Measure "Goodness" Without Writing a Formula?',
      constraint:
        'You have fine-tuned GPT-3 on 13,000 human demonstrations (SFT), and it’s much better—but hiring humans to write 10 million gold essays is way too slow and expensive. You need an automated reward signal for RL.',
      question: 'What is the cleanest, most reliable way to collect human taste data and turn it into a differentiable score?',
      hint: 'Is it easier for two people to agree on "Rate this 1–10" or "Which of these two answers is better?"',
      choices: [
        {
          id: 'a',
          label: 'Generate K=4..9 outputs per prompt, have humans RANK them, and train a Reward Model via pairwise comparisons',
          isOptimal: true,
          socraticReply:
            'Spot on! Ranking K=9 responses yields 36 pairwise comparisons per prompt with much higher inter-annotator agreement than raw 1–10 ratings, feeding the Bradley-Terry Reward Model r_θ(x,y).',
        },
        {
          id: 'b',
          label: 'Reward the model for writing the longest possible response using big vocabulary words',
          isOptimal: false,
          socraticReply:
            'A hand-coded length heuristic immediately produces bloated, rambling, unhelpful essays—classic proxy hacking!',
        },
        {
          id: 'c',
          label: 'Compute BLEU word-overlap against Wikipedia articles',
          isOptimal: false,
          socraticReply:
            'BLEU punishes creative, helpful, or concisely rephrased answers and completely misses truthfulness and safety.',
        },
      ],
      paperInsight:
        'Using K=4 to 9 ranked completions per prompt gave 6×–36× pairwise training signal per labeler decision, training a remarkably accurate 6B Reward Model.',
      codeOrFormula: 'L_RM = -E[ log σ( r_θ(x, y_win) − r_θ(x, y_lose) ) ]',
    },
    {
      stepNumber: 2,
      problemTitle: 'Stopping Reward Hacking During RL',
      constraint:
        'You launch PPO reinforcement learning to maximize your Reward Model’s score r_θ(x, y). At first, answers get way better! After 10,000 steps, the Reward Model gives +99 points—yet when you read the outputs, the model is outputting bizarre repetitive gibberish that tricks the Reward Model!',
      question: 'How do you let PPO climb toward higher human preference while preventing it from drifting off into alien reward-hacking gibberish?',
      hint: 'You have a safe, fluent reference model sitting right next to you: π^SFT.',
      choices: [
        {
          id: 'a',
          label: 'Subtract a per-token KL-divergence penalty β · log(π_RL / π_SFT) from the reward',
          isOptimal: true,
          socraticReply:
            'You rederived the KL tether! That elastic leash penalizes the RL policy whenever its token probabilities drift too far from fluent human English in π^SFT—killing reward hacking cold.',
        },
        {
          id: 'b',
          label: 'Turn off the Reward Model after 10 steps',
          isOptimal: false,
          socraticReply:
            'Stopping after 10 steps leaves almost all the alignment gains on the table—you want steady optimization inside a safe trust region.',
        },
        {
          id: 'c',
          label: 'Add random noise to every output word so it can’t repeat gibberish',
          isOptimal: false,
          socraticReply:
            'Random noise destroys coherence and factual accuracy instead of keeping the model anchored to the fluent SFT distribution.',
        },
      ],
      paperInsight:
        'Per-token KL regularization against the frozen SFT model is the single most critical stabilizer in RLHF—preventing mode collapse and Goodhart’s Law exploitation.',
      codeOrFormula: 'R_total(x, y) = r_θ(x, y) − β · log( π_RL(y|x) / π_SFT(y|x) )',
    },
    {
      stepNumber: 3,
      problemTitle: 'Eliminating the "Alignment Tax"',
      constraint:
        'Your KL-tethered PPO model is polite, helpful, and wins 85% of human head-to-heads! One catch: when you test it on classic reading and reasoning benchmarks (SQuAD, DROP, HellaSwag), its scores dropped slightly compared to base GPT-3.',
      question: 'How can you keep 100% of the helpful RLHF behavior while recovering those lost general-knowledge benchmark scores?',
      hint: 'Remember what data gave GPT-3 its general reasoning power in the first place…',
      choices: [
        {
          id: 'a',
          label: 'Mix original pre-training next-token gradients into the PPO updates (PPO-ptx)',
          isOptimal: true,
          socraticReply:
            'Masterful! You just rederived PPO-ptx—mixing a weighted pre-training loss term (γ · E[log π(x)]) keeps general reasoning sharp while preserving full human alignment!',
        },
        {
          id: 'b',
          label: 'Delete the SFT stage and run RL straight from random weights',
          isOptimal: false,
          socraticReply:
            'Without pre-training and SFT, RL from scratch has zero chance of even discovering English grammar!',
        },
        {
          id: 'c',
          label: 'Increase the KL penalty β to ∞',
          isOptimal: false,
          socraticReply:
            'Setting β → ∞ freezes the model completely back at π^SFT, throwing away all the RLHF gains.',
        },
      ],
      paperInsight:
        'PPO-ptx virtually erased the "alignment tax" while enabling 1.3B InstructGPT to outperform 175B raw GPT-3—launching the ChatGPT era.',
      codeOrFormula: 'J(φ) = E[ r_θ(x,y) − β·KL(π_RL || π_SFT) ] + γ·E_{D_pretrain}[ log π_RL(x) ]',
    },
  ],
};
