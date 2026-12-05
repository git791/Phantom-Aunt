import { describe, expect, it } from 'vitest';
import { createAiClient, type ModelRunner } from '../src/ai/client';
import { FALLBACK_QUESTIONS } from '../src/data/fallbackQuestions';

const sampleAudio = { mimeType: 'audio/webm', base64: 'AAAA' };

describe('AI client fallbacks and timeouts', () => {
  it('returns fallback question and unclear labels when runner is null', async () => {
    const client = createAiClient(null);
    const question = await client.getQuestion('family', 0);
    expect(question).toEqual(FALLBACK_QUESTIONS.family[0]);

    const reply = await client.classifyReply('q', 'd', sampleAudio);
    expect(reply).toEqual({ label: 'unclear', quote: '' });

    const leash = await client.classifyLeash(sampleAudio);
    expect(leash).toEqual({ label: 'unclear', quote: '' });
  });

  it('uses fallback on model error and invalid JSON', async () => {
    const failingRunner: ModelRunner = {
      generateJson: () => Promise.reject(new Error('quota exceeded')),
    };
    const client = createAiClient(failingRunner, 50);
    expect(await client.getQuestion('police', 0)).toEqual(FALLBACK_QUESTIONS.police[0]);
    expect(await client.classifyReply('q', 'd', sampleAudio)).toEqual({
      label: 'unclear',
      quote: '',
    });
    expect(await client.classifyLeash(sampleAudio)).toEqual({
      label: 'unclear',
      quote: '',
    });
  });

  it('times out slow model calls and falls back cleanly', async () => {
    const slowRunner: ModelRunner = {
      generateJson: () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve('{"label":"confirmed","quote":"Yes"}');
          }, 200);
        }),
    };
    const client = createAiClient(slowRunner, 20);
    expect(await client.getQuestion('bank', 0)).toEqual(FALLBACK_QUESTIONS.bank[0]);
    expect(await client.classifyReply('q', 'd', sampleAudio)).toEqual({
      label: 'unclear',
      quote: '',
    });
  });

  it('returns valid parsed output when model succeeds', async () => {
    const okRunner: ModelRunner = {
      generateJson: (prompt) => {
        if (prompt.includes('invented')) {
          return Promise.resolve('{"label":"confirmed","quote":"Yes, I know Meena"}');
        }
        return Promise.resolve('{"label":"holds_on","quote":"Do not hang up"}');
      },
    };
    const client = createAiClient(okRunner, 100);
    expect(await client.classifyReply('q', 'd', sampleAudio)).toEqual({
      label: 'confirmed',
      quote: 'Yes, I know Meena',
    });
    expect(await client.classifyLeash(sampleAudio)).toEqual({
      label: 'holds_on',
      quote: 'Do not hang up',
    });
  });
});
