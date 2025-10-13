import { API_CONFIG } from './api-config';
import { tokenService } from './tokenService';

// API Configuration - now imported from centralized config
const API_BASE_URL = API_CONFIG.BASE_URL;

// Types for API responses
export interface LoginRequest {
  email: string;
  password: string;
}

export interface User {
  clientId: number;
  userId: number;
  userName: string;
  email: string;
  hourlyRate: number;
  skills: string | null;
  role: string;
}

export interface Tenant {
  clientId: number;
  name: string;
  isValid: boolean;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
    tenant: Tenant;
  };
  errors: any;
  timestamp: string;
  statusCode: number;
  traceId: string;
}

export interface WorkSessionStartRequest {
  userId: number;
  checkInTime: string;
}

export interface WorkSessionStartResponse {
  success: boolean;
  message: string;
  data: {
    sessionId: number;
    userId: number;
    checkInTime: string;
    checkOutTime: string | null;
    totalWorkingTime: number | null;
    totalBreakTime: number | null;
    totalLunchTime: number | null;
    status: string;
    currentActivity: string;
    currentActivityStartTime: string;
    sessionDate: string;
    notes: string | null;
  };
  errors: any;
  timestamp: string;
  statusCode: number;
  traceId: string;
}

export interface WorkSessionEndRequest {
  sessionId: number;
  checkOutTime: string;
  notes?: string;
}

export interface WorkSessionEndResponse {
  success: boolean;
  message: string;
  data: {
    sessionId: number;
    userId: number;
    checkInTime: string;
    checkOutTime: string;
    totalWorkingTime: number;
    totalBreakTime: number;
    totalLunchTime: number;
    status: string;
    currentActivity: string | null;
    currentActivityStartTime: string | null;
    sessionDate: string;
    notes: string | null;
  };
  errors: any;
  timestamp: string;
  statusCode: number;
  traceId: string;
}

// Time Entry Types
export interface TimeEntryStartRequest {
  sessionId: number;
  entryType: string;
  startTime: string;
  notes?: string;
}

export interface TimeEntryStartResponse {
  success: boolean;
  message: string;
  data: {
    timeEntryId: number;
    sessionId: number;
    entryType: string;
    startTime: string;
    endTime: string | null;
    duration: number | null;
    isActive: boolean;
    notes: string;
  };
  errors: any;
  timestamp: string;
  statusCode: number;
  traceId: string;
}

export interface TimeEntryEndRequest {
  sessionId: number;
  entryType: string;
  endTime: string;
  notes?: string;
}

export interface TimeEntryEndResponse {
  success: boolean;
  message: string;
  data: {
    timeEntryId: number;
    sessionId: number;
    entryType: string;
    startTime: string;
    endTime: string;
    duration: number;
    isActive: boolean;
    notes: string;
  };
  errors: any;
  timestamp: string;
  statusCode: number;
  traceId: string;
}

export interface TimeEntry {
  timeEntryId: number;
  sessionId: number;
  entryType: string;
  startTime: string;
  endTime: string | null;
  duration: number | null;
  isActive: boolean;
  notes: string;
}

export interface TimeEntriesResponse {
  success: boolean;
  message: string;
  data: TimeEntry[];
  errors: any;
  timestamp: string;
  statusCode: number;
  traceId: string;
}

// Current Session Types
export interface CurrentSessionData {
  sessionId: number;
  userId: number;
  checkInTime: string;
  checkOutTime: string | null;
  totalWorkingTime: number;
  totalBreakTime: number;
  totalLunchTime: number;
  status: string;
  currentActivity: string;
  currentActivityStartTime: string;
  sessionDate: string;
  notes: string | null;
}

export interface CurrentSessionResponse {
  success: boolean;
  message: string;
  data: CurrentSessionData;
  errors: any;
  timestamp: string;
  statusCode: number;
  traceId: string;
}

export class ApiError extends Error {
  statusCode?: number;
  errors?: any;

  constructor(message: string, statusCode?: number, errors?: any) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

// API Service Class
class ApiService {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
    this.loadTokenFromStorage();
  }

  // Load token from localStorage on initialization
  private loadTokenFromStorage() {
    const storedToken = localStorage.getItem('auth_token');
    if (storedToken) {
      this.token = storedToken;
    }
  }

  // Store token in localStorage and memory (public method for external use)
  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  // Remove token from localStorage and memory
  private clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
  }

  // Set logout callback for token expiration
  setLogoutCallback(callback: () => void) {
    tokenService.setLogoutCallback(callback);
  }

  // Validate current token
  validateCurrentToken(): boolean {
    return tokenService.validateToken(this.token);
  }

  // Get current token
  getToken(): string | null {
    return this.token;
  }

  // Get stored user data
  getUserData(): User | null {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch {
        return null;
      }
    }
    return null;
  }

  // Get current user ID
  getCurrentUserId(): number | null {
    const userData = this.getUserData();
    return userData ? userData.userId : null;
  }

  // Store user data
  private setUserData(user: User) {
    localStorage.setItem('user_data', JSON.stringify(user));
  }

  // Clear user data
  private clearUserData() {
    localStorage.removeItem('user_data');
  }

  // Generic fetch method with error handling
  private async fetchApi<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
      'accept': '*/*',
    };

    // Add authorization header if token exists
    if (this.token) {
      defaultHeaders['Authorization'] = `Bearer ${this.token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    // Development mode logging
    if (isDevelopment) {
      console.log('🌐 [FETCH] Making API request:', {
        url,
        method: options.method || 'GET',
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
      if (isDevelopment) {
        console.log('📡 [FETCH] Response received:', {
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
        // Handle cases where response is not valid JSON (like 401 with empty body)
        console.error('❌ [FETCH] JSON parsing failed:', jsonError);
        data = {
          success: false,
          message: `HTTP ${response.status}: ${response.statusText}`,
          statusCode: response.status
        };
      }
      
      // Development mode logging
      if (isDevelopment) {
        console.log('📊 [FETCH] Response data:', data);
      }
      
      if (!response.ok) {
        // Always log errors, even in production
        console.error('❌ [FETCH] API Error:', {
          status: response.status,
          statusText: response.statusText,
          data
        });
        
        // Handle 401 Unauthorized - token expired or invalid
        if (response.status === 401) {
          console.warn('🔐 [FETCH] Unauthorized access - token may be expired');
          this.clearToken();
          // The token service will handle the logout callback
          tokenService.validateToken(null);
          throw new ApiError('Session expired. Please log in again.', 401);
        }
        
        // Handle API error response format
        if (data.errors && Array.isArray(data.errors)) {
          throw new ApiError(
            data.message || 'API Error',
            data.statusCode || response.status,
            data.errors
          );
        }
        throw new ApiError(
          data.message || `HTTP error! status: ${response.status}`,
          data.statusCode || response.status
        );
      }

      // Development mode logging
      if (isDevelopment) {
        console.log('✅ [FETCH] Request successful');
      }
      return data;
    } catch (error) {
      // Always log errors, even in production
      console.error('❌ [FETCH] Request failed:', error);
      
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof Error) {
        throw new ApiError(error.message);
      }
      throw new ApiError('An unexpected error occurred');
    }
  }

  // Login method
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await this.fetchApi<LoginResponse>(API_CONFIG.AUTH.LOGIN, {
        method: 'POST',
        body: JSON.stringify(credentials),
      });

      if (response.success && response.data.token) {
        // Store token and user data
        this.setToken(response.data.token);
        this.setUserData(response.data.user);
        
        return response;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Login failed'
      );
    }
  }

  // Logout method
  logout() {
    this.clearToken();
    this.clearUserData();
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.token !== null;
  }

  // Get authorization headers for authenticated requests
  getAuthHeaders(): HeadersInit {
    if (!this.token) {
      return {};
    }
    
    return {
      'Authorization': `Bearer ${this.token}`,
    };
  }

  // Start work session
  async startWorkSession(request: WorkSessionStartRequest): Promise<WorkSessionStartResponse> {
    try {
      const response = await this.fetchApi<WorkSessionStartResponse>(API_CONFIG.TIMEDESK.START, {
        method: 'POST',
        body: JSON.stringify(request),
      });

      if (response.success) {
        return response;
      } else {
        throw new ApiError(
          response.message || 'Failed to start work session',
          response.statusCode,
          response.errors
        );
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Failed to start work session'
      );
    }
  }

  // End work session
  async endWorkSession(request: WorkSessionEndRequest): Promise<WorkSessionEndResponse> {
    try {
      const response = await this.fetchApi<WorkSessionEndResponse>(API_CONFIG.TIMEDESK.END, {
        method: 'POST',
        body: JSON.stringify(request),
      });

      if (response.success) {
        return response;
      } else {
        throw new ApiError(
          response.message || 'Failed to end work session',
          response.statusCode,
          response.errors
        );
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Failed to end work session'
      );
    }
  }

  // Start time entry
  async startTimeEntry(request: TimeEntryStartRequest): Promise<TimeEntryStartResponse> {
    try {
      const response = await this.fetchApi<TimeEntryStartResponse>(API_CONFIG.TIMEDESK.ENTRY.START, {
        method: 'POST',
        body: JSON.stringify(request),
      });

      if (response.success) {
        return response;
      } else {
        throw new ApiError(
          response.message || 'Failed to start time entry',
          response.statusCode,
          response.errors
        );
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Failed to start time entry'
      );
    }
  }

  // End time entry
  async endTimeEntry(request: TimeEntryEndRequest): Promise<TimeEntryEndResponse> {
    try {
      const response = await this.fetchApi<TimeEntryEndResponse>(API_CONFIG.TIMEDESK.ENTRY.END, {
        method: 'POST',
        body: JSON.stringify(request),
      });

      if (response.success) {
        return response;
      } else {
        throw new ApiError(
          response.message || 'Failed to end time entry',
          response.statusCode,
          response.errors
        );
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Failed to end time entry'
      );
    }
  }

  // Get time entries for a session
  async getTimeEntries(sessionId: number): Promise<TimeEntriesResponse> {
    try {
      const response = await this.fetchApi<TimeEntriesResponse>(API_CONFIG.TIMEDESK.ENTRY.SESSION(sessionId), {
        method: 'GET',
      });

      if (response.success) {
        return response;
      } else {
        throw new ApiError(
          response.message || 'Failed to get time entries',
          response.statusCode,
          response.errors
        );
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Failed to get time entries'
      );
    }
  }

  // Get active time entry
  async getActiveTimeEntry(sessionId: number): Promise<TimeEntryStartResponse | null> {
    try {
      const response = await this.fetchApi<TimeEntriesResponse>(API_CONFIG.TIMEDESK.ENTRY.ACTIVE(sessionId), {
        method: 'GET',
      });

      if (response.success && response.data.length > 0) {
        const activeEntry = response.data.find(entry => entry.isActive);
        if (activeEntry) {
          return {
            success: true,
            message: 'Active time entry found',
            data: activeEntry,
            errors: null,
            timestamp: response.timestamp,
            statusCode: response.statusCode,
            traceId: response.traceId
          };
        }
      }
      return null;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Failed to get active time entry'
      );
    }
  }

  // Get current work session
  async getCurrentSession(userId?: number, sessionId?: number): Promise<CurrentSessionResponse> {
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    try {
      const userIdParam = userId || this.getCurrentUserId();
      
      // Development mode logging
      if (isDevelopment) {
        console.log('🌐 [API] getCurrentSession request:', {
          userId,
          userIdParam,
          sessionId,
          token: this.token ? `${this.token.substring(0, 20)}...` : 'NO TOKEN',
          endpoint: `/timedesk/current?userId=${userIdParam}${sessionId ? `&sessionId=${sessionId}` : ''}`
        });
      }
      
      if (!userIdParam) {
        console.error('❌ [API] getCurrentSession failed: User ID is required');
        throw new ApiError('User ID is required to get current session');
      }

      // Build the endpoint with both userId and sessionId if provided
      const endpoint = `${API_CONFIG.TIMEDESK.CURRENT}?userId=${userIdParam}${sessionId ? `&sessionId=${sessionId}` : ''}`;
      
      const response = await this.fetchApi<CurrentSessionResponse>(endpoint, {
        method: 'GET',
      });

      // Development mode logging
      if (isDevelopment) {
        console.log('📡 [API] getCurrentSession response:', {
          success: response.success,
          statusCode: response.statusCode,
          message: response.message,
          data: response.data,
          timestamp: response.timestamp,
          traceId: response.traceId
        });
      }

      if (response.success) {
        return response;
      } else {
        // Always log errors, even in production
        console.error('❌ [API] getCurrentSession failed:', {
          message: response.message,
          statusCode: response.statusCode,
          errors: response.errors
        });
        throw new ApiError(
          response.message || 'Failed to get current session',
          response.statusCode,
          response.errors
        );
      }
    } catch (error) {
      // Always log errors, even in production
      console.error('❌ [API] getCurrentSession error:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Failed to get current session'
      );
    }
  }

  // Make authenticated API calls
  async authenticatedRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    if (!this.token) {
      throw new ApiError('Not authenticated');
    }

    return this.fetchApi<T>(endpoint, options);
  }
}

// Create singleton instance
export const apiService = new ApiService();
