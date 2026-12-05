import type { SessionEvent, SessionState } from './types';
import { levelFromLeash, levelFromReply, raise, raiseFromKeywords } from './verdict';

export const initialState = (): SessionState => ({
  screen: 'pickCaller',
  callerType: null,
  question: null,
  fallbackIndex: 0,
  level: 'verify',
  lastQuote: '',
  lastReplyLabel: null,
  lastLeashLabel: null,
  leashAttempted: false,
  privacyAccepted: false,
});

export const reduce = (state: SessionState, event: SessionEvent): SessionState => {
  switch (event.type) {
    case 'PICK_CALLER':
      return {
        ...initialState(),
        privacyAccepted: state.privacyAccepted,
        screen: 'question',
        callerType: event.callerType,
        question: event.question,
        fallbackIndex: 1,
      };

    case 'CHANGE_QUESTION':
      return {
        ...state,
        question: event.question,
        fallbackIndex: state.fallbackIndex + 1,
      };

    case 'ACCEPT_PRIVACY':
      return {
        ...state,
        privacyAccepted: true,
      };

    case 'START_REPLY':
      return {
        ...state,
        screen: 'reply',
      };

    case 'SUBMIT_REPLY': {
      const nextLevel = raiseFromKeywords(
        raise(state.level, levelFromReply(event.reply.label)),
        event.reply.quote,
      );
      return {
        ...state,
        screen: 'result',
        level: nextLevel,
        lastQuote: event.reply.quote,
        lastReplyLabel: event.reply.label,
      };
    }

    case 'CORRECT_REPLY':
      return {
        ...state,
        level: raise(state.level, levelFromReply(event.label)),
        lastReplyLabel: event.label,
      };

    case 'START_LEASH':
      return {
        ...state,
        screen: 'leash',
      };

    case 'SUBMIT_LEASH': {
      const nextLevel = raiseFromKeywords(
        raise(state.level, levelFromLeash(event.reply.label)),
        event.reply.quote,
      );
      return {
        ...state,
        screen: 'result',
        level: nextLevel,
        lastQuote: event.reply.quote,
        lastLeashLabel: event.reply.label,
        leashAttempted: true,
      };
    }

    case 'GO_BACK':
      if (state.screen === 'leash') {
        return { ...state, screen: 'result' };
      }
      if (state.screen === 'reply') {
        return { ...state, screen: 'question' };
      }
      if (state.screen === 'question') {
        return initialState();
      }
      return state;

    case 'START_OVER':
      return initialState();
  }
};
