const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const {
  wrapWithReanimatedMetroConfig,
} = require('react-native-reanimated/metro-config');

const root = path.resolve(__dirname, '..');
const config = getDefaultConfig(__dirname);

// The library resolves from the repo root through its `react-native` export (src/).
config.watchFolders = [root];
config.resolver.nodeModulesPaths = [
  path.join(__dirname, 'node_modules'),
  path.join(root, 'node_modules'),
];
// Keep a single copy of react / react-native even if one is nested elsewhere.
config.resolver.extraNodeModules = {
  react: path.join(root, 'node_modules/react'),
  'react-native': path.join(root, 'node_modules/react-native'),
};

module.exports = wrapWithReanimatedMetroConfig(config);
