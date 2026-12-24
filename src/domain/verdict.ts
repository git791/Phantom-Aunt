import type { LeashLabel, Level, ReplyLabel } from './types';

const RANK: Record<Level, number> = {
  verify: 0,
  suspicious: 1,
  danger: 2,
  caught: 3,
};

const FROM_REPLY: Record<ReplyLabel, Level> = {
  confirmed: 'caught',
  pressured: 'danger',
  evaded: 'suspicious',
  denied: 'verify',
  unclear: 'verify',
};

const FROM_LEASH: Record<LeashLabel, Level> = {
  holds_on: 'danger',
  lets_go: 'verify',
  unclear: 'verify',
};

const DANGER_KEYWORDS = [
  'otp',
  'otps',
  'do not disconnect',
  "don't disconnect",
  'do not hang up',
  "don't hang up",
  'arrest',
  'warrant',
  'cvv',
  'pin',
  'pins',
] as const;

export interface VerdictCopy {
  headline: string;
  action: string;
}

export const VERDICT_COPY: Record<Level, VerdictCopy> = {
  caught: {
    headline: 'CAUGHT. Hang up now.',
    action: 'They agreed to something we made up.',
  },
  danger: {
    headline: 'Danger. Hang up.',
    action: 'Do not pay. Do not share any code.',
  },
  suspicious: {
    headline: 'Be careful.',
    action: 'Hang up and call back on a saved number.',
  },
  verify: {
    headline: 'Not proven either way.',
    action: 'Still call back on a number you already trust.',
  },
};

export const raise = (current: Level, next: Level): Level =>
  RANK[next] > RANK[current] ? next : current;

export const levelFromReply = (label: ReplyLabel): Level => FROM_REPLY[label];

export const levelFromLeash = (label: LeashLabel): Level => FROM_LEASH[label];

export const raiseFromKeywords = (current: Level, quote: string): Level => {
  const lower = quote.toLowerCase();
  const matched = DANGER_KEYWORDS.some((kw) => new RegExp(`\\b${kw}\\b`).test(lower));
  return matched ? raise(current, 'danger') : current;
};
