import type { ComponentMeta } from './types';

export type PropValues = Record<string, unknown>;

/** Seeds controls from defaults; required props get a usable starting value. */
export const initialValues = (
  meta: ComponentMeta,
  editable: PropValues = {}
): PropValues => {
  const values: PropValues = {};
  for (const prop of meta.props) {
    if (prop.default !== undefined) values[prop.name] = prop.default;
    else if (prop.control === 'toggle') values[prop.name] = false;
    else if (prop.required && prop.control === 'select')
      values[prop.name] = prop.options?.[0];
    else if (prop.required && prop.control === 'text')
      values[prop.name] = 'Sample';
    else if (prop.required && prop.control === 'number') values[prop.name] = 0;
  }
  return { ...values, ...editable };
};
