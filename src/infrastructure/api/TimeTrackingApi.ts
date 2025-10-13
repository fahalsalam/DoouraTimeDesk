import { TimeSession } from '../../core/entities/TimeSession';
import { User } from '../../core/entities/User';
import { getApiConfig, buildApiUrl, API_ENDPOINTS } from '../../shared/config/ApiConfig';

export interface WorkSessionStartRequest {
  userId: number;
  checkInTime: string;
}

export interface WorkSessionEndRequest {
  sessionId: number;
  checkOutTime: string;
  notes?: string;
}

export interface TimeEntryStartRequest {
  sessionId: number;
  entryType: string;
  startTime: string;
  notes?: string;
}

export interface TimeEntryEndRequest {
  sessionId: number;
  entryType: string;
  endTime: string;
  notes?: string;
}

export class TimeTrackingApi {
  private config: ReturnType<typeof getApiConfig>;
  private token: string | null = null;

  constructor() {
    this.config = getApiConfig();
    this.loadToken();
  }

  private loadToken(): void {
    this.token = localStorage.getItem('auth_token');
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'accept': '*/*',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  async startWorkSession(request: WorkSessionStartRequest): Promise<TimeSession> {
    const response = await fetch(buildApiUrl(API_ENDPOINTS.TIMEDESK.START), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Failed to start work session: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  }

  async endWorkSession(request: WorkSessionEndRequest): Promise<TimeSession> {
    const response = await fetch(buildApiUrl(API_ENDPOINTS.TIMEDESK.END), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Failed to end work session: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  }

  async startTimeEntry(request: TimeEntryStartRequest): Promise<any> {
    const response = await fetch(buildApiUrl(API_ENDPOINTS.TIMEDESK.ENTRY.START), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Failed to start time entry: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  }

  async endTimeEntry(request: TimeEntryEndRequest): Promise<any> {
    const response = await fetch(buildApiUrl(API_ENDPOINTS.TIMEDESK.ENTRY.END), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Failed to end time entry: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  }

  async getCurrentSession(userId: number, sessionId?: number): Promise<TimeSession | null> {
    const endpoint = `${buildApiUrl(API_ENDPOINTS.TIMEDESK.CURRENT)}?userId=${userId}${sessionId ? `&sessionId=${sessionId}` : ''}`;
    
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`Failed to get current session: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  }

  async getTimeEntries(sessionId: number): Promise<any[]> {
    const response = await fetch(buildApiUrl(API_ENDPOINTS.TIMEDESK.ENTRY.SESSION(sessionId)), {
      method: 'GET',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to get time entries: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  }
}
