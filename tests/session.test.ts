import { describe, expect, it } from 'vitest';
import { initialState, reduce } from '../src/domain/session';

const sampleQuestion = {
  question: 'Did Meena aunty reach your place?',
  inventedDetail: 'Meena aunty',
};

describe('session reducer', () => {
  it('follows the step order and resets on START_OVER', () => {
    let state = initialState();
    expect(state.screen).toBe('pickCaller');
    expect(state.level).toBe('verify');

    state = reduce(state, {
      type: 'PICK_CALLER',
      callerType: 'family',
      question: sampleQuestion,
    });
    expect(state.screen).toBe('question');
    expect(state.callerType).toBe('family');

    state = reduce(state, { type: 'START_REPLY' });
    expect(state.screen).toBe('reply');

    state = reduce(state, {
      type: 'SUBMIT_REPLY',
      reply: { label: 'evaded', quote: 'Never mind that' },
    });
    expect(state.screen).toBe('result');
    expect(state.level).toBe('suspicious');

    state = reduce(state, { type: 'START_LEASH' });
    expect(state.screen).toBe('leash');

    state = reduce(state, {
      type: 'SUBMIT_LEASH',
      reply: { label: 'holds_on', quote: 'Do not hang up' },
    });
    expect(state.screen).toBe('result');
    expect(state.level).toBe('danger');
    expect(state.leashAttempted).toBe(true);

    state = reduce(state, { type: 'START_OVER' });
    expect(state).toEqual(initialState());
  });

  it('never lowers risk when correcting a label or finishing LeashCheck with lets_go', () => {
    let state = initialState();
    state = reduce(state, {
      type: 'PICK_CALLER',
      callerType: 'bank',
      question: sampleQuestion,
    });
    state = reduce(state, {
      type: 'SUBMIT_REPLY',
      reply: { label: 'confirmed', quote: 'Yes' },
    });
    expect(state.level).toBe('caught');

    state = reduce(state, { type: 'CORRECT_REPLY', label: 'denied' });
    expect(state.level).toBe('caught');

    state = reduce(state, {
      type: 'SUBMIT_LEASH',
      reply: { label: 'lets_go', quote: 'Okay' },
    });
    expect(state.level).toBe('caught');
  });

  it('supports GO_BACK without lowering risk level', () => {
    let state = initialState();
    state = reduce(state, {
      type: 'PICK_CALLER',
      callerType: 'family',
      question: sampleQuestion,
    });
    state = reduce(state, { type: 'START_REPLY' });
    state = reduce(state, { type: 'GO_BACK' });
    expect(state.screen).toBe('question');

    state = reduce(state, {
      type: 'SUBMIT_REPLY',
      reply: { label: 'pressured', quote: 'Pay now' },
    });
    state = reduce(state, { type: 'START_LEASH' });
    state = reduce(state, { type: 'GO_BACK' });
    expect(state.screen).toBe('result');
    expect(state.level).toBe('danger');
  });
});
