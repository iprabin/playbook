import type {
  ComponentMeta,
  InheritedMeta,
  PropControl,
  RawComponentMeta,
} from './types';

/** Expands each component's inherited prop names from the shared table. */
export const resolveMeta = (
  raw: RawComponentMeta[],
  inheritedMeta: InheritedMeta
): ComponentMeta[] =>
  raw.map(({ inherited, props, ...meta }) => ({
    ...meta,
    props: [
      ...props,
      ...inherited.map((index): PropControl => ({
        ...(inheritedMeta[index] as InheritedMeta[number]),
        inherited: true,
        required: false,
      })),
    ],
  }));
