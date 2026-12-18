import type { ComponentMeta } from '../types';

/** Items matching the search text and group filter, bucketed by group (groups sorted, order kept inside). */
export const groupItems = (
  items: ComponentMeta[],
  query: string,
  group: string | null
) => {
  const needle = query.trim().toLowerCase();
  const groups = new Map<string, ComponentMeta[]>();
  for (const item of items) {
    if (group && item.group !== group) continue;
    if (!item.name.toLowerCase().includes(needle)) continue;
    groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
};
