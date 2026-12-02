/**
 * Expo Config Plugin for universal-react-native-ota
 * Automatically configures expo-updates runtimeVersion, update URL, and channel.
 */
module.exports = function withUniversalOTA(config, options = {}) {
  const {
    runtimeVersion = '1.0.0',
    updateUrl,
    fallbackToCacheTimeout = 5000,
    checkAutomatically = 'ON_LOAD',
  } = options;

  return {
    ...config,
    runtimeVersion: config.runtimeVersion ?? runtimeVersion,
    updates: {
      enabled: true,
      checkAutomatically,
      fallbackToCacheTimeout,
      ...(updateUrl ? { url: updateUrl } : {}),
      ...(config.updates || {}),
    },
  };
};

