import { desktopCapturer, screen, BrowserWindow } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';

export interface ScreenshotOptions {
  sources?: string[];
  thumbnailSize?: { width: number; height: number };
  saveToFile?: boolean;
  savePath?: string;
}

export interface ScreenshotResult {
  success: boolean;
  dataUrl?: string;
  filePath?: string;
  error?: string;
  timestamp: Date;
}

export class ScreenshotService {
  private screenshotsDir: string;

  constructor() {
    // Create screenshots directory in user's documents folder
    this.screenshotsDir = path.join(app.getPath('documents'), 'DoouraTimeDesk', 'Screenshots');
    this.ensureScreenshotsDirectory();
  }

  private ensureScreenshotsDirectory(): void {
    if (!fs.existsSync(this.screenshotsDir)) {
      fs.mkdirSync(this.screenshotsDir, { recursive: true });
    }
  }

  /**
   * Get available screen sources for capture
   */
  async getScreenSources(): Promise<Electron.DesktopCapturerSource[]> {
    try {
      const sources = await desktopCapturer.getSources({
        types: ['screen', 'window'],
        thumbnailSize: { width: 150, height: 150 }
      });
      return sources;
    } catch (error) {
      console.error('Failed to get screen sources:', error);
      throw error;
    }
  }

  /**
   * Capture screenshot of the entire screen
   */
  async captureScreen(options: ScreenshotOptions = {}): Promise<ScreenshotResult> {
    try {
      const sources = await this.getScreenSources();
      
      // Find the main screen source
      const screenSource = sources.find(source => 
        source.name === 'Entire Screen' || 
        source.name === 'Screen 1' ||
        source.name.includes('Screen')
      );

      if (!screenSource) {
        throw new Error('No screen source found');
      }

      // Get screen dimensions
      const displays = screen.getAllDisplays();
      const primaryDisplay = screen.getPrimaryDisplay();
      const { width, height } = primaryDisplay.workAreaSize;

      // Create a hidden window to capture the screen
      const captureWindow = new BrowserWindow({
        width: width,
        height: height,
        show: false,
        webPreferences: {
          nodeIntegration: true,
          contextIsolation: false
        }
      });

      // Load HTML content for capture
      const captureHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { margin: 0; padding: 0; }
            video { width: 100%; height: 100%; object-fit: cover; }
          </style>
        </head>
        <body>
          <video id="video" autoplay></video>
          <script>
            const video = document.getElementById('video');
            const { desktopCapturer } = require('electron');
            
            desktopCapturer.getSources({ types: ['screen'] }).then(async sources => {
              const source = sources.find(s => s.name === '${screenSource.name}');
              if (source) {
                const stream = await navigator.mediaDevices.getUserMedia({
                  audio: false,
                  video: {
                    mandatory: {
                      chromeMediaSource: 'desktop',
                      chromeMediaSourceId: source.id,
                      minWidth: ${width},
                      maxWidth: ${width},
                      minHeight: ${height},
                      maxHeight: ${height}
                    }
                  }
                });
                video.srcObject = stream;
                
                // Wait for video to load, then capture
                video.onloadedmetadata = () => {
                  setTimeout(() => {
                    const canvas = document.createElement('canvas');
                    canvas.width = ${width};
                    canvas.height = ${height};
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(video, 0, 0);
                    const dataUrl = canvas.toDataURL('image/png');
                    
                    // Send result back to main process
                    require('electron').ipcRenderer.send('screenshot-captured', dataUrl);
                  }, 1000);
                };
              }
            });
          </script>
        </body>
        </html>
      `;

      return new Promise((resolve, reject) => {
        // Set up IPC listener for screenshot result
        const handleScreenshot = (event: any, dataUrl: string) => {
          captureWindow.close();
          
          const timestamp = new Date();
          const filename = `screenshot_${timestamp.toISOString().replace(/[:.]/g, '-')}.png`;
          const filePath = path.join(this.screenshotsDir, filename);

          // Convert data URL to buffer and save to file
          const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
          const buffer = Buffer.from(base64Data, 'base64');
          
          fs.writeFileSync(filePath, buffer);

          resolve({
            success: true,
            dataUrl,
            filePath,
            timestamp
          });
        };

        // Listen for screenshot result
        const { ipcMain } = require('electron');
        ipcMain.once('screenshot-captured', handleScreenshot);

        // Load the capture HTML
        captureWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(captureHTML)}`);

        // Timeout after 10 seconds
        setTimeout(() => {
          captureWindow.close();
          ipcMain.removeListener('screenshot-captured', handleScreenshot);
          reject(new Error('Screenshot capture timeout'));
        }, 10000);
      });

    } catch (error) {
      console.error('Screenshot capture failed:', error);
      return {
        success: false,
        error: error.message,
        timestamp: new Date()
      };
    }
  }

  /**
   * Capture screenshot of a specific window
   */
  async captureWindow(windowId: number): Promise<ScreenshotResult> {
    try {
      const sources = await this.getScreenSources();
      const windowSource = sources.find(source => source.id === windowId.toString());
      
      if (!windowSource) {
        throw new Error('Window source not found');
      }

      // Similar implementation to captureScreen but for specific window
      // Implementation would be similar to captureScreen but with window-specific source
      
      return {
        success: false,
        error: 'Window capture not yet implemented',
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Window capture failed:', error);
      return {
        success: false,
        error: error.message,
        timestamp: new Date()
      };
    }
  }

  /**
   * Get list of saved screenshots
   */
  getSavedScreenshots(): string[] {
    try {
      const files = fs.readdirSync(this.screenshotsDir);
      return files
        .filter(file => file.endsWith('.png'))
        .map(file => path.join(this.screenshotsDir, file))
        .sort((a, b) => {
          const statA = fs.statSync(a);
          const statB = fs.statSync(b);
          return statB.mtime.getTime() - statA.mtime.getTime();
        });
    } catch (error) {
      console.error('Failed to get saved screenshots:', error);
      return [];
    }
  }

  /**
   * Delete a screenshot file
   */
  deleteScreenshot(filePath: string): boolean {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to delete screenshot:', error);
      return false;
    }
  }

  /**
   * Get screenshots directory path
   */
  getScreenshotsDirectory(): string {
    return this.screenshotsDir;
  }
}

// Export singleton instance
export const screenshotService = new ScreenshotService();
