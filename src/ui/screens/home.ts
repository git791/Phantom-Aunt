import type { CallerType } from '../../domain/types';
import { el, makeButton, type IconName } from '../render';

export interface HomeActions {
  onPickCaller: (callerType: CallerType) => void;
}

const CALLER_OPTIONS: ReadonlyArray<{ type: CallerType; label: string; icon: IconName }> = [
  { type: 'family', label: 'Family member', icon: 'family' },
  { type: 'police', label: 'Police', icon: 'police' },
  { type: 'bank', label: 'Bank', icon: 'bank' },
];

export const renderHomeScreen = (actions: HomeActions): HTMLElement => {
  const screen = el('section', 'screen');
  screen.appendChild(el('h1', undefined, 'Who is calling you?'));

  const list = el('div', 'stack');
  for (const opt of CALLER_OPTIONS) {
    list.appendChild(
      makeButton(
        opt.label,
        'btn btn-choice',
        () => {
          actions.onPickCaller(opt.type);
        },
        opt.icon,
      ),
    );
  }
  screen.appendChild(list);

  const helpline = el('a', 'link-helpline', 'Need help now? Call 1930');
  helpline.href = 'tel:1930';
  screen.appendChild(helpline);

  return screen;
};
