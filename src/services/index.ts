// Centralized API Services Export
export { apiService } from './api';
export { taskManagementApi } from './task-management-api';
export { API_CONFIG, getApiBaseUrl, buildApiUrl } from './api-config';
export { ToastService, showToast } from './toast-service';

// Re-export commonly used types
export type { 
  LoginRequest, 
  LoginResponse, 
  User, 
  Tenant,
  WorkSessionStartRequest,
  WorkSessionStartResponse,
  WorkSessionEndRequest,
  WorkSessionEndResponse,
  TimeEntry,
  CurrentSessionData,
  CurrentSessionResponse,
  ApiError
} from './api';

export type {
  ApiTask,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskApiResponse
} from './task-management-api';

export type {
  ToastConfig,
  ToastType
} from './toast-service';
