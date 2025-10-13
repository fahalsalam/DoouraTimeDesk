import { EventEmitter } from 'events';

// Configuration interfaces
export interface AppConfig {
  app: {
    name: string;
    version: string;
    environment: 'development' | 'staging' | 'production';
    debug: boolean;
  };
  api: {
    baseUrl: string;
    timeout: number;
    retryAttempts: number;
    retryDelay: number;
  };
  timeTracking: {
    defaultBreakDuration: number;
    defaultLunchDuration: number;
    maxSessionDuration: number;
    autoSaveInterval: number;
  };
  screenshot: {
    enabled: boolean;
    interval: number;
    quality: number;
    format: 'jpg' | 'png';
    maxRetentionDays: number;
    storagePath: string;
  };
  upload: {
    enabled: boolean;
    url: string;
    method: 'POST' | 'PUT';
    fieldName: string;
    authType: 'none' | 'bearer' | 'apiKey';
    timeout: number;
    retryAttempts: number;
  };
  windows: {
    serviceName: string;
    startTask: string;
    stopTask: string;
    pauseTask: string;
    resumeTask: string;
  };
  ui: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    notifications: boolean;
    autoStart: boolean;
  };
}

export interface ConfigValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class ConfigManager extends EventEmitter {
  private config: AppConfig;
  private isElectron: boolean;

  constructor() {
    super();
    this.isElectron = typeof window !== 'undefined' && window.process && window.process.type === 'renderer';
    this.config = this.getDefaultConfig();
    this.loadConfig();
  }

  // Get configuration
  get<K extends keyof AppConfig>(key: K): AppConfig[K] {
    return this.config[key];
  }

  // Get nested configuration
  getNested<K extends keyof AppConfig, T extends keyof AppConfig[K]>(
    section: K, 
    key: T
  ): AppConfig[K][T] {
    return this.config[section][key];
  }

  // Set configuration
  set<K extends keyof AppConfig>(key: K, value: AppConfig[K]): void {
    this.config[key] = value;
    this.emit('configChanged', { key, value });
    this.saveConfig();
  }

  // Set nested configuration
  setNested<K extends keyof AppConfig, T extends keyof AppConfig[K]>(
    section: K, 
    key: T, 
    value: AppConfig[K][T]
  ): void {
    this.config[section][key] = value;
    this.emit('configChanged', { section, key, value });
    this.saveConfig();
  }

  // Get all configuration
  getAll(): AppConfig {
    return { ...this.config };
  }

  // Reset to defaults
  reset(): void {
    this.config = this.getDefaultConfig();
    this.emit('configReset');
    this.saveConfig();
  }

  // Validate configuration
  validate(): ConfigValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate API configuration
    if (!this.config.api.baseUrl) {
      errors.push('API base URL is required');
    }

    if (this.config.api.timeout < 1000) {
      warnings.push('API timeout is very low, consider increasing it');
    }

    // Validate screenshot configuration
    if (this.config.screenshot.enabled && this.config.screenshot.interval < 30000) {
      warnings.push('Screenshot interval is very frequent, this may impact performance');
    }

    if (this.config.screenshot.quality < 10 || this.config.screenshot.quality > 100) {
      errors.push('Screenshot quality must be between 10 and 100');
    }

    // Validate upload configuration
    if (this.config.upload.enabled && !this.config.upload.url) {
      errors.push('Upload URL is required when upload is enabled');
    }

    // Validate Windows service configuration
    if (!this.config.windows.serviceName) {
      errors.push('Windows service name is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  // Load configuration from file
  private async loadConfig(): Promise<void> {
    try {
      if (this.isElectron) {
        // In Electron, use IPC to get config from main process
        const config = await this.getConfigFromMain();
        if (config) {
          this.config = { ...this.getDefaultConfig(), ...config };
        }
      } else {
        // In browser, use localStorage
        const stored = localStorage.getItem('app_config');
        if (stored) {
          const parsed = JSON.parse(stored);
          this.config = { ...this.getDefaultConfig(), ...parsed };
        }
      }
    } catch (error) {
      console.error('Failed to load configuration:', error);
      this.emit('configError', error);
    }
  }

  // Save configuration to file
  private async saveConfig(): Promise<void> {
    try {
      if (this.isElectron) {
        // In Electron, use IPC to save config in main process
        await this.saveConfigToMain(this.config);
      } else {
        // In browser, use localStorage
        localStorage.setItem('app_config', JSON.stringify(this.config));
      }
      this.emit('configSaved');
    } catch (error) {
      console.error('Failed to save configuration:', error);
      this.emit('configError', error);
    }
  }

  // Get configuration path
  private getConfigPath(): string {
    if (this.isElectron) {
      // In Electron, config is managed by main process
      return '';
    } else {
      // In browser, use localStorage
      return 'localStorage';
    }
  }

  // Get default configuration
  private getDefaultConfig(): AppConfig {
    return {
      app: {
        name: 'Dooura TimeDesk',
        version: '1.0.0',
        environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
        debug: process.env.NODE_ENV === 'development'
      },
      api: {
        baseUrl: process.env.VITE_API_BASE_URL || 'https://dooura.fluxionsolution.com/api/v1',
        timeout: 30000,
        retryAttempts: 3,
        retryDelay: 1000
      },
      timeTracking: {
        defaultBreakDuration: 15 * 60 * 1000, // 15 minutes
        defaultLunchDuration: 60 * 60 * 1000, // 1 hour
        maxSessionDuration: 12 * 60 * 60 * 1000, // 12 hours
        autoSaveInterval: 30 * 1000 // 30 seconds
      },
      screenshot: {
        enabled: false,
        interval: 2 * 60 * 1000, // 2 minutes
        quality: 80,
        format: 'jpg',
        maxRetentionDays: 7,
        storagePath: ''
      },
      upload: {
        enabled: false,
        url: '',
        method: 'POST',
        fieldName: 'file',
        authType: 'none',
        timeout: 30000,
        retryAttempts: 3
      },
      windows: {
        serviceName: 'DoouraTimeService',
        startTask: 'DoouraTimeStart',
        stopTask: 'DoouraTimeStop',
        pauseTask: 'DoouraTimePause',
        resumeTask: 'DoouraTimeResume'
      },
      ui: {
        theme: 'system',
        language: 'en',
        notifications: true,
        autoStart: false
      }
    };
  }

  // IPC methods for Electron
  private async getConfigFromMain(): Promise<AppConfig | null> {
    if (this.isElectron && (window as any).electronAPI) {
      return await (window as any).electronAPI.getConfig();
    }
    return null;
  }

  private async saveConfigToMain(config: AppConfig): Promise<void> {
    if (this.isElectron && (window as any).electronAPI) {
      await (window as any).electronAPI.saveConfig(config);
    }
  }
}

// Create singleton instance
export const configManager = new ConfigManager();
