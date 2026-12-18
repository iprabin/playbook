/* eslint-disable no-new-func -- evaluating user code is the point; guarded by canEvalCode. */
/** Expression and `{{ }}` template evaluation. Never throws: returns `{ value } | { error }`. */

import { normalizeQuotes } from '../jsonValue';

export type Scope = {
  state?: unknown;
  item?: unknown;
  index?: number;
  response?: unknown;
  event?: unknown;
};

export type EvalResult = { value: unknown } | { error: string };

const NAMES = ['state', 'item', 'index', 'response', 'event'] as const;
const TEMPLATE = /\{\{([\s\S]*?)\}\}/g;

let codeEval: boolean | undefined;

/** False when this runtime forbids `new Function`; expressions then only support paths. */
export const canEvalCode = () => {
  if (codeEval === undefined) {
    try {
      codeEval = new Function('return 1')() === 1;
    } catch {
      codeEval = false;
    }
  }
  return codeEval;
};

/** Forget the cached `canEvalCode` probe (tests). */
export const resetCodeEvalProbe = () => {
  codeEval = undefined;
  compiled.clear();
};

const compiled = new Map<string, (...args: unknown[]) => unknown>();

const compile = (expr: string) => {
  let fn = compiled.get(expr);
  if (!fn) {
    fn = new Function(...NAMES, `"use strict"; return (${expr}\n);`) as (
      ...args: unknown[]
    ) => unknown;
    compiled.set(expr, fn);
  }
  return fn;
};

const PATH_TOKEN =
  /([A-Za-z_$][\w$]*)|\.([A-Za-z_$][\w$]*)|\[\s*(?:(\d+)|"([^"]*)"|'([^']*)')\s*\]/y;

/** Fallback: `state.users[0].name`. Missing links yield undefined like `?.`. */
const resolvePath = (expr: string, scope: Scope): unknown => {
  const text = expr.trim();
  let position = 0;
  let current: unknown;
  while (position < text.length) {
    PATH_TOKEN.lastIndex = position;
    const match = PATH_TOKEN.exec(text);
    const key = match?.slice(1).find((part) => part !== undefined);
    if (!match || key === undefined || (position === 0 && !match[1]))
      throw new Error(
        `Unsupported expression without code evaluation: ${text}`
      );
    current =
      position === 0
        ? (scope as Record<string, unknown>)[key]
        : (current as Record<string, unknown> | null | undefined)?.[key];
    position = PATH_TOKEN.lastIndex;
  }
  return current;
};

const message = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/** Evaluates one JS expression (no braces). */
export const evalExpr = (raw: string, scope: Scope): EvalResult => {
  const expr = normalizeQuotes(raw);
  try {
    if (!canEvalCode()) return { value: resolvePath(expr, scope) };
    return { value: compile(expr)(...NAMES.map((name) => scope[name])) };
  } catch (error) {
    return { error: message(error) };
  }
};

const stringify = (value: unknown) => {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'object') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

/** Exactly `{{ expr }}` returns the raw value; mixed text interpolates to a string. */
export const evalTemplate = (text: string, scope: Scope): EvalResult => {
  const matches = [...text.matchAll(TEMPLATE)];
  const [only] = matches;
  if (only && matches.length === 1 && only[0] === text.trim())
    return evalExpr(only[1] as string, scope);
  let error: string | undefined;
  const value = text.replace(TEMPLATE, (_all, expr: string) => {
    const result = evalExpr(expr, scope);
    if ('error' in result) {
      error ??= result.error;
      return '';
    }
    return stringify(result.value);
  });
  return error === undefined ? { value } : { error };
};

/** `$expr` values: a template when it has `{{ }}`, otherwise a bare expression. */
export const evalPropExpr = (text: string, scope: Scope): EvalResult =>
  text.includes('{{') ? evalTemplate(text, scope) : evalExpr(text, scope);

const unwrap = (result: EvalResult) => {
  if ('error' in result) throw new Error(result.error);
  return result.value;
};

/** Throwing variant for actions (errors are caught per action): templates strings, recurses JSON. */
export const templateValue = (value: unknown, scope: Scope): unknown => {
  if (typeof value === 'string') return unwrap(evalTemplate(value, scope));
  if (Array.isArray(value)) return value.map((v) => templateValue(v, scope));
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, templateValue(v, scope)])
    );
  return value;
};
