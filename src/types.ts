export type PropControl = {
  name: string;
  control:
    'select' | 'toggle' | 'text' | 'number' | 'json' | 'action' | 'color';
  options?: string[];
  /** Text control for a ReactNode slot that needs its string wrapped in <Text>. */
  node?: boolean;
  /** Declared outside your own source (React Native types, ...). */
  inherited?: boolean;
  /** JSDoc summary (plus `@default`); for inherited props it comes from RN's typings. */
  description?: string;
  /** Short type text, only emitted when there is no description. */
  type?: string;
  required: boolean;
  default?: string | number | boolean;
};

export type ComponentMeta = {
  name: string;
  /** Section the component is listed under; set with the `@group` JSDoc tag. */
  group: string;
  /** JSDoc summary of the component, without tags. */
  description?: string;
  /** Renders a list or scroll view, so the preview stage needs a bounded height. */
  scrollable?: boolean;
  props: PropControl[];
};

/** Inherited prop metadata shared by every component; components list indexes. */
export type InheritedMeta = Omit<PropControl, 'required' | 'default'>[];

/** Generated shape: inherited props are listed by name and resolved later. */
export type RawComponentMeta = Omit<ComponentMeta, 'props'> & {
  props: PropControl[];
  inherited: number[];
};
