import {
  PlatformColor,
  Platform,
  useColorScheme,
  type ColorValue,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

/** Semantic color names, shared by every kit component. */
export type ColorName =
  | 'label'
  | 'secondaryLabel'
  | 'tertiaryLabel'
  | 'background'
  | 'secondaryBackground'
  | 'groupedBackground'
  | 'secondaryGroupedBackground'
  | 'separator'
  | 'tint'
  | 'onTint'
  | 'destructive'
  | 'success'
  | 'warning'
  | 'fill'
  | 'secondaryFill'
  | 'tertiaryFill'
  | 'glassBorder';

export type Colors = Record<ColorName, ColorValue>;

/** iOS semantic (auto light/dark) color for each name; `null` = fixed value. */
const IOS: Record<ColorName, string | null> = {
  label: 'label',
  secondaryLabel: 'secondaryLabel',
  tertiaryLabel: 'tertiaryLabel',
  background: 'systemBackground',
  secondaryBackground: 'secondarySystemBackground',
  groupedBackground: 'systemGroupedBackground',
  secondaryGroupedBackground: 'secondarySystemGroupedBackground',
  separator: 'separator',
  tint: 'systemBlue',
  onTint: null,
  destructive: 'systemRed',
  success: 'systemGreen',
  warning: 'systemOrange',
  fill: 'systemFill',
  secondaryFill: 'secondarySystemFill',
  tertiaryFill: 'tertiarySystemFill',
  glassBorder: null,
};

const LIGHT: Colors = {
  label: '#000000',
  secondaryLabel: 'rgba(60,60,67,0.6)',
  tertiaryLabel: 'rgba(60,60,67,0.3)',
  background: '#ffffff',
  secondaryBackground: '#f2f2f7',
  groupedBackground: '#f2f2f7',
  secondaryGroupedBackground: '#ffffff',
  separator: 'rgba(60,60,67,0.29)',
  tint: '#007aff',
  onTint: '#ffffff',
  destructive: '#ff3b30',
  success: '#34c759',
  warning: '#ff9500',
  fill: 'rgba(120,120,128,0.2)',
  secondaryFill: 'rgba(120,120,128,0.16)',
  tertiaryFill: 'rgba(118,118,128,0.12)',
  glassBorder: 'rgba(255,255,255,0.7)',
};

const DARK: Colors = {
  label: '#ffffff',
  secondaryLabel: 'rgba(235,235,245,0.6)',
  tertiaryLabel: 'rgba(235,235,245,0.3)',
  background: '#000000',
  secondaryBackground: '#1c1c1e',
  groupedBackground: '#000000',
  secondaryGroupedBackground: '#1c1c1e',
  separator: 'rgba(84,84,88,0.6)',
  tint: '#0a84ff',
  onTint: '#ffffff',
  destructive: '#ff453a',
  success: '#30d158',
  warning: '#ff9f0a',
  fill: 'rgba(120,120,128,0.36)',
  secondaryFill: 'rgba(120,120,128,0.32)',
  tertiaryFill: 'rgba(118,118,128,0.24)',
  glassBorder: 'rgba(255,255,255,0.16)',
};

const names = Object.keys(IOS) as ColorName[];
const iosColors = (scheme: 'light' | 'dark'): Colors => {
  const fixed = scheme === 'dark' ? DARK : LIGHT;
  return Object.fromEntries(
    names.map((name) => {
      const semantic = IOS[name];
      return [name, semantic ? PlatformColor(semantic) : fixed[name]];
    })
  ) as Colors;
};

// Resolved once per scheme: stable identities, no provider needed.
const IOS_LIGHT = Platform.OS === 'ios' ? iosColors('light') : LIGHT;
const IOS_DARK = Platform.OS === 'ios' ? iosColors('dark') : DARK;

/** Semantic colors: PlatformColor on iOS (dark mode is automatic), hex palette elsewhere. */
export const useColors = (): Colors =>
  useColorScheme() === 'dark' ? IOS_DARK : IOS_LIGHT;

export type TypeVariant =
  | 'largeTitle'
  | 'title'
  | 'headline'
  | 'body'
  | 'callout'
  | 'subhead'
  | 'footnote'
  | 'caption';

/** SF type scale on the system font. Dynamic Type stays on (default `allowFontScaling`). */
export const typeScale: Record<TypeVariant, TextStyle> = {
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700' },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '600' },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400' },
  callout: { fontSize: 16, lineHeight: 21, fontWeight: '400' },
  subhead: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
};

export const mono = Platform.select({ ios: 'Menlo', default: 'monospace' });

export const radius = { sm: 8, md: 12, lg: 20, xl: 28, pill: 999 } as const;

/** Continuous (squircle) corners. */
export const rounded = (value: number): ViewStyle => ({
  borderRadius: value,
  borderCurve: 'continuous',
});

export const shadow: ViewStyle = {
  shadowColor: '#000',
  shadowOpacity: 0.14,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 5 },
  elevation: 4,
};
