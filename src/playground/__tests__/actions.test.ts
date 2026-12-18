import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { runActions, type ActionContext } from '../actions';
import type { Json } from '../types';

let state: Record<string, Json>;
const toast = jest.fn();
const onError = jest.fn();
const mockFetch = jest.fn<typeof fetch>();

const ctx = (): ActionContext => ({
  getState: () => state,
  setState: (key, value) => {
    state = { ...state, [key]: value };
  },
  toast,
  navigate: jest.fn(),
  fetch: mockFetch,
  scope: {},
  onError,
});

const reply = (body: string, status = 200) =>
  ({ ok: status < 400, status, text: async () => body }) as Response;

describe('runActions', () => {
  beforeEach(() => {
    state = { n: 1, list: [1, 2] };
    jest.clearAllMocks();
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('setState, toggle, push, remove run in order', async () => {
    await runActions(
      [
        { type: 'setState', key: 'n', value: '{{ state.n + 1 }}' },
        { type: 'toggle', key: 'on' },
        { type: 'push', key: 'list', item: 3 },
        { type: 'remove', key: 'list', index: '0' },
        { type: 'toast', message: 'n={{state.n}}' },
      ],
      ctx()
    );
    expect(state).toEqual({ n: 2, on: true, list: [2, 3] });
    expect(toast).toHaveBeenCalledWith('n=2');
  });

  it('fetch saves JSON to state and runs onSuccess with response', async () => {
    mockFetch.mockResolvedValue(reply('{"a":1}'));
    await runActions(
      [
        {
          type: 'fetch',
          url: 'https://x.test/{{state.n}}',
          method: 'GET',
          saveTo: 'data',
          onSuccess: [{ type: 'toast', message: 'status {{response.status}}' }],
        },
      ],
      ctx()
    );
    expect(mockFetch).toHaveBeenCalledWith(
      'https://x.test/1',
      expect.objectContaining({ method: 'GET' })
    );
    expect(state.data).toEqual({ a: 1 });
    expect(toast).toHaveBeenCalledWith('status 200');
  });

  it('fetch failures run onError, or report when none', async () => {
    mockFetch.mockResolvedValue(reply('nope', 500));
    await runActions(
      [
        {
          type: 'fetch',
          url: 'u',
          method: 'GET',
          onError: [{ type: 'toast', message: '{{response.error}}' }],
        },
      ],
      ctx()
    );
    expect(toast).toHaveBeenCalledWith('HTTP 500');
    mockFetch.mockRejectedValue(new Error('offline'));
    await runActions([{ type: 'fetch', url: 'u', method: 'GET' }], ctx());
    expect(onError).toHaveBeenCalledWith('offline', expect.anything());
  });

  it('run executes custom code; a throwing action does not stop later ones', async () => {
    await runActions(
      [
        { type: 'run', code: 'throw new Error("boom")' },
        {
          type: 'run',
          code: 'setState("v", state.n * 10); toast("ok"); await Promise.resolve();',
        },
      ],
      ctx()
    );
    expect(onError).toHaveBeenCalledWith('boom', expect.anything());
    expect(state.v).toBe(10);
    expect(toast).toHaveBeenCalledWith('ok');
  });
});
