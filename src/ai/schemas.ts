import { Schema } from 'firebase/ai';

export const questionSchema = Schema.object({
  properties: {
    question: Schema.string(),
    inventedDetail: Schema.string(),
  },
});

export const replySchema = Schema.object({
  properties: {
    label: Schema.enumString({
      enum: ['confirmed', 'denied', 'evaded', 'pressured', 'unclear'],
    }),
    quote: Schema.string(),
  },
});

export const leashSchema = Schema.object({
  properties: {
    label: Schema.enumString({
      enum: ['lets_go', 'holds_on', 'unclear'],
    }),
    quote: Schema.string(),
  },
});
