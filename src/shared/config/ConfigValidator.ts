import { AppConfig } from './ConfigManager';

export interface ValidationRule {
  path: string;
  validator: (value: any) => boolean;
  message: string;
  severity: 'error' | 'warning';
}

export class ConfigValidator {
  private rules: ValidationRule[] = [];

  constructor() {
    this.setupDefaultRules();
  }

  // Add custom validation rule
  addRule(rule: ValidationRule): void {
    this.rules.push(rule);
  }

  // Validate configuration
  validate(config: AppConfig): { isValid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const rule of this.rules) {
      const value = this.getNestedValue(config, rule.path);
      if (!rule.validator(value)) {
        if (rule.severity === 'error') {
          errors.push(rule.message);
        } else {
          warnings.push(rule.message);
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  // Get nested value from object
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  // Setup default validation rules
  private setupDefaultRules(): void {
    // API validation rules
    this.addRule({
      path: 'api.baseUrl',
      validator: (value) => typeof value === 'string' && value.length > 0,
      message: 'API base URL is required',
      severity: 'error'
    });

    this.addRule({
      path: 'api.baseUrl',
      validator: (value) => {
        try {
          new URL(value);
          return true;
        } catch {
          return false;
        }
      },
      message: 'API base URL must be a valid URL',
      severity: 'error'
    });

    this.addRule({
      path: 'api.timeout',
      validator: (value) => typeof value === 'number' && value > 0,
      message: 'API timeout must be a positive number',
      severity: 'error'
    });

    this.addRule({
      path: 'api.timeout',
      validator: (value) => value >= 1000,
      message: 'API timeout is very low, consider increasing it',
      severity: 'warning'
    });

    // Screenshot validation rules
    this.addRule({
      path: 'screenshot.quality',
      validator: (value) => typeof value === 'number' && value >= 10 && value <= 100,
      message: 'Screenshot quality must be between 10 and 100',
      severity: 'error'
    });

    this.addRule({
      path: 'screenshot.interval',
      validator: (value) => typeof value === 'number' && value > 0,
      message: 'Screenshot interval must be a positive number',
      severity: 'error'
    });

    this.addRule({
      path: 'screenshot.interval',
      validator: (value) => value >= 30000,
      message: 'Screenshot interval is very frequent, this may impact performance',
      severity: 'warning'
    });

    // Upload validation rules
    this.addRule({
      path: 'upload.url',
      validator: (value) => {
        if (!config.upload.enabled) return true;
        return typeof value === 'string' && value.length > 0;
      },
      message: 'Upload URL is required when upload is enabled',
      severity: 'error'
    });

    this.addRule({
      path: 'upload.url',
      validator: (value) => {
        if (!config.upload.enabled) return true;
        try {
          new URL(value);
          return true;
        } catch {
          return false;
        }
      },
      message: 'Upload URL must be a valid URL',
      severity: 'error'
    });

    // Windows service validation rules
    this.addRule({
      path: 'windows.serviceName',
      validator: (value) => typeof value === 'string' && value.length > 0,
      message: 'Windows service name is required',
      severity: 'error'
    });

    this.addRule({
      path: 'windows.serviceName',
      validator: (value) => /^[a-zA-Z0-9_-]+$/.test(value),
      message: 'Windows service name must contain only alphanumeric characters, hyphens, and underscores',
      severity: 'error'
    });

    // Time tracking validation rules
    this.addRule({
      path: 'timeTracking.defaultBreakDuration',
      validator: (value) => typeof value === 'number' && value > 0,
      message: 'Default break duration must be a positive number',
      severity: 'error'
    });

    this.addRule({
      path: 'timeTracking.defaultLunchDuration',
      validator: (value) => typeof value === 'number' && value > 0,
      message: 'Default lunch duration must be a positive number',
      severity: 'error'
    });

    this.addRule({
      path: 'timeTracking.maxSessionDuration',
      validator: (value) => typeof value === 'number' && value > 0,
      message: 'Maximum session duration must be a positive number',
      severity: 'error'
    });

    // UI validation rules
    this.addRule({
      path: 'ui.theme',
      validator: (value) => ['light', 'dark', 'system'].includes(value),
      message: 'Theme must be one of: light, dark, system',
      severity: 'error'
    });

    this.addRule({
      path: 'ui.language',
      validator: (value) => typeof value === 'string' && value.length > 0,
      message: 'Language must be specified',
      severity: 'error'
    });
  }
}

// Create singleton instance
export const configValidator = new ConfigValidator();

