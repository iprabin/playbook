import { createElement, type ComponentType } from 'react';
import { splitOverrides } from './jsonValue';
import type { ComponentMeta } from './types';

export type ComponentOverrides = Record<string, Record<string, unknown>>;

export type Registry = {
  /** Previewable components (those with both metadata and a component), in `meta` order. */
  items: ComponentMeta[];
  byName: Map<string, ComponentMeta>;
  /** The components as passed in. */
  raw: Record<string, ComponentType<any>>;
  /** Components with non-JSON override props merged in (what the playground renders). */
  components: Record<string, ComponentType<any>>;
  /** Raw per-component overrides; JSON values seed controls and new playground nodes. */
  overrides: ComponentOverrides;
};

const empty: Registry = {
  items: [],
  byName: new Map(),
  raw: {},
  components: {},
  overrides: {},
};
let current: Registry = empty;

/**
 * Wrapper that adds the non-JSON overrides (render functions, elements) a
 * playground node cannot store. They win over node props, except for action
 * props the user wired up. Cached per component so identities stay stable
 * when `Playbook` re-renders with inline objects.
 */
const wrappers = new Map<
  string,
  { Component: ComponentType<any>; Wrapped: ComponentType<any> }
>();

const wrap = (name: string, Component: ComponentType<any>) => {
  const cached = wrappers.get(name);
  if (cached?.Component === Component) return cached.Wrapped;
  const Wrapped = (props: Record<string, unknown>) => {
    const { fixed } = splitOverrides(current.overrides[name]);
    const meta = current.byName.get(name);
    const merged = { ...props };
    for (const [key, value] of Object.entries(fixed)) {
      const isAction = meta?.props.some(
        (p) => p.name === key && p.control === 'action'
      );
      if (!isAction || props[key] === undefined) merged[key] = value;
    }
    return createElement(Component, merged);
  };
  Wrapped.displayName = `Playbook(${name})`;
  wrappers.set(name, { Component, Wrapped });
  return Wrapped;
};

/** Pure: builds the registry from the `Playbook` props. */
export const buildRegistry = (
  components: Record<string, ComponentType<any>>,
  meta: ComponentMeta[],
  overrides: ComponentOverrides = {}
): Registry => {
  const items = meta.filter((m) => m.name in components);
  return {
    items,
    byName: new Map(items.map((m) => [m.name, m])),
    raw: components,
    overrides,
    components: Object.fromEntries(
      items.map(({ name }) => [
        name,
        wrap(name, components[name] as ComponentType<any>),
      ])
    ),
  };
};

/**
 * The active registry. `Playbook` installs it while mounted so the pure
 * helpers (drag math, tree ops) can look components up without threading props.
 */
export const setRegistry = (next: Registry | null) => {
  current = next ?? empty;
};

export const getRegistry = () => current;

export const getMeta = (name: string): ComponentMeta | undefined =>
  current.byName.get(name);

/** JSON-safe override values for a component: seeds the controls and new playground nodes. */
export const getSeed = (name: string) =>
  splitOverrides(current.overrides[name]).editable;
