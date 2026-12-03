import type { PaperId } from '../types/papers';

/** "Understood" lessons, saved in this browser only. */
export const DONE_KEY = 'pandaexplains.understood';

export function loadDone(): Set<string> {
  try {
    const v = JSON.parse(localStorage.getItem(DONE_KEY) ?? '[]');
    return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export function saveDone(done: Set<string>) {
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify([...done]));
  } catch {
    /* private mode: progress just won't persist */
  }
}

/** Lesson chips use free-form labels like "ResNet (152 Layers)"; map them to a paper. */
export function paperIdFromLabel(label: string): PaperId | null {
  const s = label.toLowerCase();
  if (s.includes('instructgpt')) return 'instructgpt';
  if (s.includes('gpt-3')) return 'gpt3';
  if (s.includes('alexnet')) return 'alexnet';
  if (s.includes('resnet')) return 'resnet';
  if (s.includes('attention') || s.includes('transformer')) return 'attention';
  return null;
}
