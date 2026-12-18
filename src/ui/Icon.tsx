import { StyleSheet, Text, View } from 'react-native';
import { useColors, type ColorName } from './tokens';

const GLYPHS = {
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
  more: '•••',
  copy: '⧉',
  trash: '⌫',
  edit: '✎',
  reset: '↺',
  layers: '≣',
  play: '▶',
  panel: '▤',
  screen: '▭',
  state: '{ }',
  settings: '⚙',
  grip: '⠿',
} as const;

const BARS = {
  plus: [0, 90],
  close: [45, -45],
} as const;

const CHEVRON = {
  'chevron-right': '-45deg',
  'chevron-left': '135deg',
  'chevron-down': '45deg',
  'chevron-up': '-135deg',
} as const;

export type IconName =
  keyof typeof GLYPHS | keyof typeof BARS | keyof typeof CHEVRON;

type IconProps = { name: IconName; size?: number; color?: ColorName };

/** Hand-drawn glyphs: Views for chevrons, plus and close; text glyphs for the rest. No icon package. */
export const Icon = ({ name, size = 18, color = 'label' }: IconProps) => {
  const tint = useColors()[color];
  if (name in CHEVRON) {
    const side = size * 0.45;
    return (
      <View style={[styles.box, { width: size, height: size }]}>
        <View
          style={{
            width: side,
            height: side,
            ...styles.chevron,
            borderColor: tint,
            transform: [
              { rotate: CHEVRON[name as keyof typeof CHEVRON] },
              { translateX: name === 'chevron-down' ? -side * 0.1 : 0 },
            ],
          }}
        />
      </View>
    );
  }
  if (name in BARS)
    return (
      <View style={[styles.box, { width: size, height: size }]}>
        {BARS[name as keyof typeof BARS].map((angle) => (
          <View
            key={angle}
            style={[
              styles.bar,
              {
                width: size * 0.75,
                backgroundColor: tint,
                transform: [{ rotate: `${angle}deg` }],
              },
            ]}
          />
        ))}
      </View>
    );
  return (
    <Text
      allowFontScaling={false}
      style={{ color: tint, fontSize: size * 0.85, lineHeight: size }}
    >
      {GLYPHS[name as keyof typeof GLYPHS]}
    </Text>
  );
};

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  chevron: { borderRightWidth: 2, borderBottomWidth: 2 },
  bar: { position: 'absolute', height: 2, borderRadius: 1 },
});
