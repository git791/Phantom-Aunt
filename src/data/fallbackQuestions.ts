import type { CallerType, Question } from '../domain/types';

export const LEASH_CALLBACK_LINE = 'I will call you back on your official number.';

export const FALLBACK_QUESTIONS: Record<CallerType, readonly Question[]> = {
  family: [
    {
      question: 'Did Meena aunty reach your place?',
      inventedDetail: 'Meena aunty',
    },
    {
      question: 'Is the blue scooter still with you?',
      inventedDetail: 'blue scooter',
    },
    {
      question: 'Did Uncle Ramesh bring the green suitcase?',
      inventedDetail: 'Uncle Ramesh and the green suitcase',
    },
  ],
  police: [
    {
      question: 'Is Inspector Varun Teller handling this at desk twelve?',
      inventedDetail: 'that officer and desk',
    },
    {
      question: 'Did Officer Kavita Nair sign the yellow slip at gate four?',
      inventedDetail: 'Officer Kavita Nair and the yellow slip',
    },
  ],
  bank: [
    {
      question: 'Is this from the Lotus Garden branch where I met Mr Pillai?',
      inventedDetail: 'that branch visit',
    },
    {
      question: 'Did Ms Sharma from the silver counter approve this call?',
      inventedDetail: 'Ms Sharma and the silver counter',
    },
  ],
};

const DEFAULT_FALLBACK: Question = {
  question: 'Did Meena aunty reach your place?',
  inventedDetail: 'Meena aunty',
};

export const getFallbackQuestion = (callerType: CallerType, index: number): Question => {
  const list = FALLBACK_QUESTIONS[callerType];
  const item = list[index % list.length];
  return item ?? list[0] ?? DEFAULT_FALLBACK;
};
