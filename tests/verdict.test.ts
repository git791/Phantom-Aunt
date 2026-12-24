import { describe, expect, it } from 'vitest';
import type { LeashLabel, Level, ReplyLabel } from '../src/domain/types';
import {
  VERDICT_COPY,
  levelFromLeash,
  levelFromReply,
  raise,
  raiseFromKeywords,
} from '../src/domain/verdict';

describe('verdict rules', () => {
  it('maps every ReplyLabel to the expected Level', () => {
    const cases: Array<[ReplyLabel, Level]> = [
      ['confirmed', 'caught'],
      ['pressured', 'danger'],
      ['evaded', 'suspicious'],
      ['denied', 'verify'],
      ['unclear', 'verify'],
    ];
    for (const [label, expected] of cases) {
      expect(levelFromReply(label)).toBe(expected);
    }
  });

  it('maps every LeashLabel to the expected Level', () => {
    const cases: Array<[LeashLabel, Level]> = [
      ['holds_on', 'danger'],
      ['lets_go', 'verify'],
      ['unclear', 'verify'],
    ];
    for (const [label, expected] of cases) {
      expect(levelFromLeash(label)).toBe(expected);
    }
  });

  it('never lowers a risk level with raise()', () => {
    const levels: Level[] = ['verify', 'suspicious', 'danger', 'caught'];
    for (let i = 0; i < levels.length; i++) {
      for (let j = 0; j < levels.length; j++) {
        const current = levels[i];
        const next = levels[j];
        if (!current || !next) {
          continue;
        }
        const result = raise(current, next);
        expect(levels.indexOf(result)).toBeGreaterThanOrEqual(i);
        expect(levels.indexOf(result)).toBe(Math.max(i, j));
      }
    }
  });

  it('raises to danger on high-risk keywords', () => {
    expect(raiseFromKeywords('verify', 'Please tell me the OTP now')).toBe('danger');
    expect(raiseFromKeywords('verify', 'Share your ATM pin and pins')).toBe('danger');
    expect(raiseFromKeywords('caught', 'Please tell me the OTP now')).toBe('caught');
    expect(raiseFromKeywords('verify', 'Okay call back later')).toBe('verify');
    expect(raiseFromKeywords('verify', 'I am shopping')).toBe('verify');
  });

  it('never contains "safe", "genuine", or "verified" in verdict copy', () => {
    const forbidden = ['safe', 'genuine', 'verified'];
    for (const copy of Object.values(VERDICT_COPY)) {
      const combined = `${copy.headline} ${copy.action}`.toLowerCase();
      for (const word of forbidden) {
        expect(combined).not.toContain(word);
      }
    }
  });
});
