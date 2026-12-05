export type CallerType = 'family' | 'police' | 'bank';

export type ReplyLabel = 'confirmed' | 'denied' | 'evaded' | 'pressured' | 'unclear';

export type LeashLabel = 'lets_go' | 'holds_on' | 'unclear';

export type Level = 'verify' | 'suspicious' | 'danger' | 'caught';

export type Screen = 'pickCaller' | 'question' | 'reply' | 'result' | 'leash';

export interface Question {
  question: string;
  inventedDetail: string;
}

export interface Reply<L> {
  label: L;
  quote: string;
}

export interface SessionState {
  screen: Screen;
  callerType: CallerType | null;
  question: Question | null;
  fallbackIndex: number;
  level: Level;
  lastQuote: string;
  lastReplyLabel: ReplyLabel | null;
  lastLeashLabel: LeashLabel | null;
  leashAttempted: boolean;
  privacyAccepted: boolean;
}

export type SessionEvent =
  | { type: 'PICK_CALLER'; callerType: CallerType; question: Question }
  | { type: 'CHANGE_QUESTION'; question: Question }
  | { type: 'ACCEPT_PRIVACY' }
  | { type: 'START_REPLY' }
  | { type: 'SUBMIT_REPLY'; reply: Reply<ReplyLabel> }
  | { type: 'CORRECT_REPLY'; label: ReplyLabel }
  | { type: 'START_LEASH' }
  | { type: 'SUBMIT_LEASH'; reply: Reply<LeashLabel> }
  | { type: 'GO_BACK' }
  | { type: 'START_OVER' };
