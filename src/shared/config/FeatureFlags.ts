// Feature flags configuration
export interface FeatureFlags {
  // Time tracking features
  timeTracking: {
    enabled: boolean;
    breakTracking: boolean;
    lunchTracking: boolean;
    overtimeTracking: boolean;
    autoSave: boolean;
  };
  
  // Screenshot features
  screenshot: {
    enabled: boolean;
    autoCapture: boolean;
    manualCapture: boolean;
    uploadEnabled: boolean;
    compression: boolean;
  };
  
  // Task management features
  taskManagement: {
    enabled: boolean;
    kanbanView: boolean;
    calendarView: boolean;
    timeEstimation: boolean;
    taskTemplates: boolean;
  };
  
  // Admin features
  admin: {
    enabled: boolean;
    userManagement: boolean;
    reportGeneration: boolean;
    systemSettings: boolean;
    auditLogs: boolean;
  };
  
  // UI features
  ui: {
    darkMode: boolean;
    notifications: boolean;
    soundEffects: boolean;
    animations: boolean;
    compactMode: boolean;
  };
  
  // Integration features
  integrations: {
    windowsService: boolean;
    apiIntegration: boolean;
    fileExport: boolean;
    emailReports: boolean;
  };
}

// Default feature flags
export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  timeTracking: {
    enabled: true,
    breakTracking: true,
    lunchTracking: true,
    overtimeTracking: false,
    autoSave: true
  },
  screenshot: {
    enabled: false,
    autoCapture: false,
    manualCapture: true,
    uploadEnabled: false,
    compression: true
  },
  taskManagement: {
    enabled: true,
    kanbanView: true,
    calendarView: false,
    timeEstimation: true,
    taskTemplates: false
  },
  admin: {
    enabled: false,
    userManagement: false,
    reportGeneration: false,
    systemSettings: false,
    auditLogs: false
  },
  ui: {
    darkMode: true,
    notifications: true,
    soundEffects: false,
    animations: true,
    compactMode: false
  },
  integrations: {
    windowsService: true,
    apiIntegration: true,
    fileExport: true,
    emailReports: false
  }
};

// Environment-specific feature flags
export const ENVIRONMENT_FEATURE_FLAGS: Record<string, Partial<FeatureFlags>> = {
  development: {
    timeTracking: {
      enabled: true,
      breakTracking: true,
      lunchTracking: true,
      overtimeTracking: true,
      autoSave: true
    },
    screenshot: {
      enabled: true,
      autoCapture: true,
      manualCapture: true,
      uploadEnabled: false,
      compression: false
    },
    admin: {
      enabled: true,
      userManagement: true,
      reportGeneration: true,
      systemSettings: true,
      auditLogs: true
    },
    ui: {
      darkMode: true,
      notifications: true,
      soundEffects: true,
      animations: true,
      compactMode: false
    }
  },
  staging: {
    timeTracking: {
      enabled: true,
      breakTracking: true,
      lunchTracking: true,
      overtimeTracking: false,
      autoSave: true
    },
    screenshot: {
      enabled: true,
      autoCapture: true,
      manualCapture: true,
      uploadEnabled: true,
      compression: true
    },
    admin: {
      enabled: true,
      userManagement: true,
      reportGeneration: true,
      systemSettings: true,
      auditLogs: true
    }
  },
  production: {
    timeTracking: {
      enabled: true,
      breakTracking: true,
      lunchTracking: true,
      overtimeTracking: false,
      autoSave: true
    },
    screenshot: {
      enabled: false,
      autoCapture: false,
      manualCapture: true,
      uploadEnabled: false,
      compression: true
    },
    admin: {
      enabled: false,
      userManagement: false,
      reportGeneration: false,
      systemSettings: false,
      auditLogs: false
    },
    ui: {
      darkMode: true,
      notifications: true,
      soundEffects: false,
      animations: false,
      compactMode: false
    }
  }
};

// Feature flag manager
export class FeatureFlagManager {
  private flags: FeatureFlags;
  private environment: string;

  constructor() {
    this.environment = process.env.NODE_ENV || 'development';
    this.flags = this.loadFeatureFlags();
  }

  // Check if a feature is enabled
  isEnabled(path: string): boolean {
    const keys = path.split('.');
    let current: any = this.flags;
    
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return false;
      }
    }
    
    return Boolean(current);
  }

  // Get all feature flags
  getAll(): FeatureFlags {
    return { ...this.flags };
  }

  // Update feature flags
  update(flags: Partial<FeatureFlags>): void {
    this.flags = { ...this.flags, ...flags };
    this.saveFeatureFlags();
  }

  // Reset to defaults
  reset(): void {
    this.flags = { ...DEFAULT_FEATURE_FLAGS };
    this.saveFeatureFlags();
  }

  // Load feature flags
  private loadFeatureFlags(): FeatureFlags {
    try {
      // Try to load from localStorage
      const stored = localStorage.getItem('feature_flags');
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...DEFAULT_FEATURE_FLAGS, ...parsed };
      }
    } catch (error) {
      console.error('Failed to load feature flags:', error);
    }

    // Load environment-specific flags
    const envFlags = ENVIRONMENT_FEATURE_FLAGS[this.environment] || {};
    return { ...DEFAULT_FEATURE_FLAGS, ...envFlags };
  }

  // Save feature flags
  private saveFeatureFlags(): void {
    try {
      localStorage.setItem('feature_flags', JSON.stringify(this.flags));
    } catch (error) {
      console.error('Failed to save feature flags:', error);
    }
  }
}

// Create singleton instance
export const featureFlagManager = new FeatureFlagManager();

