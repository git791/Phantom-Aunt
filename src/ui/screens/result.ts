import type { Level, ReplyLabel } from '../../domain/types';
import { VERDICT_COPY } from '../../domain/verdict';
import { createIcon, el, makeButton, type IconName } from '../render';
import { MANUAL_REPLY_BUTTONS } from './reply';

export interface ResultScreenProps {
  level: Level;
  quote: string;
  leashAttempted: boolean;
  speechSupported: boolean;
  onRepeatWarning: () => void;
  onStartLeash: () => void;
  onCorrectLabel: (label: ReplyLabel) => void;
  onStartOver: () => void;
}

const LEVEL_ICON: Record<Level, IconName> = {
  caught: 'alert',
  danger: 'alert',
  suspicious: 'warn',
  verify: 'info',
};

export const renderResultScreen = (props: ResultScreenProps): HTMLElement => {
  const screen = el('section', 'screen');
  const copy = VERDICT_COPY[props.level];

  const card = el('div', `card verdict-card verdict-card--${props.level}`);
  card.setAttribute('role', 'alert');

  const header = el('div', 'verdict-header');
  header.appendChild(createIcon(LEVEL_ICON[props.level]));
  const heading = el('h1', 'verdict-headline', copy.headline);
  header.appendChild(heading);
  card.appendChild(header);

  card.appendChild(el('p', 'verdict-action', copy.action));

  if (props.quote.trim().length > 0) {
    const quoteBox = el('div', 'quote-box');
    quoteBox.appendChild(el('span', 'helper-text', 'Caller said: '));
    quoteBox.appendChild(el('strong', undefined, `"${props.quote}"`));
    card.appendChild(quoteBox);
  }

  if (props.speechSupported) {
    card.appendChild(
      makeButton(
        'Repeat warning',
        'btn btn-secondary btn-inline',
        props.onRepeatWarning,
        'speaker',
      ),
    );
  }
  screen.appendChild(card);

  const callBtn = el('a', 'btn btn-primary');
  callBtn.href = 'tel:1930';
  callBtn.appendChild(createIcon('phone'));
  callBtn.appendChild(el('span', undefined, 'Call 1930'));
  screen.appendChild(callBtn);

  const secondary = el('div', 'stack');
  if (!props.leashAttempted) {
    secondary.appendChild(
      makeButton('Try the callback test', 'btn btn-secondary', props.onStartLeash),
    );
  }
  secondary.appendChild(makeButton('Start over', 'btn btn-secondary', props.onStartOver));
  screen.appendChild(secondary);

  const details = el('details', 'correction-details');
  details.appendChild(el('summary', undefined, 'Wrong label? Tap what they actually said'));
  const corrList = el('div', 'stack');
  for (const item of MANUAL_REPLY_BUTTONS) {
    corrList.appendChild(
      makeButton(item.text, 'btn btn-secondary', () => {
        props.onCorrectLabel(item.label);
      }),
    );
  }
  details.appendChild(corrList);
  screen.appendChild(details);

  return screen;
};
