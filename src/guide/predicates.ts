import {
  isActionsValue,
  isExprValue,
  type Json,
  type Mode,
  type PlaygroundDoc,
  type PlaygroundNode,
  type PropValue,
} from '../playground/types';

/** What a step may look at. */
export type LessonView = {
  doc: PlaygroundDoc;
  selectedId: string | null;
  mode: Mode;
};

const flatten = (nodes: PlaygroundNode[]): PlaygroundNode[] =>
  nodes.flatMap((n) => [n, ...flatten(n.children)]);

/** Starter nodes in order; lessons address them by position so no ids are stored. */
export const nodeAt = (view: LessonView, index: number) => {
  const screen = view.doc.screens.find((s) => s.id === view.doc.activeScreenId);
  return screen ? flatten(screen.root)[index] : undefined;
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** True when the value is an expression, or a `{{ }}` template, that reads `path` (e.g. `state.name`). */
export const reads = (value: PropValue | undefined, path: string) => {
  const source = isExprValue(value)
    ? value.$expr
    : typeof value === 'string' && value.includes('{{')
      ? value
      : '';
  return new RegExp(
    `\\b${escape(path).replace(/\\\./g, '\\s*\\.\\s*')}\\b`
  ).test(source);
};

/** True when `prop` holds a setState action on `key` (and, if given, a value matching `valuePart`). */
export const setsState = (
  node: PlaygroundNode | undefined,
  prop: string,
  key: string,
  valuePart?: RegExp | string
) => {
  const value = node?.props[prop];
  return (
    isActionsValue(value) &&
    value.$actions.some(
      (a) =>
        a.type === 'setState' &&
        a.key === key &&
        (!valuePart || String(a.value).match(valuePart) !== null)
    )
  );
};

export const stateOf = (view: LessonView, key: string): Json | undefined =>
  view.doc.state[key];

export const isSelected = (view: LessonView, index: number) =>
  !!view.selectedId && nodeAt(view, index)?.id === view.selectedId;
