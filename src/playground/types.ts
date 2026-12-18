export type Json =
  string | number | boolean | null | Json[] | { [key: string]: Json };

export type Mode = 'edit' | 'play';

/** A string that may contain `{{ expression }}` templates. */
export type Expr = string;

export type Action =
  | { type: 'setState'; key: string; value: Expr | Json }
  | { type: 'toggle'; key: string }
  | { type: 'push'; key: string; item: Expr | Json }
  | { type: 'remove'; key: string; index: Expr }
  | {
      type: 'fetch';
      url: Expr;
      method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
      headers?: Record<string, Expr>;
      body?: Expr | Json;
      saveTo?: string;
      onSuccess?: Action[];
      onError?: Action[];
    }
  | { type: 'toast'; message: Expr }
  | { type: 'navigate'; screenId: string }
  | { type: 'run'; code: string };

export type ExprValue = { $expr: string };
export type ActionsValue = { $actions: Action[] };
export type PropValue = Json | ExprValue | ActionsValue;

export type PlaygroundNode = {
  id: string;
  /** Component name, e.g. `Button`. */
  type: string;
  props: Record<string, PropValue>;
  children: PlaygroundNode[];
  /** Array expression; the node itself renders once per item (`item`, `index` in scope). */
  repeat?: Expr;
};

export type Screen = {
  id: string;
  name: string;
  root: PlaygroundNode[];
  onLoad?: Action[];
};

export type PlaygroundDoc = {
  screens: Screen[];
  activeScreenId: string;
  state: Record<string, Json>;
};

export const isExprValue = (value: unknown): value is ExprValue =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as ExprValue).$expr === 'string';

export const isActionsValue = (value: unknown): value is ActionsValue =>
  typeof value === 'object' &&
  value !== null &&
  Array.isArray((value as ActionsValue).$actions);
