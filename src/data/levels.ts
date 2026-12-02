import type { LevelMeta } from '../types/papers';

export const AUDIENCE_LEVELS: LevelMeta[] = [
  {
    id: 'age5',
    label: '5-Year-Old',
    shortLabel: '5 yr',
    badge: 'Storybook',
    tagline: 'Playful everyday toys, playgrounds, and picture-book magic.',
    readingTone: 'Warm, concrete, zero jargon',
  },
  {
    id: 'age10',
    label: '10-Year-Old',
    shortLabel: '10 yr',
    badge: 'Curious Kid',
    tagline: 'How clever tricks and games make computers unexpectedly smart.',
    readingTone: 'Intuitive systems & mental models',
  },
  {
    id: 'age15',
    label: '15-Year-Old',
    shortLabel: '15 yr',
    badge: 'High School',
    tagline: 'Clear logic, basic algebra intuition, and why the old way broke.',
    readingTone: 'First-principles & visual math',
  },
  {
    id: 'undergrad',
    label: 'Undergrad',
    shortLabel: 'Undergrad',
    badge: 'CS / Math',
    tagline: 'Tensor shapes, loss functions, gradients, and concrete architecture.',
    readingTone: 'Linear algebra, calculus & code intuition',
  },
  {
    id: 'masters',
    label: 'Masters',
    shortLabel: 'Masters',
    badge: 'ML Systems',
    tagline: 'Optimization dynamics, ablations, complexity bounds, and design trade-offs.',
    readingTone: 'Deep learning engineering & formal equations',
  },
  {
    id: 'phd',
    label: 'PhD',
    shortLabel: 'PhD',
    badge: 'Researcher',
    tagline: 'Inductive biases, Jacobian conditioning, proofs, and theoretical limits.',
    readingTone: 'Rigorous theory & open research frontiers',
  },
  {
    id: 'executive',
    label: 'Executive',
    shortLabel: 'Executive',
    badge: 'Strategy',
    tagline: 'Compute economics, industry inflection points, moats, and capital allocation.',
    readingTone: 'Decision-maker ROI & market shifts',
  },
  {
    id: 'scientist',
    label: 'Scientist',
    shortLabel: 'Scientist',
    badge: 'Epistemology',
    tagline: 'Paradigm shifts, falsifiable hypotheses, empirical rigor, and scientific impact.',
    readingTone: 'Experimental method & history of science',
  },
];

export function getCaptionTier(levelId: string): 'simple' | 'technical' | 'strategic' {
  if (levelId === 'age5' || levelId === 'age10' || levelId === 'age15') return 'simple';
  if (levelId === 'executive' || levelId === 'scientist') return 'strategic';
  return 'technical';
}
