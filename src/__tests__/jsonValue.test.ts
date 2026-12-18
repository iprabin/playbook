import { describe, expect, it } from '@jest/globals';
import { createElement } from 'react';
import {
  closeUpdate,
  controlledUpdate,
  isJsonSafe,
  parseJson,
  splitOverrides,
  summarizeArgs,
} from '../jsonValue';

describe('jsonValue', () => {
  it('maps close callbacks to the visibility prop set to false', () => {
    const names = (...n: string[]) => new Set(n);
    for (const handler of ['onDismiss', 'onClose', 'onRequestClose'])
      expect(closeUpdate(handler, names('title', 'isOpen'))).toEqual([
        'isOpen',
        false,
      ]);
    expect(closeUpdate('onDismiss', names('title'))).toBeUndefined();
    expect(closeUpdate('onPress', names('visible'))).toBeUndefined();
  });

  it('parses valid json, treats empty as unset and reports errors', () => {
    expect(parseJson('{"a":1}')).toEqual({ ok: true, value: { a: 1 } });
    expect(parseJson(' ')).toEqual({ ok: true, value: undefined });
    expect(parseJson('{').ok).toBe(false);
  });

  it('splits json-safe overrides from elements and functions', () => {
    const element = createElement('div');
    const { editable, fixed } = splitOverrides({
      data: [{ a: 1 }],
      trigger: element,
      onValueChange: () => {},
      nested: [{ el: element }],
    });
    expect(Object.keys(editable)).toEqual(['data']);
    expect(Object.keys(fixed)).toEqual(['trigger', 'onValueChange', 'nested']);
    expect(isJsonSafe({ a: [1, 'x', null, true] })).toBe(true);
  });

  it('names synthetic events and prints primitives as-is', () => {
    const event = {
      _type: 'responderRelease',
      nativeEvent: { locationX: 3.4, locationY: 9 },
    };
    expect(summarizeArgs([event])).toBe('PressEvent { x: 3, y: 9 }');
    expect(summarizeArgs(['a', 2, true, { k: 1 }])).toBe('a, 2, true, {"k":1}');
  });

  it('summarizes circular, function and long args safely', () => {
    const circular: Record<string, unknown> = { fn: () => {} };
    circular.self = circular;
    expect(summarizeArgs([circular])).toContain('[circular]');
    expect(summarizeArgs(['x'.repeat(200)]).length).toBeLessThan(90);
  });

  it('normalizes smart quotes before parsing', () => {
    expect(parseJson('{\u201Ca\u201D: \u201Cb\u201D}')).toEqual({
      ok: true,
      value: { a: 'b' },
    });
  });

  it('maps handlers to declared controlled props only', () => {
    const names = new Set(['value', 'visible', 'index']);
    expect(controlledUpdate('onValueChange', [true], names)).toEqual([
      'value',
      true,
    ]);
    expect(controlledUpdate('onIndexChange', [2], names)).toEqual(['index', 2]);
    expect(controlledUpdate('onClose', [], names)).toEqual(['visible', false]);
    expect(controlledUpdate('onSelect', ['x'], names)).toEqual(['value', 'x']);
    expect(controlledUpdate('onChange', [() => {}], names)).toBeUndefined();
    expect(controlledUpdate('onTextChange', ['x'], names)).toBeUndefined();
  });
});
