export type PaperId = 'alexnet' | 'resnet' | 'attention' | 'gpt3' | 'instructgpt';

export type AudienceLevel =
  | 'age5'
  | 'age10'
  | 'age15'
  | 'undergrad'
  | 'masters'
  | 'phd'
  | 'executive'
  | 'scientist';

export type StudioMode = 'paragraphs' | 'explain' | 'xray3d' | 'rederive';

export interface PaperParagraph {
  id: string;
  sectionTag: string;
  paragraphNumber: number;
  heading: string;
  paperPassageSummary: string;
  keyFactPill: string;
  equationLatex?: string;
  explainers: Record<AudienceLevel, string>;
}

export interface LevelMeta {
  id: AudienceLevel;
  label: string;
  shortLabel: string;
  badge: string;
  tagline: string;
  readingTone: string;
}

export interface LevelExplanation {
  headline: string;
  summary: string;
  deepDive: string[];
  analogyOrMechanismLabel: string;
  analogyOrMechanism: string;
  keyEquationLatex?: string;
  keyEquationCaption?: string;
  keyTakeaway: string;
  commonMisconception: string;
  concreteExample: string;
}

export interface MotionShot {
  id: string;
  title: string;
  durationSec: number;
  camera: string;
  visualType:
    | 'alexnet-split'
    | 'alexnet-relu'
    | 'alexnet-dropout'
    | 'alexnet-score'
    | 'resnet-degradation'
    | 'resnet-highway'
    | 'resnet-gradient'
    | 'resnet-scale'
    | 'attn-bottleneck'
    | 'attn-qkv'
    | 'attn-heads'
    | 'attn-parallel'
    | 'gpt3-scaling'
    | 'gpt3-fewshot'
    | 'gpt3-emergent'
    | 'gpt3-paradigm'
    | 'rlhf-misalign'
    | 'rlhf-sft'
    | 'rlhf-rm'
    | 'rlhf-ppo';
  captionByTier: {
    simple: string; // age5, age10, age15
    technical: string; // undergrad, masters, phd
    strategic: string; // executive, scientist
  };
  highlightStat: string;
  motionScript: string;
}

export interface RederiveChoice {
  id: string;
  label: string;
  isOptimal: boolean;
  socraticReply: string;
}

export interface RederiveStep {
  stepNumber: number;
  problemTitle: string;
  constraint: string;
  question: string;
  hint: string;
  choices: RederiveChoice[];
  paperInsight: string;
  codeOrFormula: string;
}

export interface PaperStat {
  label: string;
  value: string;
  detail: string;
}

export interface PaperData {
  id: PaperId;
  order: number;
  year: number;
  shortTitle: string;
  fullTitle: string;
  authors: string;
  venue: string;
  url: string;
  accentHex: string;
  accentGradient: string;
  eraTag: string;
  oneLiner: string;
  whyNobodyUnderstandsIt: string;
  bridgeToNext?: string;
  stats: PaperStat[];
  levels: Record<AudienceLevel, LevelExplanation>;
  motionMdHeader: string;
  shots: MotionShot[];
  rederiveMapTitle: string;
  rederiveSteps: RederiveStep[];
}
