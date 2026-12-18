/* eslint-disable no-new-func -- evaluating user code is the point; guarded by canEvalCode. */
import { normalizeQuotes } from '../jsonValue';
import { canEvalCode, templateValue, type Scope } from './evaluate';
import type { Action, Json } from './types';

export type ActionContext = {
  getState: () => Record<string, Json>;
  setState: (key: string, value: Json) => void;
  toast: (message: string) => void;
  navigate: (screenId: string) => void;
  fetch: typeof fetch;
  /** item / index / response / event; `state` is always read fresh. */
  scope: Omit<Scope, 'state'>;
  onError?: (message: string, action: Action) => void;
};

const text = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const scopeOf = (ctx: ActionContext): Scope => ({
  ...ctx.scope,
  state: ctx.getState(),
});

const readResponse = async (res: Response) => {
  const raw = await res.text();
  try {
    return JSON.parse(raw) as Json;
  } catch {
    return raw;
  }
};

const runFetch = async (
  action: Extract<Action, { type: 'fetch' }>,
  ctx: ActionContext
) => {
  const scope = scopeOf(ctx);
  const url = String(templateValue(action.url, scope));
  const headers = templateValue(action.headers ?? {}, scope) as Record<
    string,
    string
  >;
  let body =
    action.body === undefined ? undefined : templateValue(action.body, scope);
  if (body !== undefined && typeof body !== 'string') {
    body = JSON.stringify(body);
    headers['Content-Type'] ??= 'application/json';
  }
  let response: Json;
  let failed: string | undefined;
  try {
    const res = await ctx.fetch(url, {
      method: action.method,
      headers,
      body: body as string | undefined,
    });
    const data = await readResponse(res);
    response = { status: res.status, ok: res.ok, data };
    if (res.ok) {
      if (action.saveTo) ctx.setState(action.saveTo, data);
    } else {
      failed = `HTTP ${res.status}`;
      response = { ...response, error: failed };
    }
  } catch (error) {
    failed = text(error);
    response = { status: 0, ok: false, error: failed };
  }
  const next = { ...ctx, scope: { ...ctx.scope, response } };
  if (failed === undefined) await runActions(action.onSuccess ?? [], next);
  else if (action.onError) await runActions(action.onError, next);
  else throw new Error(failed);
};

const runCode = async (code: string, ctx: ActionContext) => {
  if (!canEvalCode()) throw new Error('Custom code is not supported here');
  const fn = new Function(
    'state',
    'setState',
    'fetch',
    'toast',
    'navigate',
    'event',
    `"use strict"; return (async () => {\n${normalizeQuotes(code)}\n})();`
  );
  await fn(
    ctx.getState(),
    ctx.setState,
    ctx.fetch,
    ctx.toast,
    ctx.navigate,
    ctx.scope.event
  );
};

const runOne = async (action: Action, ctx: ActionContext) => {
  const scope = scopeOf(ctx);
  switch (action.type) {
    case 'setState':
      return ctx.setState(
        action.key,
        templateValue(action.value, scope) as Json
      );
    case 'toggle':
      return ctx.setState(action.key, !ctx.getState()[action.key]);
    case 'push': {
      const list = ctx.getState()[action.key];
      const item = templateValue(action.item, scope) as Json;
      return ctx.setState(action.key, [
        ...(Array.isArray(list) ? list : []),
        item,
      ]);
    }
    case 'remove': {
      const list = ctx.getState()[action.key];
      const at = Number(templateValue(action.index, scope));
      if (Array.isArray(list))
        ctx.setState(
          action.key,
          list.filter((_, i) => i !== at)
        );
      return;
    }
    case 'fetch':
      return runFetch(action, ctx);
    case 'toast':
      return ctx.toast(String(templateValue(action.message, scope)));
    case 'navigate':
      return ctx.navigate(action.screenId);
    case 'run':
      return runCode(action.code, ctx);
  }
};

/** Runs actions in order. Each failure is reported via `ctx.onError` and never thrown. */
export const runActions = async (actions: Action[], ctx: ActionContext) => {
  for (const action of actions) {
    try {
      await runOne(action, ctx);
    } catch (error) {
      console.warn(`[playground] ${action.type} failed:`, text(error));
      ctx.onError?.(text(error), action);
    }
  }
};
