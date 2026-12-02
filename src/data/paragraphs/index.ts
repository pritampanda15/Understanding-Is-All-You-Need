import type { PaperId, PaperParagraph } from '../../types/papers';
import { ALEXNET_PARAGRAPHS } from './alexnet';
import { RESNET_PARAGRAPHS } from './resnet';
import { ATTENTION_PARAGRAPHS } from './attention';
import { GPT3_PARAGRAPHS } from './gpt3';
import { INSTRUCTGPT_PARAGRAPHS } from './instructgpt';

export const PAPER_PARAGRAPHS: Record<PaperId, PaperParagraph[]> = {
  alexnet: ALEXNET_PARAGRAPHS,
  resnet: RESNET_PARAGRAPHS,
  attention: ATTENTION_PARAGRAPHS,
  gpt3: GPT3_PARAGRAPHS,
  instructgpt: INSTRUCTGPT_PARAGRAPHS,
};
