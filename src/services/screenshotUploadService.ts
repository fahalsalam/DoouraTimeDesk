/**
 * Screenshot Upload Service
 * Handles uploading screenshots to the Dooura cloud API
 */

export interface UploadConfig {
  apiUrl: string;
  userId: number;
  sessionId: number;
  empName: string;
}

export interface UploadResult {
  success: boolean;
  message?: string;
  uploadUrl?: string;
  error?: string;
}

export interface ScreenshotUploadData {
  file?: File | Buffer;
  filePath?: string; // For Electron file paths
  filename: string;
  captureTime: Date;
  uploadTime: Date;
  userId: number;
  sessionId: number;
  empName: string;
  retryCount?: number;
}

class ScreenshotUploadService {
  private config: UploadConfig | null = null;
  private uploadQueue: ScreenshotUploadData[] = [];
  private isUploading = false;
  private retryAttempts = 3;
  private retryDelay = 5000; // 5 seconds

  constructor() {
    this.loadConfig();
  }

  /**
   * Check if running in Electron
   */
  private isElectron(): boolean {
    return typeof window !== 'undefined' && window.electronAPI;
  }

  /**
   * Load configuration from localStorage or environment (Electron only)
   */
  private loadConfig(): void {
    if (!this.isElectron()) {
      console.warn('Screenshot upload service only works in Electron environment');
      return;
    }

    try {
      const savedConfig = localStorage.getItem('screenshotUploadConfig');
      if (savedConfig) {
        this.config = JSON.parse(savedConfig);
      } else {
        // Default configuration - should be updated by user
        this.config = {
          apiUrl: 'https://dooura.fluxionsolution.com/api/v1/screenshots/upload',
          userId: 10, // Default user ID - should be configured
          sessionId: 10, // Default session ID - should be configured
          empName: 'string' // Default employee name - should be configured
        };
        this.saveConfig(this.config);
      }
    } catch (error) {
      console.error('Failed to load upload config:', error);
      this.config = null;
    }
  }

  /**
   * Save configuration to localStorage (Electron only)
   */
  public saveConfig(config: Partial<UploadConfig>): void {
    if (this.isElectron() && this.config) {
      this.config = { ...this.config, ...config };
      localStorage.setItem('screenshotUploadConfig', JSON.stringify(this.config));
    }
  }

  /**
   * Get current configuration
   */
  public getConfig(): UploadConfig | null {
    return this.config;
  }

  /**
   * Check if upload service is configured
   */
  public isConfigured(): boolean {
    return this.config !== null && 
           this.config.apiUrl !== '' && 
           this.config.userId > 0 && 
           this.config.sessionId > 0 && 
           this.config.empName !== 'string';
  }

  /**
   * Upload a single screenshot (Electron only)
   */
  public async uploadScreenshot(
    filePath: string, 
    filename: string, 
    captureTime: Date = new Date()
  ): Promise<UploadResult> {
    if (!this.isElectron()) {
      return {
        success: false,
        error: 'Screenshot upload only available in Electron environment'
      };
    }

    if (!this.config) {
      return {
        success: false,
        error: 'Upload service not configured'
      };
    }

    const uploadData: ScreenshotUploadData = {
      filePath,
      filename,
      captureTime,
      uploadTime: new Date(),
      userId: this.config.userId,
      sessionId: this.config.sessionId,
      empName: this.config.empName
    };

    return this.performUpload(uploadData);
  }

  /**
   * Add screenshot to upload queue (Electron only)
   */
  public queueUpload(
    filePath: string, 
    filename: string, 
    captureTime: Date = new Date()
  ): void {
    if (!this.isElectron()) {
      console.warn('Screenshot upload queue only available in Electron environment');
      return;
    }

    if (!this.config) {
      console.error('Upload service not configured');
      return;
    }

    const uploadData: ScreenshotUploadData = {
      filePath,
      filename,
      captureTime,
      uploadTime: new Date(),
      userId: this.config.userId,
      sessionId: this.config.sessionId,
      empName: this.config.empName,
      retryCount: 0
    };

    this.uploadQueue.push(uploadData);
    this.processQueue();
  }

  /**
   * Process upload queue
   */
  private async processQueue(): Promise<void> {
    if (this.isUploading || this.uploadQueue.length === 0) {
      return;
    }

    this.isUploading = true;

    while (this.uploadQueue.length > 0) {
      const uploadData = this.uploadQueue.shift();
      if (uploadData) {
        try {
          await this.performUpload(uploadData);
        } catch (error) {
          console.error('Failed to upload screenshot:', error);
          // Re-queue for retry if not at max attempts
          if (uploadData.retryCount < this.retryAttempts) {
            uploadData.retryCount = (uploadData.retryCount || 0) + 1;
            this.uploadQueue.unshift(uploadData);
            await this.delay(this.retryDelay);
          }
        }
      }
    }

    this.isUploading = false;
  }

  /**
   * Perform the actual upload (Electron only)
   */
  private async performUpload(uploadData: ScreenshotUploadData): Promise<UploadResult> {
    if (!this.isElectron()) {
      return {
        success: false,
        error: 'Screenshot upload only available in Electron environment'
      };
    }

    if (!this.config) {
      throw new Error('Upload service not configured');
    }

    try {
      // Use Electron's uploadScreenshotToCloud function
      const result = await window.electronAPI.uploadScreenshotToCloud({
        filePath: uploadData.filePath!,
        filename: uploadData.filename,
        userId: uploadData.userId,
        sessionId: uploadData.sessionId,
        empName: uploadData.empName,
        captureTime: uploadData.captureTime.toISOString(),
        uploadTime: uploadData.uploadTime.toISOString(),
        apiUrl: this.config.apiUrl
      });

      if (result.success) {
        console.log('✅ Screenshot uploaded successfully:', result.message);
        return {
          success: true,
          message: 'Screenshot uploaded successfully',
          uploadUrl: result.uploadUrl
        };
      } else {
        console.error('❌ Screenshot upload failed:', result.error);
        return {
          success: false,
          error: result.error || 'Upload failed'
        };
      }

    } catch (error) {
      console.error('❌ Screenshot upload failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown upload error'
      };
    }
  }


  /**
   * Get upload queue status
   */
  public getQueueStatus(): { pending: number; uploading: boolean } {
    return {
      pending: this.uploadQueue.length,
      uploading: this.isUploading
    };
  }

  /**
   * Clear upload queue
   */
  public clearQueue(): void {
    this.uploadQueue = [];
  }

  /**
   * Utility function for delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Test API connection (Electron only)
   */
  public async testConnection(): Promise<{ success: boolean; message: string }> {
    if (!this.isElectron()) {
      return {
        success: false,
        message: 'API connection test only available in Electron environment'
      };
    }

    if (!this.config) {
      return {
        success: false,
        message: 'Upload service not configured'
      };
    }

    try {
      // Use Electron's test API connection function
      const result = await window.electronAPI.testScreenshotUpload({
        userId: this.config.userId,
        sessionId: this.config.sessionId,
        empName: this.config.empName,
        apiUrl: this.config.apiUrl
      });

      return {
        success: result.success,
        message: result.message
      };

    } catch (error) {
      return {
        success: false,
        message: `API connection error: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
}

// Export singleton instance
export const screenshotUploadService = new ScreenshotUploadService();
export default screenshotUploadService;
