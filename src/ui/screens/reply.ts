import type { ReplyLabel } from '../../domain/types';
import { el, makeButton } from '../render';

export interface ReplyScreenProps {
  mode: 'recording' | 'analyzing' | 'manual';
  secondsLeft: number;
  noticeText: string;
  onStopRecording: () => void;
  onPickLabel: (label: ReplyLabel) => void;
  onBack: () => void;
}

export const MANUAL_REPLY_BUTTONS: ReadonlyArray<{ label: ReplyLabel; text: string }> = [
  { label: 'confirmed', text: 'They agreed' },
  { label: 'denied', text: 'They said no' },
  { label: 'evaded', text: 'They dodged or changed the subject' },
  { label: 'pressured', text: 'They got angry or threatened me' },
  { label: 'unclear', text: 'I am not sure' },
];

export const renderReplyScreen = (props: ReplyScreenProps): HTMLElement => {
  const screen = el('section', 'screen');
  screen.appendChild(el('h1', undefined, 'What did they say?'));

  const status = el('div', 'status-banner');
  status.setAttribute('aria-live', 'polite');

  if (props.mode === 'recording') {
    status.textContent = `Listening… ${String(props.secondsLeft)} seconds left`;
    screen.appendChild(status);
    screen.appendChild(
      makeButton('Stop recording', 'btn btn-primary', props.onStopRecording, 'stop'),
    );
  } else if (props.mode === 'analyzing') {
    status.textContent = 'Checking reply…';
    screen.appendChild(status);
  } else if (props.noticeText) {
    status.className = 'status-banner status-banner--warn';
    status.textContent = props.noticeText;
    screen.appendChild(status);
  }

  const list = el('div', 'stack');
  for (const item of MANUAL_REPLY_BUTTONS) {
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
