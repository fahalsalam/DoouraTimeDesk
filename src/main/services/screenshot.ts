import { app, screen, desktopCapturer } from 'electron';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { promisify } from 'util';
import type { CaptureStatus, CaptureResult } from '../../types';

const writeFile = promisify(require('fs').writeFile);

let screenshotSettings = {
  enabled: false,
  interval: 2 * 60 * 1000, // 2 minutes
  quality: 80,
  format: 'png',
  storageDir: null as string | null
};

let screenshotInterval: NodeJS.Timeout | null = null;

export class ScreenshotService {
  private status: CaptureStatus = { running: false };

  constructor() {
    // Initialize storage directory
    if (!screenshotSettings.storageDir) {
      screenshotSettings.storageDir = join(app.getPath('userData'), 'screenshots');
    }
  }

  async initialize() {
    // Create screenshots directory if it doesn't exist
    if (screenshotSettings.storageDir && !existsSync(screenshotSettings.storageDir)) {
      mkdirSync(screenshotSettings.storageDir, { recursive: true });
    }
  }

  async start(): Promise<void> {
    if (this.status.running) return;
    
    this.stop();
    screenshotSettings.enabled = true;
    this.status.running = true;
    
    // Capture immediately
    await this.captureScreenshot();
    
    // Set up interval
    screenshotInterval = setInterval(async () => {
      try {
        await this.captureScreenshot();
      } catch (error) {
        console.error('Screenshot capture failed:', error);
      }
    }, screenshotSettings.interval);
  }

  async stop(): Promise<void> {
    if (screenshotInterval) {
      clearInterval(screenshotInterval);
      screenshotInterval = null;
    }
    screenshotSettings.enabled = false;
    this.status.running = false;
  }

  async captureNow(): Promise<CaptureResult> {
    try {
      const result = await this.captureScreenshot();
      
      // Try to upload the screenshot if upload is configured
      let uploaded = false;
      try {
        console.log('📤 Attempting to upload screenshot:', result.filename);
        const uploadResult = await this.attemptUpload(result.filepath, result.filename);
        uploaded = uploadResult.success;
        if (uploaded) {
          console.log('✅ Screenshot uploaded successfully:', result.filename);
          console.log('🌐 Upload URL:', uploadResult.uploadUrl || 'Not provided');
        } else {
          console.log('❌ Screenshot upload failed:', uploadResult.error);
          console.log('🔍 Upload details:', {
            filename: result.filename,
            filePath: result.filepath,
            error: uploadResult.error
          });
        }
      } catch (uploadError) {
        console.log('💥 Upload attempt failed with exception:', uploadError);
        console.log('🔍 Exception details:', {
          filename: result.filename,
          filePath: result.filepath,
          error: uploadError instanceof Error ? uploadError.message : uploadError
        });
      }
      
      return {
        ok: true,
        path: result.filepath,
        uploaded: uploaded,
      };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async captureScreenshot() {
    try {
      const primaryDisplay = screen.getPrimaryDisplay();

      if (!screenshotSettings.storageDir) {
        screenshotSettings.storageDir = join(app.getPath('userData'), 'screenshots');
      }

      if (!existsSync(screenshotSettings.storageDir)) {
        mkdirSync(screenshotSettings.storageDir, { recursive: true });
      }

      const sources = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: {
          width: primaryDisplay.bounds.width,
          height: primaryDisplay.bounds.height
        }
      });

      const source = sources.find(src => src.display_id === primaryDisplay.id.toString()) || sources[0];
      if (!source) throw new Error('No screen source found');

      const screenshot = source.thumbnail;
      if (screenshot.isEmpty()) throw new Error('Empty screenshot (check OS screen recording permissions)');

      const buffer =
        screenshotSettings.format === 'png'
          ? screenshot.toPNG()
          : screenshot.toJPEG(screenshotSettings.quality);

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `screenshot-${timestamp}.${screenshotSettings.format}`;
      const filepath = join(screenshotSettings.storageDir!, filename);

      await writeFile(filepath, buffer);

      // Update status
      this.status.lastCaptureUtc = new Date().toISOString();

      return { filename, filepath, timestamp, size: buffer.length };
    } catch (err) {
      console.error('Screenshot capture failed:', err);
      throw err;
    }
  }

  async getStatus(): Promise<CaptureStatus> {
    return { ...this.status };
  }

  async cleanup(): Promise<void> {
    await this.stop();
  }

  // Settings management methods
  getSettings() {
    return screenshotSettings;
  }

  updateSettings(newSettings: Partial<typeof screenshotSettings>) {
    screenshotSettings = { ...screenshotSettings, ...newSettings };
    if (screenshotSettings.enabled) {
      this.start();
    }
  }

  // Upload functionality
  private async attemptUpload(filePath: string, filename: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Default upload configuration - should be configurable
      const uploadConfig = {
        apiUrl: 'https://dooura.fluxionsolution.com/api/v1/screenshots/upload',
        userId: 1, // Default user ID - should be configured
        sessionId: 12, // Default session ID - should be configured
        empName: 'Fahal' // Default employee name - should be configured
      };

      const uploadData = {
        filePath,
        filename,
        userId: uploadConfig.userId,
        sessionId: uploadConfig.sessionId,
        empName: uploadConfig.empName,
        captureTime: new Date().toISOString(),
        uploadTime: new Date().toISOString(),
        apiUrl: uploadConfig.apiUrl
      };

      // Use the same upload logic as the IPC handler
      const fs = require('fs');
      const fileBuffer = fs.readFileSync(filePath);
      
      const FormData = require('form-data');
      const form = new FormData();
      
      form.append('screenshot', fileBuffer, {
        filename: filename,
        contentType: 'image/jpeg'
      });
      form.append('userId', uploadConfig.userId.toString());
      form.append('sessionId', uploadConfig.sessionId.toString());
      form.append('empName', uploadConfig.empName);
      form.append('captureTime', uploadData.captureTime);
      form.append('uploadTime', uploadData.uploadTime);
      form.append('filename', filename);

      const https = require('https');
      const http = require('http');
      const url = require('url');
      
      const parsedUrl = new url.URL(uploadConfig.apiUrl);
      const isHttps = parsedUrl.protocol === 'https:';
      const client = isHttps ? https : http;
      
      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (isHttps ? 443 : 80),
        path: parsedUrl.pathname,
        method: 'POST',
        headers: {
          ...form.getHeaders(),
          'User-Agent': 'DoouraTimeDesk/1.0.0'
        },
        timeout: 30000
      };

      return new Promise((resolve) => {
        const req = client.request(options, (res) => {
          let data = '';
          
          res.on('data', (chunk) => {
            data += chunk;
          });
          
          res.on('end', () => {
            try {
              const response = JSON.parse(data);
              
              if (res.statusCode >= 200 && res.statusCode < 300) {
                console.log('🌐 API Response:', response);
                resolve({ 
                  success: true,
                  uploadUrl: response.uploadUrl || response.url,
                  response: response
                });
              } else {
                console.log('❌ API Error Response:', response);
                resolve({
                  success: false,
                  error: response.message || response.error || `Upload failed with status ${res.statusCode}`,
                  statusCode: res.statusCode,
                  response: response
                });
              }
            } catch (parseError) {
              resolve({
                success: false,
                error: 'Invalid response from server'
              });
            }
          });
        });

        req.on('error', (error) => {
          resolve({
            success: false,
            error: error.message || 'Network error during upload'
          });
        });

        req.on('timeout', () => {
          req.destroy();
          resolve({
            success: false,
            error: 'Upload request timed out'
          });
        });

        form.pipe(req);
      });

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown upload error'
      };
    }
  }
}