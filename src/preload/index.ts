import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Screenshot capture methods
  startCapture: () => ipcRenderer.invoke('startCapture'),
  stopCapture: () => ipcRenderer.invoke('stopCapture'),
  captureScreenshot: () => ipcRenderer.invoke('captureScreenshot'),
  getCaptureStatus: () => ipcRenderer.invoke('getCaptureStatus'),
  
  // File operations
  openFile: (filePath: string) => ipcRenderer.invoke('openFile', filePath),
  deleteFile: (filePath: string) => ipcRenderer.invoke('deleteFile', filePath),
  openScreenshotsFolder: () => ipcRenderer.invoke('openScreenshotsFolder'),
  
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings: any) => ipcRenderer.invoke('save-settings', settings),
  
  // Time tracking
  logEvent: (event: any) => ipcRenderer.invoke('log-event', event),
  getEvents: (options: any) => ipcRenderer.invoke('get-events', options),
  getCurrentSession: () => ipcRenderer.invoke('get-current-session'),
  
  // Service control
  getServiceStatus: () => ipcRenderer.invoke('get-service-status'),
  startService: () => ipcRenderer.invoke('start-service'),
  stopService: () => ipcRenderer.invoke('stop-service'),
  pauseService: () => ipcRenderer.invoke('pause-service'),
  resumeService: () => ipcRenderer.invoke('resume-service'),
  
  // Screenshot config
  getScreenshotConfig: () => ipcRenderer.invoke('get-screenshot-config'),
  saveScreenshotConfig: (config: any) => ipcRenderer.invoke('save-screenshot-config', config),
  getScreenshotLogs: (limit?: number) => ipcRenderer.invoke('get-screenshot-logs', limit),
  
      // System info
      getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
      
      // Screenshot upload
      uploadScreenshotToCloud: (uploadData: any) => ipcRenderer.invoke('uploadScreenshotToCloud', uploadData),
      testScreenshotUpload: (testData: any) => ipcRenderer.invoke('testScreenshotUpload', testData),
      
      // Upload attempt listener
      onUploadAttempt: (callback: (event: any, data: any) => void) => {
        ipcRenderer.on('upload-attempt', callback);
      },
      removeUploadAttemptListener: (callback: (event: any, data: any) => void) => {
        ipcRenderer.removeListener('upload-attempt', callback);
      },
      
      // Check-in/Check-out state management
      setCheckedIn: () => ipcRenderer.invoke('set-checked-in'),
      setCheckedOut: () => ipcRenderer.invoke('set-checked-out'),
      getCheckInStatus: () => ipcRenderer.invoke('get-check-in-status'),
    });

// Type definitions for the exposed API
declare global {
  interface Window {
    electronAPI: {
      startCapture: () => Promise<void>;
      stopCapture: () => Promise<void>;
      captureScreenshot: () => Promise<any>;
      getCaptureStatus: () => Promise<any>;
      openFile: (filePath: string) => Promise<void>;
      deleteFile: (filePath: string) => Promise<boolean>;
      openScreenshotsFolder: () => Promise<void>;
      getSettings: () => Promise<any>;
      saveSettings: (settings: any) => Promise<any>;
      logEvent: (event: any) => Promise<any>;
      getEvents: (options: any) => Promise<any>;
      getCurrentSession: () => Promise<any>;
      getServiceStatus: () => Promise<any>;
      startService: () => Promise<any>;
      stopService: () => Promise<any>;
      pauseService: () => Promise<any>;
      resumeService: () => Promise<any>;
      getScreenshotConfig: () => Promise<any>;
      saveScreenshotConfig: (config: any) => Promise<any>;
      getScreenshotLogs: (limit?: number) => Promise<any>;
      getSystemInfo: () => Promise<any>;
      uploadScreenshotToCloud: (uploadData: any) => Promise<any>;
      testScreenshotUpload: (testData: any) => Promise<any>;
      setCheckedIn: () => Promise<any>;
      setCheckedOut: () => Promise<any>;
      getCheckInStatus: () => Promise<any>;
    };
  }
}
