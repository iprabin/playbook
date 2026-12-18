import { useCallback, useMemo, useState } from 'react';
import {
  controlledUpdate,
  isLoggedAction,
  isNoisyAction,
  summarizeArgs,
} from './jsonValue';
import type { ComponentMeta } from './types';

const MAX_ENTRIES = 20;

export type ActionEntry = {
  id: number;
  name: string;
  args: string;
  noisy: boolean;
};

let nextId = 0;

/**
 * Action handlers for every logged function prop, plus the newest-first call log.
 * A handler also writes its first argument back to the matching controlled prop.
 */
export const useActionLog = (
  meta: ComponentMeta,
  fixed: Record<string, unknown>,
  setValue: (name: string, value: unknown) => void
) => {
  const [entries, setEntries] = useState<ActionEntry[]>([]);
  const record = useCallback((name: string, args: unknown[]) => {
    const entry = {
      id: nextId++,
      name,
      args: summarizeArgs(args),
      noisy: isNoisyAction(name),
    };
    setEntries((current) => [entry, ...current].slice(0, MAX_ENTRIES));
  }, []);

  const clear = useCallback(() => setEntries([]), []);

  const handlers = useMemo(() => {
    const result: Record<string, (...args: unknown[]) => unknown> = {};
    const propNames = new Set(meta.props.map((prop) => prop.name));
    for (const { name, control } of meta.props) {
      if (control !== 'action') continue;
      if (!isLoggedAction(name) && !controlledUpdate(name, [], propNames))
        continue;
      const original = fixed[name];
      result[name] = (...args) => {
        record(name, args);
        const update = controlledUpdate(name, args, propNames);
        if (update) setValue(...update);
        return typeof original === 'function' ? original(...args) : undefined;
      };
    }
    return result;
  }, [meta, fixed, record, setValue]);

  return { entries, handlers, clear };
};
