export default function babelConfig(api) {
  return {
    presets: [
      api.env('test')
        ? 'module:@react-native/babel-preset'
        : 'module:react-native-builder-bob/babel-preset',
    ],
  };
}
