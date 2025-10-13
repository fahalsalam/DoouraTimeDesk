# Configuration Management System

This document explains the comprehensive configuration management system for the Dooura TimeDesk application.

## Overview

The configuration system is designed to be:
- **Centralized**: All configuration in one place
- **Type-safe**: Full TypeScript support
- **Environment-aware**: Different configs for dev/staging/production
- **Validated**: Built-in validation and error handling
- **Reactive**: Real-time updates across the application
- **Persistent**: Automatic saving and loading

## Architecture

```
src/shared/config/
├── ConfigManager.ts          # Main configuration manager
├── EnvironmentConfig.ts       # Environment-specific settings
├── FeatureFlags.ts           # Feature flag management
├── ConfigValidator.ts        # Configuration validation
├── ApiConfig.ts              # API configuration
└── README.md                 # This documentation
```

## Configuration Layers

### 1. Core Configuration (`ConfigManager.ts`)

The main configuration manager that handles:
- Loading and saving configuration
- Environment detection
- Event emission for changes
- Validation

```typescript
import { configManager } from '../shared/config/ConfigManager';

// Get configuration
const apiConfig = configManager.get('api');
const baseUrl = configManager.getNested('api', 'baseUrl');

// Update configuration
configManager.set('api', { baseUrl: 'https://new-api.com' });
configManager.setNested('api', 'timeout', 30000);

// Validate configuration
const result = configManager.validate();
```

### 2. Environment Configuration (`EnvironmentConfig.ts`)

Environment-specific settings that override defaults:

```typescript
import { getEnvironmentConfig, getCurrentEnvironment } from '../shared/config/EnvironmentConfig';

const env = getCurrentEnvironment(); // 'development' | 'staging' | 'production'
const config = getEnvironmentConfig();
```

### 3. Feature Flags (`FeatureFlags.ts`)

Enable/disable features dynamically:

```typescript
import { featureFlagManager } from '../shared/config/FeatureFlags';

// Check if feature is enabled
const isEnabled = featureFlagManager.isEnabled('timeTracking.breakTracking');

// Update feature flags
featureFlagManager.update({
  timeTracking: {
    breakTracking: true,
    lunchTracking: false
  }
});
```

### 4. API Configuration (`ApiConfig.ts`)

Centralized API endpoint management:

```typescript
import { getApiConfig, buildApiUrl, API_ENDPOINTS } from '../shared/config/ApiConfig';

const config = getApiConfig();
const loginUrl = buildApiUrl(API_ENDPOINTS.AUTH.LOGIN);
```

## Usage in Components

### Using Configuration Hooks

```typescript
import { useConfig, useFeatureFlags } from '../hooks/useConfig';

function MyComponent() {
  const { config, updateNestedConfig } = useConfig();
  const { isFeatureEnabled } = useFeatureFlags();
  
  const handleApiUrlChange = (url: string) => {
    updateNestedConfig('api', 'baseUrl', url);
  };
  
  const canUseFeature = isFeatureEnabled('timeTracking.breakTracking');
  
  return (
    <div>
      <input 
        value={config.api.baseUrl}
        onChange={(e) => handleApiUrlChange(e.target.value)}
      />
      {canUseFeature && <BreakTrackingComponent />}
    </div>
  );
}
```

### Using Configuration Store

```typescript
import { useConfigStore } from '../stores/ConfigStore';

function MyComponent() {
  const { 
    config, 
    updateConfig, 
    isFeatureEnabled, 
    validateConfig 
  } = useConfigStore();
  
  const handleSave = () => {
    const result = validateConfig();
    if (result.isValid) {
      // Save configuration
    }
  };
  
  return (
    <div>
      {/* Configuration UI */}
    </div>
  );
}
```

## Configuration Structure

### App Configuration

```typescript
interface AppConfig {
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
```

### Feature Flags

```typescript
interface FeatureFlags {
  timeTracking: {
    enabled: boolean;
    breakTracking: boolean;
    lunchTracking: boolean;
    overtimeTracking: boolean;
    autoSave: boolean;
  };
  screenshot: {
    enabled: boolean;
    autoCapture: boolean;
    manualCapture: boolean;
    uploadEnabled: boolean;
    compression: boolean;
  };
  taskManagement: {
    enabled: boolean;
    kanbanView: boolean;
    calendarView: boolean;
    timeEstimation: boolean;
    taskTemplates: boolean;
  };
  admin: {
    enabled: boolean;
    userManagement: boolean;
    reportGeneration: boolean;
    systemSettings: boolean;
    auditLogs: boolean;
  };
  ui: {
    darkMode: boolean;
    notifications: boolean;
    soundEffects: boolean;
    animations: boolean;
    compactMode: boolean;
  };
  integrations: {
    windowsService: boolean;
    apiIntegration: boolean;
    fileExport: boolean;
    emailReports: boolean;
  };
}
```

## Environment-Specific Configuration

### Development
- API: `http://localhost:3001/api/v1`
- Debug: Enabled
- Screenshot: Enabled with 30s interval
- All features enabled

### Staging
- API: `https://staging-api.dooura.com/api/v1`
- Debug: Enabled
- Screenshot: Enabled with 2min interval
- Most features enabled

### Production
- API: `https://dooura.fluxionsolution.com/api/v1`
- Debug: Disabled
- Screenshot: Disabled by default
- Limited features enabled

## Validation

The configuration system includes built-in validation:

```typescript
const result = configManager.validate();
if (result.isValid) {
  console.log('Configuration is valid');
} else {
  console.error('Configuration errors:', result.errors);
  console.warn('Configuration warnings:', result.warnings);
}
```

### Validation Rules

- **API URL**: Must be a valid URL
- **Timeout**: Must be positive number
- **Screenshot Quality**: Must be between 10-100
- **Service Name**: Must contain only alphanumeric characters
- **Theme**: Must be one of: light, dark, system

## Best Practices

### 1. Use Hooks for Components
```typescript
// ✅ Good
const { config, updateConfig } = useConfig();

// ❌ Avoid
const config = configManager.getAll();
```

### 2. Validate Before Saving
```typescript
const handleSave = () => {
  const result = validateConfig();
  if (result.isValid) {
    // Save configuration
  } else {
    // Show errors
  }
};
```

### 3. Use Feature Flags for Conditional Rendering
```typescript
// ✅ Good
{isFeatureEnabled('timeTracking.breakTracking') && <BreakComponent />}

// ❌ Avoid
{config.features.timeTracking.breakTracking && <BreakComponent />}
```

### 4. Environment-Specific Configuration
```typescript
// ✅ Good
const apiConfig = getEnvironmentApiConfig();

// ❌ Avoid
const apiConfig = {
  baseUrl: process.env.NODE_ENV === 'production' 
    ? 'https://prod-api.com' 
    : 'http://localhost:3001'
};
```

## Migration from Old Configuration

### Step 1: Replace Direct API Configuration
```typescript
// ❌ Old way
const API_BASE_URL = 'https://api.example.com';

// ✅ New way
const { baseUrl } = useApiConfig();
```

### Step 2: Replace Feature Checks
```typescript
// ❌ Old way
const isAdmin = user.role === 'admin';

// ✅ New way
const isAdmin = isFeatureEnabled('admin.enabled') && user.role === 'admin';
```

### Step 3: Replace Environment Checks
```typescript
// ❌ Old way
const isDev = process.env.NODE_ENV === 'development';

// ✅ New way
const isDev = getCurrentEnvironment() === 'development';
```

## Troubleshooting

### Common Issues

1. **Configuration not loading**
   - Check if localStorage is available
   - Verify Electron IPC is working

2. **Validation errors**
   - Check configuration values
   - Use the validation result to identify issues

3. **Feature flags not working**
   - Verify feature flag path is correct
   - Check if feature is enabled in current environment

### Debug Configuration

```typescript
// Enable debug mode
configManager.set('app', { ...configManager.get('app'), debug: true });

// Log current configuration
console.log('Current config:', configManager.getAll());

// Log feature flags
console.log('Feature flags:', featureFlagManager.getAll());
```

## Conclusion

This configuration management system provides a robust, type-safe, and maintainable way to manage application settings. It supports multiple environments, feature flags, validation, and real-time updates, making it perfect for enterprise applications.

