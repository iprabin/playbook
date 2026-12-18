import { useState } from 'react';
import { Text } from '../ui';
import type { PropControl } from '../types';

/** Muted help text for a prop: three lines, tap to expand. Falls back to the type. */
export const PropDescription = ({ prop }: { prop: PropControl }) => {
  const [expanded, setExpanded] = useState(false);
  const text = prop.description ?? prop.type;
  if (!text) return null;
  return (
    <Text
      accessibilityRole="button"
      accessibilityLabel={`${prop.name} description`}
      accessibilityHint={expanded ? 'Collapse' : 'Expand'}
      numberOfLines={expanded ? undefined : 3}
      onPress={() => setExpanded((current) => !current)}
      variant="caption"
      color="secondaryLabel"
    >
      {text}
    </Text>
  );
};
