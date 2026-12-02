import { ALEXNET_PAPER } from './alexnet';
import { RESNET_PAPER } from './resnet';
import { ATTENTION_PAPER } from './attention';
import { GPT3_PAPER } from './gpt3';
import { INSTRUCTGPT_PAPER } from './instructgpt';
import type { PaperData, PaperId } from '../../types/papers';

export const PAPERS: PaperData[] = [
  ALEXNET_PAPER,
  RESNET_PAPER,
  ATTENTION_PAPER,
  GPT3_PAPER,
  INSTRUCTGPT_PAPER,
];

export const PAPERS_BY_ID: Record<PaperId, PaperData> = {
  alexnet: ALEXNET_PAPER,
  resnet: RESNET_PAPER,
  attention: ATTENTION_PAPER,
  gpt3: GPT3_PAPER,
  instructgpt: INSTRUCTGPT_PAPER,
};
