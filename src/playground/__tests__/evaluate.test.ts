import { afterEach, describe, expect, it } from '@jest/globals';
import {
  canEvalCode,
  evalExpr,
  evalTemplate,
  resetCodeEvalProbe,
} from '../evaluate';

const scope = {
  state: { users: [{ name: 'Ann' }], n: 2 },
  item: { title: 'T' },
  index: 3,
};

describe('evaluate', () => {
  afterEach(() => resetCodeEvalProbe());

  it('returns the raw value for an exact template', () => {
    expect(evalTemplate('{{ state.users }}', scope)).toEqual({
      value: scope.state.users,
    });
    expect(evalTemplate('{{ state.n + 1 }}', scope)).toEqual({ value: 3 });
  });

  it('interpolates mixed text', () => {
    expect(
      evalTemplate('Hi {{state.users[0].name}} #{{index}}', scope)
    ).toEqual({
      value: 'Hi Ann #3',
    });
  });

  it('reports errors instead of throwing', () => {
    expect('error' in evalExpr('state.nope.deep', scope)).toBe(true);
    expect('error' in evalExpr('(', scope)).toBe(true);
    expect('error' in evalTemplate('a {{ ( }}', scope)).toBe(true);
  });

  it('falls back to path resolution when Function is unavailable', () => {
    const Original = globalThis.Function;

    (globalThis as any).Function = function () {
      throw new Error('blocked');
    };
    try {
      resetCodeEvalProbe();
      expect(canEvalCode()).toBe(false);
      expect(evalExpr('state.users[0].name', scope)).toEqual({ value: 'Ann' });
      expect(evalExpr("state['n']", scope)).toEqual({ value: 2 });
      expect(evalExpr('state.missing.x', scope)).toEqual({ value: undefined });
      expect('error' in evalExpr('state.n + 1', scope)).toBe(true);
    } finally {
      (globalThis as any).Function = Original;
    }
  });
});

describe('curly quotes', () => {
  it('evaluates expressions typed with smart punctuation', () => {
    expect(
      evalExpr('state.a === \u201Cx\u201D', { state: { a: 'x' } })
    ).toEqual({ value: true });
  });
});
