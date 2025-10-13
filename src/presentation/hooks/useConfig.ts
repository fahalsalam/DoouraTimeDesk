import { useState, useEffect } from 'react';
import { configManager, AppConfig } from '../../shared/config/ConfigManager';
import { featureFlagManager, FeatureFlags } from '../../shared/config/FeatureFlags';

export function useConfig() {
  const [config, setConfig] = useState<AppConfig>(configManager.getAll());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load initial config
    setConfig(configManager.getAll());
    setIsLoading(false);

    // Listen for config changes
    const handleConfigChange = () => {
      setConfig(configManager.getAll());
    };

    const handleConfigError = (err: Error) => {
      setError(err.message);
    };

    configManager.on('configChanged', handleConfigChange);
    configManager.on('configError', handleConfigError);

    return () => {
      configManager.off('configChanged', handleConfigChange);
      configManager.off('configError', handleConfigError);
    };
  }, []);

  const updateConfig = <K extends keyof AppConfig>(key: K, value: AppConfig[K]) => {
    try {
      configManager.set(key, value);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update config');
    }
  };

  const updateNestedConfig = <K extends keyof AppConfig, T extends keyof AppConfig[K]>(
    section: K,
    key: T,
    value: AppConfig[K][T]
  ) => {
    try {
      configManager.setNested(section, key, value);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update config');
    }
  };

  const resetConfig = () => {
    try {
      configManager.reset();
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset config');
    }
  };

  const validateConfig = () => {
    return configManager.validate();
  };

  return {
    config,
    isLoading,
    error,
    updateConfig,
    updateNestedConfig,
    resetConfig,
    validateConfig
  };
}

export function useFeatureFlags() {
  const [flags, setFlags] = useState<FeatureFlags>(featureFlagManager.getAll());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setFlags(featureFlagManager.getAll());
    setIsLoading(false);
  }, []);

  const isFeatureEnabled = (path: string): boolean => {
    return featureFlagManager.isEnabled(path);
  };

  const updateFlags = (newFlags: Partial<FeatureFlags>) => {
    featureFlagManager.update(newFlags);
    setFlags(featureFlagManager.getAll());
  };

  const resetFlags = () => {
    featureFlagManager.reset();
    setFlags(featureFlagManager.getAll());
  };

  return {
    flags,
    isLoading,
    isFeatureEnabled,
    updateFlags,
    resetFlags
  };
}

export function useApiConfig() {
  const { config } = useConfig();
  
  return {
    baseUrl: config.api.baseUrl,
    timeout: config.api.timeout,
    retryAttempts: config.api.retryAttempts,
    retryDelay: config.api.retryDelay
  };
}

export function useTimeTrackingConfig() {
  const { config } = useConfig();
  
  return {
    defaultBreakDuration: config.timeTracking.defaultBreakDuration,
    defaultLunchDuration: config.timeTracking.defaultLunchDuration,
    maxSessionDuration: config.timeTracking.maxSessionDuration,
    autoSaveInterval: config.timeTracking.autoSaveInterval
  };
}

export function useScreenshotConfig() {
  const { config } = useConfig();
  
  return {
    enabled: config.screenshot.enabled,
    interval: config.screenshot.interval,
    quality: config.screenshot.quality,
    format: config.screenshot.format,
    maxRetentionDays: config.screenshot.maxRetentionDays,
    storagePath: config.screenshot.storagePath
  };
}

export function useUploadConfig() {
  const { config } = useConfig();
  
  return {
    enabled: config.upload.enabled,
    url: config.upload.url,
    method: config.upload.method,
    fieldName: config.upload.fieldName,
    authType: config.upload.authType,
    timeout: config.upload.timeout,
    retryAttempts: config.upload.retryAttempts
  };
}

export function useWindowsConfig() {
  const { config } = useConfig();
  
  return {
    serviceName: config.windows.serviceName,
    startTask: config.windows.startTask,
    stopTask: config.windows.stopTask,
    pauseTask: config.windows.pauseTask,
    resumeTask: config.windows.resumeTask
  };
}

export function useUIConfig() {
  const { config } = useConfig();
  
  return {
    theme: config.ui.theme,
    language: config.ui.language,
    notifications: config.ui.notifications,
    autoStart: config.ui.autoStart
  };
}

