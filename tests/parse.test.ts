import { describe, expect, it } from 'vitest';
import { parseLeash, parseQuestion, parseReply } from '../src/domain/parse';

describe('parsers', () => {
  it('parses valid reply JSON', () => {
    expect(parseReply('{"label":"confirmed","quote":"Yes she came over"}')).toEqual({
      label: 'confirmed',
      quote: 'Yes she came over',
    });
  });

  it('returns unclear for malformed JSON or unknown reply labels', () => {
    expect(parseReply('not json')).toEqual({ label: 'unclear', quote: '' });
    expect(parseReply('[]')).toEqual({ label: 'unclear', quote: '' });
    expect(parseReply('{"label":"safe","quote":"hi"}')).toEqual({
      label: 'unclear',
      quote: '',
    });
  });

  it('parses valid leash JSON and falls back to unclear on invalid input', () => {
    expect(parseLeash('{"label":"holds_on","quote":"Do not hang up"}')).toEqual({
      label: 'holds_on',
      quote: 'Do not hang up',
    });
    expect(parseLeash('{"label":"unknown"}')).toEqual({ label: 'unclear', quote: '' });
    expect(parseLeash('{bad')).toEqual({ label: 'unclear', quote: '' });
  });

  it('rejects invalid, oversized, or digit-containing questions', () => {
    expect(
      parseQuestion('{"question":"Did Meena aunty call?","inventedDetail":"Meena aunty"}'),
    ).toEqual({
      question: 'Did Meena aunty call?',
      inventedDetail: 'Meena aunty',
    });
    expect(parseQuestion('{"question":"Call desk 12 today?","inventedDetail":"desk"}')).toBeNull();
    expect(
      parseQuestion(
        JSON.stringify({
          question: 'a'.repeat(121),
          inventedDetail: 'detail',
        }),
      ),
    ).toBeNull();
    expect(parseQuestion('invalid')).toBeNull();
  });
});
