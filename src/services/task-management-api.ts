import { API_CONFIG, buildApiUrl } from './api-config';
import { ApiError, apiService } from './api';
import { ToastService } from './toast-service';

// Task Management API Types
export interface ApiTask {
  taskID: number;
  tasktitle: string;
  taskDescription: string;
  taskstatus: string;
  taskPriority: string;
  taskAssigneID: number;
  assigneeName: string | null;
  due_date: string | null;
  estimated_hours: number;
  actual_hours?: number;
  notes: string;
  created_at: string;
  created_by?: number;
  isActive: boolean;
}

export interface CreateTaskRequest {
  tasktitle: string;
  taskDescription: string;
  taskstatus: string;
  taskPriority: string;
  taskAssigneID: number;
  due_date: string | null;
  estimated_hours: number;
  actual_hours: number;
  notes: string;
  created_by: number;
}

export interface UpdateTaskRequest {
  tasktitle: string;
  taskDescription: string;
  taskstatus: string;
  taskPriority: string;
  taskAssigneID: number;
  due_date: string | null;
  estimated_hours: number | null;
  actual_hours: number | null;
  notes: string;
}

export interface TaskApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  errors: any;
  timestamp: string;
  statusCode: number;
  traceId: string;
}

// Task Management API Service
export class TaskManagementApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
  }

  // Get current token from the main API service
  private getToken(): string | null {
    return apiService.getToken();
  }

  // Set authentication token (delegate to main API service)
  setToken(token: string): void {
    apiService.setToken(token);
  }

  // Clear authentication token (delegate to main API service)
  clearToken(): void {
    apiService.logout();
  }

  // Sync token from main API service (useful for initialization)
  syncTokenFromMainService(): void {
    // This method ensures the token is available from the main service
    // The getToken() method already delegates to apiService.getToken()
    // This is just for explicit synchronization if needed
  }

  // Generic fetch method with error handling
  private async fetchApi<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = buildApiUrl(endpoint);
    
    const defaultHeaders: HeadersInit = {
      ...API_CONFIG.DEFAULT_HEADERS,
    };

    // Add authorization header if token exists
    const token = this.getToken();
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    // Development mode logging
    if (process.env.NODE_ENV === 'development') {
      const token = this.getToken();
      console.log('🌐 [TASK API] Making request:', {
        url,
        method: options.method || 'GET',
        hasToken: !!token,
        tokenPreview: token ? `${token.substring(0, 20)}...` : 'NO TOKEN',
        headers: {
          ...config.headers,
          'Authorization': (config.headers as any)?.['Authorization'] ? 
            `${(config.headers as any)['Authorization'].toString().substring(0, 20)}...` : 
            'NO AUTH'
        },
        body: options.body ? JSON.parse(options.body as string) : undefined
      });
    }

    try {
      const response = await fetch(url, config);
      
      // Development mode logging
      if (process.env.NODE_ENV === 'development') {
        console.log('📡 [TASK API] Response received:', {
          status: response.status,
          statusText: response.statusText,
          ok: response.ok,
          headers: Object.fromEntries(response.headers.entries())
        });
      }
      
      let data;
      try {
        data = await response.json();
      } catch (jsonError) {
        console.error('❌ [TASK API] JSON parsing failed:', jsonError);
        data = {
          success: false,
          message: `HTTP ${response.status}: ${response.statusText}`,
          statusCode: response.status
        };
      }
      
      // Development mode logging
      if (process.env.NODE_ENV === 'development') {
        console.log('📊 [TASK API] Response data:', data);
      }
      
      if (!response.ok) {
        console.error('❌ [TASK API] API Error:', {
          status: response.status,
          statusText: response.statusText,
          data
        });
        
        if (data.errors && Array.isArray(data.errors)) {
          throw new ApiError(
            data.message || 'Task API Error',
            data.statusCode || response.status,
            data.errors
          );
        }
        throw new ApiError(
          data.message || `HTTP error! status: ${response.status}`,
          data.statusCode || response.status
        );
      }

      if (process.env.NODE_ENV === 'development') {
        console.log('✅ [TASK API] Request successful');
      }
      return data;
    } catch (error) {
      console.error('❌ [TASK API] Request failed:', error);
      
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof Error) {
        throw new ApiError(error.message);
      }
      throw new ApiError('An unexpected error occurred');
    }
  }

  // Get all tasks
  async getTasks(): Promise<TaskApiResponse<ApiTask[]>> {
    if (!this.getToken()) {
      throw new ApiError('No authentication token found');
    }

    return this.fetchApi<TaskApiResponse<ApiTask[]>>(
      API_CONFIG.TASK_MANAGEMENT.TASKS,
      { method: 'GET' }
    );
  }

  // Create a new task
  async createTask(taskData: CreateTaskRequest): Promise<TaskApiResponse<ApiTask>> {
    if (!this.getToken()) {
      throw new ApiError('No authentication token found');
    }

    return this.fetchApi<TaskApiResponse<ApiTask>>(
      API_CONFIG.TASK_MANAGEMENT.TASK(),
      {
        method: 'POST',
        body: JSON.stringify(taskData)
      }
    );
  }

  // Update an existing task
  async updateTask(taskId: string | number, taskData: UpdateTaskRequest): Promise<TaskApiResponse<ApiTask>> {
    if (!this.getToken()) {
      throw new ApiError('No authentication token found');
    }

    return this.fetchApi<TaskApiResponse<ApiTask>>(
      API_CONFIG.TASK_MANAGEMENT.TASK(taskId),
      {
        method: 'PUT',
        body: JSON.stringify(taskData)
      }
    );
  }

  // Delete a task (if endpoint exists)
  async deleteTask(taskId: string | number): Promise<TaskApiResponse<void>> {
    if (!this.getToken()) {
      throw new ApiError('No authentication token found');
    }

    return this.fetchApi<TaskApiResponse<void>>(
      API_CONFIG.TASK_MANAGEMENT.TASK(taskId),
      { method: 'DELETE' }
    );
  }

  // Get a single task by ID (if endpoint exists)
  async getTask(taskId: string | number): Promise<TaskApiResponse<ApiTask>> {
    if (!this.getToken()) {
      throw new ApiError('No authentication token found');
    }

    return this.fetchApi<TaskApiResponse<ApiTask>>(
      API_CONFIG.TASK_MANAGEMENT.TASK(taskId),
      { method: 'GET' }
    );
  }
}

// Create singleton instance
export const taskManagementApi = new TaskManagementApiService();
