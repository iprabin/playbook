import { normalizeQuotes } from '../../jsonValue';
import type { Action, Json } from '../types';

export const ACTION_TYPES = [
  'setState',
  'toggle',
  'push',
  'remove',
  'fetch',
  'toast',
  'navigate',
  'run',
] as const satisfies readonly Action['type'][];

export const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

export const newAction = (type: Action['type'], firstScreenId = ''): Action => {
  switch (type) {
    case 'setState':
      return { type, key: '', value: '' };
    case 'toggle':
      return { type, key: '' };
    case 'push':
      return { type, key: '', item: '' };
    case 'remove':
      return { type, key: '', index: '{{ index }}' };
    case 'fetch':
      return { type, url: '', method: 'GET' };
    case 'toast':
      return { type, message: '' };
    case 'navigate':
      return { type, screenId: firstScreenId };
    case 'run':
      return { type, code: '' };
  }
};

export const replaceAt = <T>(list: T[], index: number, item: T) =>
  list.map((entry, i) => (i === index ? item : entry));

export const removeAt = <T>(list: T[], index: number) =>
  list.filter((_, i) => i !== index);

/** Swaps with the neighbour at `index + delta`; out of range returns the same list. */
export const moveAt = <T>(list: T[], index: number, delta: -1 | 1) => {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target] as T, next[index] as T];
  return next;
};

/** Action value as editable text: strings verbatim (templates), everything else JSON. */
export const valueToText = (value: Json | undefined) =>
  value === undefined
    ? ''
    : typeof value === 'string'
      ? value
      : JSON.stringify(value);

/** Text that parses as JSON (number, object, ...) becomes that value, else a template string. */
export const textToValue = (text: string): Json => {
  try {
    return JSON.parse(normalizeQuotes(text)) as Json;
  } catch {
    return text;
  }
};
