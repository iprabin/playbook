import { useState } from 'react';
import { getRegistry } from '../registry';
import { ComponentDetail } from './ComponentDetail';
import { ComponentList } from './ComponentList';

/** Pick a component, edit its props live. */
export const ComponentsTab = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const { items, byName, raw, overrides } = getRegistry();
  const meta = selected ? byName.get(selected) : undefined;
  if (!meta) return <ComponentList items={items} onSelect={setSelected} />;
  return (
    <ComponentDetail
      key={meta.name}
      meta={meta}
      component={raw[meta.name]}
      overrides={overrides[meta.name]}
      onBack={() => setSelected(null)}
    />
  );
};
