// Type definitions for Electron API exposed to renderer process

declare global {
  interface Window {
    electronAPI: {
      // Screenshot capture methods
      startCapture: () => Promise<void>;
      stopCapture: () => Promise<void>;
      captureScreenshot: () => Promise<any>;
      getCaptureStatus: () => Promise<any>;
      
      // File operations
      openFile: (filePath: string) => Promise<void>;
      deleteFile: (filePath: string) => Promise<boolean>;
      openScreenshotsFolder: () => Promise<void>;
      
      // Settings
      getSettings: () => Promise<any>;
      saveSettings: (settings: any) => Promise<any>;
      
      // Time tracking
      logEvent: (event: any) => Promise<any>;
      getEvents: (options: any) => Promise<any>;
      getCurrentSession: () => Promise<any>;
      
      // Service control
      getServiceStatus: () => Promise<any>;
      startService: () => Promise<any>;
      stopService: () => Promise<any>;
      pauseService: () => Promise<any>;
      resumeService: () => Promise<any>;
      
      // Screenshot config
      getScreenshotConfig: () => Promise<any>;
      saveScreenshotConfig: (config: any) => Promise<any>;
      getScreenshotLogs: (limit?: number) => Promise<any>;
      
      // System info
      getSystemInfo: () => Promise<any>;
      
      // Screenshot upload
      uploadScreenshotToCloud: (uploadData: any) => Promise<any>;
      testScreenshotUpload: (testData: any) => Promise<any>;
      
      // Check-in/Check-out state management
      setCheckedIn: () => Promise<{ success: boolean; isCheckedIn: boolean }>;
      setCheckedOut: () => Promise<{ success: boolean; isCheckedIn: boolean }>;
      getCheckInStatus: () => Promise<{ isCheckedIn: boolean }>;
    };
  }
}

export {};

