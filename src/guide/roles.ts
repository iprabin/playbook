import type { ComponentMeta } from '../types';

/** Components the lessons need, picked by what they can do (the registry has no built-ins). */
export type Roles = {
  /** A component with a text prop to show and bind. */
  text?: { type: string; prop: string };
  /** A component with an `onPress` action prop. */
  press?: string;
  /** A component with an `onChangeText` action prop. */
  input?: string;
};
export type RoleName = keyof Roles;

const TEXT_PROPS = ['label', 'title', 'children'];
const hasAction = (meta: ComponentMeta, name: string) =>
  meta.props.some((p) => p.name === name && p.control === 'action');
const isInteractive = (meta: ComponentMeta) =>
  hasAction(meta, 'onPress') || hasAction(meta, 'onChangeText');

const pickText = (items: ComponentMeta[]) => {
  const rank = (name: string) => {
    const i = TEXT_PROPS.indexOf(name);
    return i < 0 ? TEXT_PROPS.length : i;
  };
  const candidates = items.flatMap((meta) =>
    meta.props
      .filter((p) => p.control === 'text')
      .map((p) => ({ type: meta.name, prop: p.name, meta, node: !!p.node }))
  );
  // Plain (non-node) text props first, then display components, then the most text-like name.
  candidates.sort(
    (a, b) =>
      Number(a.node) - Number(b.node) ||
      Number(isInteractive(a.meta)) - Number(isInteractive(b.meta)) ||
      rank(a.prop) - rank(b.prop)
  );
  const best = candidates[0];
  return best && { type: best.type, prop: best.prop };
};

export const pickRoles = (items: ComponentMeta[]): Roles => ({
  text: pickText(items),
  press: items.find((m) => hasAction(m, 'onPress'))?.name,
  input: items.find((m) => hasAction(m, 'onChangeText'))?.name,
});

const NEEDS: Record<RoleName, string> = {
  text: 'a text prop',
  press: 'onPress',
  input: 'onChangeText',
};

/** One-line reason when a role is missing, else null. */
export const missingReason = (roles: Roles, needs: RoleName[]) => {
  const missing = needs.filter((name) => !roles[name]);
  return missing.length
    ? `Needs a component with ${missing.map((n) => NEEDS[n]).join(' and ')}`
    : null;
};
