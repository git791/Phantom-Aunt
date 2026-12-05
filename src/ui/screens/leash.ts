import { LEASH_CALLBACK_LINE } from '../../data/fallbackQuestions';
import type { LeashLabel } from '../../domain/types';
import { el, makeButton } from '../render';

export interface LeashScreenProps {
  mode: 'ready' | 'recording' | 'analyzing' | 'manual';
  secondsLeft: number;
  noticeText: string;
  speechSupported: boolean;
  onReadAloud: () => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onPickLabel: (label: LeashLabel) => void;
  onBack: () => void;
}

const LEASH_BUTTONS: ReadonlyArray<{ label: LeashLabel; text: string }> = [
  { label: 'lets_go', text: 'They let me go' },
  { label: 'holds_on', text: 'They would not let me hang up' },
  { label: 'unclear', text: 'I am not sure' },
];

export const renderLeashScreen = (props: LeashScreenProps): HTMLElement => {
  const screen = el('section', 'screen');
  screen.appendChild(el('h1', undefined, 'Say this:'));

  const card = el('div', 'card');
  card.appendChild(el('p', 'question-text', LEASH_CALLBACK_LINE));
  if (props.speechSupported) {
    card.appendChild(
      makeButton('Read aloud', 'btn btn-secondary btn-inline', props.onReadAloud, 'speaker'),
    );
  }
  screen.appendChild(card);

  if (props.mode === 'recording') {
    const status = el(
      'div',
      'status-banner',
      `Listening… ${String(props.secondsLeft)} seconds left`,
    );
    status.setAttribute('aria-live', 'polite');
    screen.appendChild(status);
    screen.appendChild(
      makeButton('Stop recording', 'btn btn-primary', props.onStopRecording, 'stop'),
    );
  } else if (props.mode === 'analyzing') {
    const status = el('div', 'status-banner', 'Checking reaction…');
    status.setAttribute('aria-live', 'polite');
    screen.appendChild(status);
  } else {
    if (props.noticeText) {
      const warn = el('div', 'status-banner status-banner--warn', props.noticeText);
      warn.setAttribute('aria-live', 'polite');
      screen.appendChild(warn);
    }
    screen.appendChild(
      makeButton('Record their reaction', 'btn btn-primary', props.onStartRecording, 'mic'),
    );
  }

  const list = el('div', 'stack');
  for (const item of LEASH_BUTTONS) {
    const btn = makeButton(item.text, 'btn btn-choice', () => {
      props.onPickLabel(item.label);
    });
    if (props.mode === 'analyzing') {
      btn.disabled = true;
    }
    list.appendChild(btn);
  }
  screen.appendChild(list);
  screen.appendChild(makeButton('Back', 'btn btn-secondary', props.onBack));

  return screen;
};
