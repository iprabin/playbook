// Reanimated 4.7+ needs its own resolver in Jest; delegate everything else
// to the React Native preset resolver.
const reanimated = require('react-native-reanimated/jest/resolver');
const preset = require('@react-native/jest-preset/jest/resolver');

module.exports = (request, options) =>
  /react-native-(reanimated|worklets)/.test(request + options.basedir)
    ? reanimated(request, options)
    : preset(request, options);
