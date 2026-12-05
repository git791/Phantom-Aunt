import type { Question } from '../../domain/types';
import { el, makeButton } from '../render';

export interface QuestionScreenProps {
  question: Question;
  privacyAccepted: boolean;
  loadingQuestion: boolean;
  speechSupported: boolean;
  onReadAloud: () => void;
  onChangeQuestion: () => void;
  onAcceptAndRecord: () => void;
  onUseButtonsOnly: () => void;
  onBack: () => void;
}

export const renderQuestionScreen = (props: QuestionScreenProps): HTMLElement => {
  const screen = el('section', 'screen');
  screen.appendChild(el('h1', undefined, 'Ask them this:'));

  const card = el('div', 'card');
  const questionEl = el(
    'p',
    'question-text',
    props.loadingQuestion ? 'Getting a question…' : props.question.question,
  );
  card.appendChild(questionEl);

  const tools = el('div', 'row-actions');
  if (props.speechSupported) {
    tools.appendChild(
      makeButton('Read aloud', 'btn btn-secondary btn-inline', props.onReadAloud, 'speaker'),
    );
  }
  tools.appendChild(
    makeButton(
      'I know this name',
      'btn btn-secondary btn-inline',
      props.onChangeQuestion,
      'refresh',
    ),
  );
  card.appendChild(tools);
  screen.appendChild(card);

  if (!props.privacyAccepted) {
    const notice = el('div', 'card');
    notice.appendChild(
      el(
        'p',
        'helper-text',
        "Your recording is sent to Google's AI to be checked. On the free service Google may use it to improve its products. Do not say real account or ID numbers.",
      ),
    );
    const actions = el('div', 'stack');
    actions.appendChild(makeButton('Record', 'btn btn-primary', props.onAcceptAndRecord, 'mic'));
    actions.appendChild(
      makeButton('Use buttons only', 'btn btn-secondary', props.onUseButtonsOnly),
    );
    notice.appendChild(actions);
    screen.appendChild(notice);
  } else {
    const actions = el('div', 'stack');
    actions.appendChild(
      makeButton('Record their reply', 'btn btn-primary', props.onAcceptAndRecord, 'mic'),
    );
    actions.appendChild(
      makeButton('Use buttons only', 'btn btn-secondary', props.onUseButtonsOnly),
    );
    screen.appendChild(actions);
  }

  screen.appendChild(makeButton('Back', 'btn btn-secondary', props.onBack));

  return screen;
};
