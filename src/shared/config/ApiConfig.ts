import { configManager } from './ConfigManager';
import { getCurrentEnvironment, getEnvironmentConfig } from './EnvironmentConfig';

// API Configuration interface
export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
  headers: Record<string, string>;
}

// Get API configuration
export function getApiConfig(): ApiConfig {
  const config = configManager.get('api');
  
  return {
    baseUrl: config.baseUrl,
    timeout: config.timeout,
    retryAttempts: config.retryAttempts,
    retryDelay: config.retryDelay,
    headers: {
      'Content-Type': 'application/json',
      'Accept': '*/*',
      'User-Agent': `DoouraTimeDesk/${configManager.get('app').version}`
    }
  };
}

// Get API endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/profile'
  },
  
  // Time tracking
  TIMEDESK: {
    START: '/timedesk/start',
    END: '/timedesk/end',
    CURRENT: '/timedesk/current',
    HISTORY: '/timedesk/history',
    ENTRY: {
      START: '/timedesk/entry/start',
      END: '/timedesk/entry/end',
      SESSION: (sessionId: number) => `/timedesk/entry/session/${sessionId}`,
      ACTIVE: (sessionId: number) => `/timedesk/entry/session/${sessionId}/active`
    }
  },
  
  // Task management
  TASKS: {
    LIST: '/tasks',
    CREATE: '/tasks',
    GET: (id: string) => `/tasks/${id}`,
    UPDATE: (id: string) => `/tasks/${id}`,
    DELETE: (id: string) => `/tasks/${id}`,
    ASSIGN: (id: string) => `/tasks/${id}/assign`,
    STATUS: (id: string) => `/tasks/${id}/status`
  },
  
  // Screenshot
  SCREENSHOT: {
    UPLOAD: '/screenshot/upload',
    LIST: '/screenshot/list',
    DELETE: (id: string) => `/screenshot/${id}`,
    DOWNLOAD: (id: string) => `/screenshot/${id}/download`
  },
  
  // Reports
  REPORTS: {
    TIME_TRACKING: '/reports/time-tracking',
    PRODUCTIVITY: '/reports/productivity',
    EXPORT: '/reports/export'
  },
  
  // Admin
  ADMIN: {
    USERS: '/admin/users',
    SETTINGS: '/admin/settings',
    SYSTEM_INFO: '/admin/system-info',
    AUDIT_LOGS: '/admin/audit-logs'
  }
} as const;

// Build full API URL
export function buildApiUrl(endpoint: string): string {
  const config = getApiConfig();
  return `${config.baseUrl}${endpoint}`;
}

// Get environment-specific API configuration
export function getEnvironmentApiConfig() {
  const env = getCurrentEnvironment();
  const envConfig = getEnvironmentConfig();
  
  return {
    baseUrl: envConfig.api.baseUrl,
    timeout: envConfig.api.timeout,
    debug: envConfig.api.debug
  };
}

// API configuration for different environments
export const ENVIRONMENT_API_CONFIG = {
  development: {
    baseUrl: 'http://localhost:3001/api/v1',
    timeout: 10000,
    debug: true
  },
  staging: {
    baseUrl: 'https://staging-api.dooura.com/api/v1',
    timeout: 15000,
    debug: true
  },
  production: {
    baseUrl: 'https://dooura.fluxionsolution.com/api/v1',
    timeout: 30000,
    debug: false
  }
} as const;

// Get current API configuration based on environment
export function getCurrentApiConfig() {
  const env = getCurrentEnvironment();
  return ENVIRONMENT_API_CONFIG[env];
}
