import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource-variable/fraunces';
import './ui/styles/tokens.css';
import './ui/styles/app.css';

import { LEASH_CALLBACK_LINE, getFallbackQuestion } from './data/fallbackQuestions';
import { initialState, reduce } from './domain/session';
import type {
  CallerType,
  LeashLabel,
  ReplyLabel,
  SessionEvent,
  SessionState,
} from './domain/types';
import { VERDICT_COPY } from './domain/verdict';
import { MAX_RECORDING_SECONDS, startRecording, type RecordingHandle } from './media/recorder';
import { isSpeechSupported, speakText, stopSpeaking } from './media/speak';
import { el, focusHeading, makeButton } from './ui/render';
import { renderHomeScreen } from './ui/screens/home';
import { renderLeashScreen } from './ui/screens/leash';
import { renderQuestionScreen } from './ui/screens/question';
import { renderReplyScreen } from './ui/screens/reply';
import { renderResultScreen } from './ui/screens/result';

type AiClientModule = typeof import('./ai/client');
type AiClientInstance = ReturnType<AiClientModule['createAiClient']>;

let aiClientPromise: Promise<AiClientInstance> | null = null;

const getAiClient = (): Promise<AiClientInstance> => {
  if (!aiClientPromise) {
    aiClientPromise = import('./ai/client').then((mod) => mod.createAiClient());
  }
  return aiClientPromise;
};

const root = document.getElementById('app');
if (!root) {
  throw new Error('Missing #app mount element');
}

let state: SessionState = initialState();
let loadingQuestion = false;
let replyMode: 'recording' | 'analyzing' | 'manual' = 'manual';
let leashMode: 'ready' | 'recording' | 'analyzing' | 'manual' = 'ready';
let secondsLeft = MAX_RECORDING_SECONDS;
let noticeText = '';
let activeRecording: RecordingHandle | null = null;

const cancelActiveRecording = (): void => {
  if (activeRecording) {
    activeRecording.cancel();
    activeRecording = null;
  }
};

const speakResultOnce = (nextState: SessionState): void => {
  if (nextState.screen === 'result') {
    const copy = VERDICT_COPY[nextState.level];
    speakText(`${copy.headline} ${copy.action}`);
  }
};

const dispatch = (event: SessionEvent): void => {
  const prevScreen = state.screen;
  state = reduce(state, event);
  render();
  if (state.screen !== prevScreen) {
    focusHeading(root);
    if (state.screen === 'result') {
      speakResultOnce(state);
    }
  }
};

const loadQuestionFor = (callerType: CallerType, fallbackIdx: number, isChange: boolean): void => {
  const fallback = getFallbackQuestion(callerType, fallbackIdx);
  loadingQuestion = true;
  if (isChange) {
    dispatch({ type: 'CHANGE_QUESTION', question: fallback });
  } else {
    dispatch({ type: 'PICK_CALLER', callerType, question: fallback });
  }

  void getAiClient().then(async (client) => {
    const generated = await client.getQuestion(callerType, fallbackIdx);
    loadingQuestion = false;
    if (state.screen === 'question' && state.callerType === callerType) {
      state = { ...state, question: generated };
      render();
    }
  });
};

const beginReplyRecording = (): void => {
  cancelActiveRecording();
  stopSpeaking();
  noticeText = '';
  replyMode = 'recording';
  secondsLeft = MAX_RECORDING_SECONDS;
  dispatch({ type: 'START_REPLY' });

  const handle = startRecording((left) => {
    secondsLeft = left;
    if (state.screen === 'reply' && replyMode === 'recording') {
      render();
    }
  });
  activeRecording = handle;

  const getScreen = (): SessionState['screen'] => state.screen;

  void handle.result.then(async (capture) => {
    activeRecording = null;
    if (getScreen() !== 'reply') {
      return;
    }
    if (!capture.ok) {
      if (capture.reason !== 'cancelled') {
        replyMode = 'manual';
        noticeText = 'We could not hear. Tap what happened.';
        render();
      }
      return;
    }

    replyMode = 'analyzing';
    render();
    const client = await getAiClient();
    const q = state.question;
    const reply = q
      ? await client.classifyReply(q.question, q.inventedDetail, {
          mimeType: capture.mimeType,
          base64: capture.base64,
        })
      : { label: 'unclear' as const, quote: '' };

    if (getScreen() === 'reply') {
      dispatch({ type: 'SUBMIT_REPLY', reply });
    }
  });
};

const beginLeashRecording = (): void => {
  cancelActiveRecording();
  stopSpeaking();
  noticeText = '';
  leashMode = 'recording';
  secondsLeft = MAX_RECORDING_SECONDS;
  render();

  const handle = startRecording((left) => {
    secondsLeft = left;
    if (state.screen === 'leash' && leashMode === 'recording') {
      render();
    }
  });
  activeRecording = handle;

  const getScreen = (): SessionState['screen'] => state.screen;

  void handle.result.then(async (capture) => {
    activeRecording = null;
    if (getScreen() !== 'leash') {
      return;
    }
    if (!capture.ok) {
      if (capture.reason !== 'cancelled') {
        leashMode = 'manual';
        noticeText = 'We could not hear. Tap what happened.';
        render();
      }
      return;
    }

    leashMode = 'analyzing';
    render();
    const client = await getAiClient();
    const reply = await client.classifyLeash({
      mimeType: capture.mimeType,
      base64: capture.base64,
    });

    if (getScreen() === 'leash') {
      dispatch({ type: 'SUBMIT_LEASH', reply });
    }
  });
};

const resetSession = (): void => {
  cancelActiveRecording();
  stopSpeaking();
  noticeText = '';
  replyMode = 'manual';
  leashMode = 'ready';
  dispatch({ type: 'START_OVER' });
};

const render = (): void => {
  const shell = el('main', 'app-shell');
  const brand = el('header', 'brand-bar');
  brand.appendChild(el('span', 'brand-name', 'PhantomAunt'));
  if (state.screen !== 'pickCaller') {
    brand.appendChild(makeButton('Start over', 'btn btn-secondary btn-inline', resetSession));
  }
  shell.appendChild(brand);

  const speechOk = isSpeechSupported();

  switch (state.screen) {
    case 'pickCaller':
      shell.appendChild(
        renderHomeScreen({
          onPickCaller: (callerType) => {
            loadQuestionFor(callerType, 0, false);
          },
        }),
      );
      break;

    case 'question':
      if (state.question) {
        const currentQuestion = state.question;
        shell.appendChild(
          renderQuestionScreen({
            question: currentQuestion,
            privacyAccepted: state.privacyAccepted,
            loadingQuestion,
            speechSupported: speechOk,
            onReadAloud: () => {
              speakText(currentQuestion.question);
            },
            onChangeQuestion: () => {
              if (state.callerType) {
                loadQuestionFor(state.callerType, state.fallbackIndex, true);
              }
            },
            onAcceptAndRecord: () => {
              if (!state.privacyAccepted) {
                dispatch({ type: 'ACCEPT_PRIVACY' });
              }
              beginReplyRecording();
            },
            onUseButtonsOnly: () => {
              noticeText = '';
              replyMode = 'manual';
              dispatch({ type: 'START_REPLY' });
            },
            onBack: () => {
              stopSpeaking();
              dispatch({ type: 'GO_BACK' });
            },
          }),
        );
      }
      break;

    case 'reply':
      shell.appendChild(
        renderReplyScreen({
          mode: replyMode,
          secondsLeft,
          noticeText,
          onStopRecording: () => {
            activeRecording?.stop();
          },
          onPickLabel: (label: ReplyLabel) => {
            cancelActiveRecording();
            dispatch({ type: 'SUBMIT_REPLY', reply: { label, quote: '' } });
          },
          onBack: () => {
            cancelActiveRecording();
            noticeText = '';
            replyMode = 'manual';
            dispatch({ type: 'GO_BACK' });
          },
        }),
      );
      break;

    case 'result':
      shell.appendChild(
        renderResultScreen({
          level: state.level,
          quote: state.lastQuote,
          leashAttempted: state.leashAttempted,
          speechSupported: speechOk,
          onRepeatWarning: () => {
            speakResultOnce(state);
          },
          onStartLeash: () => {
            noticeText = '';
            leashMode = 'ready';
            dispatch({ type: 'START_LEASH' });
          },
          onCorrectLabel: (label: ReplyLabel) => {
            dispatch({ type: 'CORRECT_REPLY', label });
          },
          onStartOver: resetSession,
        }),
      );
      break;

    case 'leash':
      shell.appendChild(
        renderLeashScreen({
          mode: leashMode,
          secondsLeft,
          noticeText,
          speechSupported: speechOk,
          onReadAloud: () => {
            speakText(LEASH_CALLBACK_LINE);
          },
          onStartRecording: beginLeashRecording,
          onStopRecording: () => {
            activeRecording?.stop();
          },
          onPickLabel: (label: LeashLabel) => {
            cancelActiveRecording();
            dispatch({ type: 'SUBMIT_LEASH', reply: { label, quote: '' } });
          },
          onBack: () => {
            cancelActiveRecording();
            stopSpeaking();
            noticeText = '';
            leashMode = 'ready';
            dispatch({ type: 'GO_BACK' });
          },
        }),
      );
      break;
  }

  root.replaceChildren(shell);
};

render();
