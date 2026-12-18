/* global jest, require */
jest.mock('react-native-worklets', () => {
  const worklets = require('react-native-worklets/lib/module/mock');
  const scheduleImmediately = (callback, ...args) => callback(...args);
  return {
    ...worklets,
    scheduleOnRN: scheduleImmediately,
    scheduleOnUI: scheduleImmediately,
  };
});
require('react-native-reanimated').setUpTests();

const mockChain = new Proxy(() => {}, { get: () => () => mockChain });

jest.mock('react-native-gesture-handler', () => ({
  usePanGesture: () => mockChain,
  useTapGesture: () => mockChain,
  useCompetingGestures: () => mockChain,
  GestureDetector: ({ children }) => children,
  GestureHandlerRootView: ({ children }) => children,
  ScrollView: jest.requireActual('react-native').ScrollView,
}));

// The test babel preset has no worklets plugin: run animated style callbacks inline.
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  ...jest.requireActual('react-native-reanimated'),
  useAnimatedStyle: (callback) => callback(),
  useAnimatedKeyboard: () => ({ height: { get: () => 0 } }),
}));

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default
);

// The inline useAnimatedStyle mock reads shared values during render.
require('react-native-reanimated').configureReanimatedLogger({ strict: false });
