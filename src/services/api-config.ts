// Centralized API Configuration
export const API_CONFIG = {
  BASE_URL: 'https://dooura.fluxionsolution.com/api/v1',
  
  // Authentication endpoints
  AUTH: {
    LOGIN: '/auth/login',
  },
  
  // Time desk endpoints
  TIMEDESK: {
    START: '/timedesk/start',
    END: '/timedesk/end',
    CURRENT: '/timedesk/current',
    ENTRY: {
      START: '/timedesk/entry/start',
      END: '/timedesk/entry/end',
      SESSION: (sessionId: number) => `/timedesk/entry/session/${sessionId}`,
      ACTIVE: (sessionId: number) => `/timedesk/entry/session/${sessionId}/active`,
    }
  },
  
  // Task management endpoints
  TASK_MANAGEMENT: {
    TASKS: '/taskmanagement/tasks',
    TASK: (taskId?: string | number) => taskId ? `/taskmanagement/task/${taskId}` : '/taskmanagement/task',
  },
  
  // Default headers
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'accept': '*/*',
  }
} as const;

// Environment-based configuration
export const getApiBaseUrl = (): string => {
  // In development, you might want to use a different URL
  if (process.env.NODE_ENV === 'development') {
    return API_CONFIG.BASE_URL;
  }
  return API_CONFIG.BASE_URL;
};

// Helper function to build full URLs
export const buildApiUrl = (endpoint: string): string => {
  return `${getApiBaseUrl()}${endpoint}`;
};
