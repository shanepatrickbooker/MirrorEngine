const { getDefaultConfig } = require('expo/metro-config');
const { mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    unstable_enableSymlinks: false,
    // Add support for Expo modules
    platforms: ['ios', 'android', 'native', 'web'],
    // Add Expo resolver
    resolverMainFields: ['react-native', 'browser', 'main'],
  },
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
  // Override deprecated watcher options to fix validation warnings
  watcher: {
    additionalExts: ['cjs', 'mjs'],
    healthCheck: {
      enabled: false,
      filePrefix: '.metro-health-check',
      interval: 30000,
      timeout: 5000,
    },
    unstable_workerThreads: false,
    watchman: {
      deferStates: ['hg.update'],
    },
  },
  // Remove deprecated watcher options that are causing validation warnings
  watchFolders: [],
  maxWorkers: 2,
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
