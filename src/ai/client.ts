import { getGenerativeModel, type Schema } from 'firebase/ai';
import { getFallbackQuestion } from '../data/fallbackQuestions';
import { parseLeash, parseQuestion, parseReply } from '../domain/parse';
import type { CallerType, LeashLabel, Question, Reply, ReplyLabel } from '../domain/types';
import { getFirebaseAI } from './firebase';
import { buildLeashPrompt, buildQuestionPrompt, buildReplyPrompt } from './prompts';
import { leashSchema, questionSchema, replySchema } from './schemas';

export const AI_TIMEOUT_MS = 6_000;
export const PRIMARY_MODEL = 'gemini-3.5-flash-lite';

export interface AudioInput {
  mimeType: string;
  base64: string;
}

export interface ModelRunner {
  generateJson(prompt: string, schema: Schema, audio?: AudioInput): Promise<string>;
}

export interface AiClient {
  getQuestion(callerType: CallerType, fallbackIndex: number): Promise<Question>;
  classifyReply(
    question: string,
    inventedDetail: string,
    audio: AudioInput,
  ): Promise<Reply<ReplyLabel>>;
  classifyLeash(audio: AudioInput): Promise<Reply<LeashLabel>>;
}

const withTimeout = <T>(promise: Promise<T>, timeoutMs: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('AI request timed out'));
    }, timeoutMs);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        clearTimeout(timer);
        reject(err instanceof Error ? err : new Error('AI request failed'));
      },
    );
  });

export const createFirebaseRunner = (): ModelRunner | null => {
  const ai = getFirebaseAI();
  if (!ai) {
    return null;
  }

  return {
    async generateJson(prompt: string, schema: Schema, audio?: AudioInput): Promise<string> {
      const model = getGenerativeModel(ai, {
        model: PRIMARY_MODEL,
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      });

      const parts = audio
        ? [prompt, { inlineData: { mimeType: audio.mimeType, data: audio.base64 } }]
        : [prompt];

      const result = await model.generateContent(parts);
      return result.response.text();
    },
  };
};

export const createAiClient = (
  runner: ModelRunner | null = createFirebaseRunner(),
  timeoutMs: number = AI_TIMEOUT_MS,
): AiClient => {
  const spareQuestions = new Map<CallerType, Question>();

  const fetchQuestion = async (callerType: CallerType): Promise<Question | null> => {
    if (!runner) {
      return null;
    }
    try {
      const raw = await withTimeout(
        runner.generateJson(buildQuestionPrompt(callerType), questionSchema),
        timeoutMs,
      );
      return parseQuestion(raw);
    } catch {
      return null;
    }
  };

  const prefetchSpare = (callerType: CallerType): void => {
    if (!runner || spareQuestions.has(callerType)) {
      return;
    }
    void fetchQuestion(callerType).then((q) => {
      if (q) {
        spareQuestions.set(callerType, q);
      }
    });
  };

  return {
    async getQuestion(callerType: CallerType, fallbackIndex: number): Promise<Question> {
      const cached = spareQuestions.get(callerType);
      if (cached) {
        spareQuestions.delete(callerType);
        prefetchSpare(callerType);
        return cached;
      }

      const generated = await fetchQuestion(callerType);
      if (generated) {
        prefetchSpare(callerType);
        return generated;
      }

      return getFallbackQuestion(callerType, fallbackIndex);
    },

    async classifyReply(
      question: string,
      inventedDetail: string,
      audio: AudioInput,
    ): Promise<Reply<ReplyLabel>> {
      if (!runner) {
        return { label: 'unclear', quote: '' };
      }
      try {
        const raw = await withTimeout(
          runner.generateJson(buildReplyPrompt(question, inventedDetail), replySchema, audio),
          timeoutMs,
        );
        return parseReply(raw);
      } catch {
        return { label: 'unclear', quote: '' };
      }
    },

    async classifyLeash(audio: AudioInput): Promise<Reply<LeashLabel>> {
      if (!runner) {
        return { label: 'unclear', quote: '' };
      }
      try {
        const raw = await withTimeout(
          runner.generateJson(buildLeashPrompt(), leashSchema, audio),
          timeoutMs,
        );
        return parseLeash(raw);
      } catch {
        return { label: 'unclear', quote: '' };
      }
    },
  };
};
