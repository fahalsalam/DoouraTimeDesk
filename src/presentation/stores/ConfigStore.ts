import { create } from 'zustand';
import { configManager, AppConfig } from '../../shared/config/ConfigManager';
import { featureFlagManager, FeatureFlags } from '../../shared/config/FeatureFlags';

interface ConfigState {
  config: AppConfig;
  flags: FeatureFlags;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadConfig: () => Promise<void>;
  updateConfig: <K extends keyof AppConfig>(key: K, value: AppConfig[K]) => void;
  updateNestedConfig: <K extends keyof AppConfig, T extends keyof AppConfig[K]>(
    section: K, 
    key: T, 
    value: AppConfig[K][T]
  ) => void;
  resetConfig: () => void;
  validateConfig: () => { isValid: boolean; errors: string[]; warnings: string[] };
  
  // Feature flags
  isFeatureEnabled: (path: string) => boolean;
  updateFeatureFlags: (flags: Partial<FeatureFlags>) => void;
  resetFeatureFlags: () => void;
  
  // Utility
  clearError: () => void;
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  config: configManager.getAll(),
  flags: featureFlagManager.getAll(),
  isLoading: false,
  error: null,

  loadConfig: async () => {
    set({ isLoading: true, error: null });
    try {
      const config = configManager.getAll();
      const flags = featureFlagManager.getAll();
      set({ config, flags, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load configuration',
        isLoading: false 
      });
    }
  },

  updateConfig: <K extends keyof AppConfig>(key: K, value: AppConfig[K]) => {
    try {
      configManager.set(key, value);
      set({ config: configManager.getAll(), error: null });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update configuration' });
    }
  },

  updateNestedConfig: <K extends keyof AppConfig, T extends keyof AppConfig[K]>(
    section: K, 
    key: T, 
    value: AppConfig[K][T]
  ) => {
    try {
      configManager.setNested(section, key, value);
      set({ config: configManager.getAll(), error: null });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update configuration' });
    }
  },

  resetConfig: () => {
    try {
      configManager.reset();
      set({ config: configManager.getAll(), error: null });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to reset configuration' });
    }
  },

  validateConfig: () => {
    return configManager.validate();
  },

  isFeatureEnabled: (path: string) => {
    return featureFlagManager.isEnabled(path);
  },

  updateFeatureFlags: (newFlags: Partial<FeatureFlags>) => {
    try {
      featureFlagManager.update(newFlags);
      set({ flags: featureFlagManager.getAll(), error: null });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update feature flags' });
    }
  },

  resetFeatureFlags: () => {
    try {
      featureFlagManager.reset();
      set({ flags: featureFlagManager.getAll(), error: null });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to reset feature flags' });
    }
  },

  clearError: () => set({ error: null })
}));

