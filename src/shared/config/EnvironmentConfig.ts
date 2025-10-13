// Environment-specific configuration
export interface EnvironmentConfig {
  development: {
    api: {
      baseUrl: string;
      timeout: number;
      debug: boolean;
    };
    app: {
      debug: boolean;
      logLevel: 'debug' | 'info' | 'warn' | 'error';
    };
    screenshot: {
      enabled: boolean;
      interval: number;
      quality: number;
    };
  };
  staging: {
    api: {
      baseUrl: string;
      timeout: number;
      debug: boolean;
    };
    app: {
      debug: boolean;
      logLevel: 'info' | 'warn' | 'error';
    };
    screenshot: {
      enabled: boolean;
      interval: number;
      quality: number;
    };
  };
  production: {
    api: {
      baseUrl: string;
      timeout: number;
      debug: boolean;
    };
    app: {
      debug: boolean;
      logLevel: 'warn' | 'error';
    };
    screenshot: {
      enabled: boolean;
      interval: number;
      quality: number;
    };
  };
}

export const ENVIRONMENT_CONFIG: EnvironmentConfig = {
  development: {
    api: {
      baseUrl: 'http://localhost:3001/api/v1',
      timeout: 10000,
      debug: true
    },
    app: {
      debug: true,
      logLevel: 'debug'
    },
    screenshot: {
      enabled: true,
      interval: 30000, // 30 seconds for testing
      quality: 60
    }
  },
  staging: {
    api: {
      baseUrl: 'https://staging-api.dooura.com/api/v1',
      timeout: 15000,
      debug: true
    },
    app: {
      debug: true,
      logLevel: 'info'
    },
    screenshot: {
      enabled: true,
      interval: 2 * 60 * 1000, // 2 minutes
      quality: 70
    }
  },
  production: {
    api: {
      baseUrl: 'https://dooura.fluxionsolution.com/api/v1',
      timeout: 30000,
      debug: false
    },
    app: {
      debug: false,
      logLevel: 'warn'
    },
    screenshot: {
      enabled: false, // Disabled by default in production
      interval: 2 * 60 * 1000, // 2 minutes
      quality: 80
    }
  }
};

// Get current environment
export function getCurrentEnvironment(): keyof EnvironmentConfig {
  const env = process.env.NODE_ENV || 'development';
  return env as keyof EnvironmentConfig;
}

// Get environment-specific configuration
export function getEnvironmentConfig() {
  const env = getCurrentEnvironment();
  return ENVIRONMENT_CONFIG[env];
}

// Check if running in development
export function isDevelopment(): boolean {
  return getCurrentEnvironment() === 'development';
}

// Check if running in production
export function isProduction(): boolean {
  return getCurrentEnvironment() === 'production';
}

// Check if running in staging
export function isStaging(): boolean {
  return getCurrentEnvironment() === 'staging';
}

