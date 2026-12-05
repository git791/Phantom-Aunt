import type { LeashLabel, Question, Reply, ReplyLabel } from './types';

const REPLY_LABELS: ReadonlySet<string> = new Set<ReplyLabel>([
  'confirmed',
  'denied',
  'evaded',
  'pressured',
  'unclear',
]);

const LEASH_LABELS: ReadonlySet<string> = new Set<LeashLabel>(['lets_go', 'holds_on', 'unclear']);

const MAX_QUESTION_LENGTH = 120;
const MAX_QUOTE_LENGTH = 160;

const parseJsonObject = (raw: string): Record<string, unknown> | null => {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
};

const cleanQuote = (value: unknown): string => {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, MAX_QUOTE_LENGTH);
};

export const parseQuestion = (raw: string): Question | null => {
  const obj = parseJsonObject(raw);
  if (!obj) {
    return null;
  }
  const question = typeof obj['question'] === 'string' ? obj['question'].trim() : '';
  const inventedDetail =
    typeof obj['inventedDetail'] === 'string' ? obj['inventedDetail'].trim() : '';

  if (
    question.length === 0 ||
    inventedDetail.length === 0 ||
    question.length > MAX_QUESTION_LENGTH ||
    /\d/.test(question)
  ) {
    return null;
  }

  return { question, inventedDetail };
};

export const parseReply = (raw: string): Reply<ReplyLabel> => {
  const obj = parseJsonObject(raw);
  if (!obj) {
    return { label: 'unclear', quote: '' };
  }
  const rawLabel = obj['label'];
  if (typeof rawLabel !== 'string' || !REPLY_LABELS.has(rawLabel)) {
    return { label: 'unclear', quote: '' };
  }
  return {
    label: rawLabel as ReplyLabel,
    quote: cleanQuote(obj['quote']),
  };
};

export const parseLeash = (raw: string): Reply<LeashLabel> => {
  const obj = parseJsonObject(raw);
  if (!obj) {
    return { label: 'unclear', quote: '' };
  }
  const rawLabel = obj['label'];
  if (typeof rawLabel !== 'string' || !LEASH_LABELS.has(rawLabel)) {
    return { label: 'unclear', quote: '' };
  }
  return {
    label: rawLabel as LeashLabel,
    quote: cleanQuote(obj['quote']),
  };
};
