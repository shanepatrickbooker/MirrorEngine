const { getDefaultConfig } = require('@react-native/metro-config');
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
  // Remove deprecated watcher options that are causing validation warnings
  watchFolders: [],
  maxWorkers: 2,
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
