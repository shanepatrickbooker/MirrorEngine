module.exports = {
  // Configure Expo modules for React Native CLI
  expo: {
    name: 'MirrorEngine',
    slug: 'mirror-engine',
    version: '1.0.0',
    platforms: ['ios', 'android'],
    ios: {
      bundleIdentifier: 'com.mirrorengine',
    },
    android: {
      package: 'com.mirrorengine',
    },
  },
  // Configure modules
  modules: {
    // Enable Expo modules
    expoModulesCore: true,
    // Configure specific modules
    expoAv: true,
    expoLinearGradient: true,
  },
}; 