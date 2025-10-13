// Core types for the Dooura TimeDesk application

export interface AppSettings {
  employeeId: string;
  deviceId: string;
  serviceName: string;
  serviceStartTask: string;
  serviceStopTask: string;
  servicePauseTask: string;
  serviceResumeTask: string;
  
  // Screenshot capture settings
  captureEnabled: boolean;
  captureIntervalMs: number;
  captureMaxRetentionDays: number;
  
  // Upload settings
  upload: {
    enabled: boolean;
    url: string;
    method: "POST" | "PUT";
    fieldName: string;
    authType: "none" | "bearer" | "apiKey";
    bearerToken?: string;
    apiKeyHeader?: string;
    apiKeyValue?: string;
    extraFields?: Record<string, string>;
  };
}

export interface TimeEvent {
  id: string;
  type: 'check-in' | 'check-out' | 'break-start' | 'break-end' | 'lunch-start' | 'lunch-end';
  timestamp: string;
  employeeId: string;
  deviceId: string;
  metadata?: Record<string, any>;
}

export interface CaptureStatus {
  running: boolean;
  lastCaptureUtc?: string;
  lastUploadUtc?: string;
  error?: string;
}

export interface CaptureResult {
  ok: boolean;
  path?: string;
  uploaded?: boolean;
  status?: number;
  error?: string;
}

export interface ScreenshotConfig {
  intervalMinutes: number;
  uploadUrl: string;
  enabled: boolean;
}

// ScreenshotLog removed - will be handled via API

export interface ServiceStatus {
  name: string;
  running: boolean;
  state: 'stopped' | 'running' | 'paused' | 'unknown';
}

// IPC API types
export interface AppAPI {
  // Settings
  getSettings(): Promise<AppSettings>;
  saveSettings(settings: Partial<AppSettings>): Promise<AppSettings>;
  
  // Time tracking
  logEvent(event: Omit<TimeEvent, 'id' | 'timestamp'>): Promise<TimeEvent>;
  getEvents(limit?: number, offset?: number): Promise<TimeEvent[]>;
  getCurrentSession(): Promise<TimeEvent | null>;
  
  // Service control
  getServiceStatus(): Promise<ServiceStatus>;
  startService(): Promise<boolean>;
  stopService(): Promise<boolean>;
  pauseService(): Promise<boolean>;
  resumeService(): Promise<boolean>;
  
  // Screenshot capture
  getScreenshotConfig(): Promise<ScreenshotConfig>;
  saveScreenshotConfig(config: Partial<ScreenshotConfig>): Promise<ScreenshotConfig>;
  
  // Capture API (new)
  capture: {
    start(): Promise<void>;
    stop(): Promise<void>;
    snapshotNow(): Promise<CaptureResult>;
    status(): Promise<CaptureStatus>;
  };
  
  // System info
  getSystemInfo(): Promise<{
    platform: string;
    version: string;
    arch: string;
  }>;
}

declare global {
  interface Window {
    app: AppAPI;
  }
}
