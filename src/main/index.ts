const { app, BrowserWindow, ipcMain, shell, desktopCapturer, powerSaveBlocker, Tray, Menu, nativeImage } = require('electron');
const { join } = require('path');
const { writeFile, mkdirSync, existsSync } = require('fs');
const { promisify } = require('util');
const { spawn, exec } = require('child_process');

const writeFileAsync = promisify(writeFile);

// Screenshot settings
let screenshotSettings = {
  enabled: false,
  interval: 2 * 60 * 1000, // 2 minutes
  quality: 80,
  format: 'jpg',
  storageDir: null
};

let screenshotInterval: NodeJS.Timeout | null = null;
let mainWindow: typeof BrowserWindow.prototype | null = null;
let windowState: { width: number; height: number; x: number; y: number } | null = null;
let isCheckedIn: boolean = false; // Track check-in/check-out state
let sleepBlockerId: number | null = null;
let tray: typeof Tray.prototype | null = null;
let keepDisplayOn = false;
let activityMonitorProcess: any = null; // Track the activity monitor process

// Load window state
function loadWindowState() {
  try {
    const userDataPath = app.getPath('userData');
    const statePath = join(userDataPath, 'window-state.json');
    if (existsSync(statePath)) {
      const stateData = require('fs').readFileSync(statePath, 'utf8');
      windowState = JSON.parse(stateData);
    }
  } catch (error) {
    console.error('Failed to load window state:', error);
    windowState = { width: 1200, height: 800, x: 0, y: 0 };
  }
}

// Save window state
function saveWindowState() {
  if (!mainWindow) return;
  
  try {
    const bounds = mainWindow.getBounds();
    windowState = {
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y
    };
    
    const userDataPath = app.getPath('userData');
    const statePath = join(userDataPath, 'window-state.json');
    require('fs').writeFileSync(statePath, JSON.stringify(windowState));
    console.log('💾 Window state saved:', windowState);
  } catch (error) {
    console.error('Failed to save window state:', error);
  }
}

// Screenshot upload function
async function performScreenshotUpload(uploadData: any) {
  try {
    const { filePath, filename, userId, sessionId, empName, captureTime, uploadTime, apiUrl } = uploadData;
    
    console.log('📤 [UPLOAD] ===========================================');
    console.log('📤 [UPLOAD] Starting upload process:');
    console.log('📤 [UPLOAD] - Filename:', filename);
    console.log('📤 [UPLOAD] - User ID:', userId);
    console.log('📤 [UPLOAD] - Session ID:', sessionId);
    console.log('📤 [UPLOAD] - Employee Name:', empName);
    console.log('📤 [UPLOAD] - API URL:', apiUrl);
    console.log('📤 [UPLOAD] - File Path:', filePath);
    console.log('📤 [UPLOAD] - Capture Time:', captureTime);
    console.log('📤 [UPLOAD] - Upload Time:', uploadTime);
    console.log('📤 [UPLOAD] ===========================================');

    // Read the file
    const fs = require('fs');
    console.log('📤 [UPLOAD] Reading file from:', filePath);
    const fileBuffer = fs.readFileSync(filePath);
    console.log('📤 [UPLOAD] File size:', fileBuffer.length, 'bytes');
    
    // Create form data for multipart upload
    const FormData = require('form-data');
    const form = new FormData();
    
    console.log('📤 [UPLOAD] Creating form data...');
    form.append('File', fileBuffer, {
      filename: filename,
      contentType: 'image/jpeg'
    });
    form.append('UserId', userId.toString());
    form.append('SessionId', sessionId.toString());
    form.append('EmpName', empName);
    form.append('CaptureTime', captureTime);
    form.append('UploadTime', uploadTime);
    
    console.log('📤 [UPLOAD] Form data created with fields:');
    console.log('📤 [UPLOAD] - File:', filename, '(' + fileBuffer.length + ' bytes)');
    console.log('📤 [UPLOAD] - UserId:', userId);
    console.log('📤 [UPLOAD] - SessionId:', sessionId);
    console.log('📤 [UPLOAD] - EmpName:', empName);
    console.log('📤 [UPLOAD] - CaptureTime:', captureTime);
    console.log('📤 [UPLOAD] - UploadTime:', uploadTime);

    // Generate cURL command for manual testing
    const curlCommand = `curl -X POST "${apiUrl}" \\
  -H "Content-Type: multipart/form-data" \\
  -H "User-Agent: DoouraTimeDesk/1.0.0" \\
  -F "File=@${filePath}" \\
  -F "UserId=${userId}" \\
  -F "SessionId=${sessionId}" \\
  -F "EmpName=${empName}" \\
  -F "CaptureTime=${captureTime}" \\
  -F "UploadTime=${uploadTime}" \\
  -v`;

    console.log('📋 [CURL] ===========================================');
    console.log('📋 [CURL] Copy and paste this command to test manually:');
    console.log('📋 [CURL] ===========================================');
    console.log(curlCommand);
    console.log('📋 [CURL] ===========================================');

    // Make the API request
    const https = require('https');
    const http = require('http');
    const url = require('url');
    
    console.log('📤 [UPLOAD] Parsing API URL:', apiUrl);
    const parsedUrl = new url.URL(apiUrl);
    const isHttps = parsedUrl.protocol === 'https:';
    const client = isHttps ? https : http;
    
    console.log('📤 [UPLOAD] Connection details:');
    console.log('📤 [UPLOAD] - Protocol:', parsedUrl.protocol);
    console.log('📤 [UPLOAD] - Hostname:', parsedUrl.hostname);
    console.log('📤 [UPLOAD] - Port:', parsedUrl.port || (isHttps ? 443 : 80));
    console.log('📤 [UPLOAD] - Path:', parsedUrl.pathname);
    console.log('📤 [UPLOAD] - Using HTTPS:', isHttps);
    
    // Get auth token from localStorage (same as renderer process)
    const authToken = uploadData.authToken || null;
    
    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (isHttps ? 443 : 80),
      path: parsedUrl.pathname,
      method: 'POST',
      headers: {
        ...form.getHeaders(),
        'User-Agent': 'DoouraTimeDesk/1.0.0',
        ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
      },
      timeout: 30000 // 30 second timeout
    };
    
    console.log('📤 [UPLOAD] Request options:');
    console.log('📤 [UPLOAD] - Method:', options.method);
    console.log('📤 [UPLOAD] - Headers:', JSON.stringify(options.headers, null, 2));
    console.log('📤 [UPLOAD] - Timeout:', options.timeout + 'ms');

    console.log('📤 [UPLOAD] Making HTTP request...');
    return new Promise((resolve) => {
      const req = client.request(options, (res) => {
        let data = '';
        
        console.log('📤 [UPLOAD] Request sent successfully!');
        console.log('📤 [UPLOAD] Waiting for response...');
        
        res.on('data', (chunk) => {
          data += chunk;
          console.log('📤 [UPLOAD] Received data chunk:', chunk.length, 'bytes');
        });
        
        res.on('end', () => {
          console.log('🔍 [UPLOAD] ===========================================');
          console.log('🔍 [UPLOAD] RESPONSE RECEIVED');
          console.log('🔍 [UPLOAD] ===========================================');
          console.log('🔍 [UPLOAD] Status Code:', res.statusCode);
          console.log('🔍 [UPLOAD] Status Message:', res.statusMessage);
          console.log('🔍 [UPLOAD] Response Headers:', JSON.stringify(res.headers, null, 2));
          console.log('🔍 [UPLOAD] Response Body Length:', data.length, 'bytes');
          console.log('🔍 [UPLOAD] Response Body Preview:', data.substring(0, 200) + (data.length > 200 ? '...' : ''));
          console.log('🔍 [UPLOAD] ===========================================');
          
          // Handle empty response
          if (!data || data.trim() === '') {
            console.log('⚠️ [UPLOAD] Empty response received');
            if (res.statusCode === 401) {
              resolve({
                success: false,
                error: 'Authentication failed - Invalid or expired token',
                statusCode: 401
              });
            } else if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve({
                success: true,
                message: 'Upload successful (no response body)',
                statusCode: res.statusCode
              });
            } else {
              resolve({
                success: false,
                error: `Upload failed with status ${res.statusCode} (no response body)`,
                statusCode: res.statusCode
              });
            }
            return;
          }
          
          try {
            const response = JSON.parse(data);
            
            if (res.statusCode >= 200 && res.statusCode < 300) {
              console.log('✅ [UPLOAD] Upload successful:', response);
              resolve({
                success: true,
                message: 'Screenshot uploaded successfully',
                uploadUrl: response.uploadUrl || response.url || apiUrl,
                response: response
              });
            } else {
              console.error('❌ [UPLOAD] Upload failed with status:', res.statusCode, response);
              resolve({
                success: false,
                error: response.message || response.error || `Upload failed with status ${res.statusCode}`,
                statusCode: res.statusCode
              });
            }
          } catch (parseError) {
            console.error('❌ [UPLOAD] Failed to parse response:', parseError);
            console.error('❌ [UPLOAD] Raw response data:', data);
            console.error('❌ [UPLOAD] Response status code:', res.statusCode);
            resolve({
              success: false,
              error: 'Invalid response from server',
              rawResponse: data,
              statusCode: res.statusCode
            });
          }
        });
      });

      req.on('error', (error) => {
        console.error('❌ [UPLOAD] Request failed:', error);
        resolve({
          success: false,
          error: error.message || 'Network error during upload'
        });
      });

      req.on('timeout', () => {
        console.error('❌ [UPLOAD] Request timed out');
        req.destroy();
        resolve({
          success: false,
          error: 'Upload request timed out'
        });
      });

      // Send the form data
      form.pipe(req);
    });

  } catch (error) {
    console.error('❌ [UPLOAD] Upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown upload error'
    };
  }
}

// Screenshot functions
async function captureScreenshot() {
  console.log('🔍 [SCREENSHOT] Starting capture process...');
  try {
    console.log('🔍 [SCREENSHOT] Getting desktop sources...');
    const sources = await desktopCapturer.getSources({
      types: ['screen'],
      thumbnailSize: { width: 1920, height: 1080 }
    });

    console.log('🔍 [SCREENSHOT] Found', sources.length, 'sources');
    if (sources.length === 0) {
      throw new Error('No screen sources available');
    }

    const source = sources[0];
    console.log('🔍 [SCREENSHOT] Using source:', source.name, 'ID:', source.id);

    const screenshot = source.thumbnail;
    if (!screenshot || screenshot.isEmpty()) {
      console.log('🔍 [SCREENSHOT] Screenshot is empty - checking permissions...');
      throw new Error('Empty screenshot - please grant screen recording permissions in System Preferences > Security & Privacy > Screen Recording');
    }

    console.log('🔍 [SCREENSHOT] Screenshot captured, size:', screenshot.getSize());
    
    const userDataPath = app.getPath('userData');
    const screenshotsDir = join(userDataPath, 'screenshots');
    
    console.log('🔍 [SCREENSHOT] Screenshots directory:', screenshotsDir);
    if (!existsSync(screenshotsDir)) {
      console.log('🔍 [SCREENSHOT] Creating screenshots directory...');
      mkdirSync(screenshotsDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `screenshot_${timestamp}.jpg`;
    const filePath = join(screenshotsDir, filename);

    console.log('🔍 [SCREENSHOT] Saving to file:', filePath);
    await writeFileAsync(filePath, screenshot.toJPEG(80));

    console.log('✅ [SCREENSHOT] Screenshot saved successfully:', filePath);
    return { ok: true, path: filePath, uploaded: false };
  } catch (error) {
    console.error('❌ [SCREENSHOT] Capture failed:', error);
    return { ok: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

// Start automatic screenshot capture
function startAutoCapture() {
  console.log('🚀 Starting automatic screenshot capture every 2 minutes...');
  screenshotInterval = setInterval(async () => {
    console.log('📸 Starting automatic screenshot capture...');
    const result = await captureScreenshot();
    if (!result.ok) {
      console.error('❌ Auto capture failed:', result.error);
    } else {
      console.log('✅ Screenshot captured successfully:', result.path);
      
      // Attempt automatic upload
        console.log('📤 Attempting automatic upload...');
        
        // Get auth token and user data from renderer's localStorage
        let authToken = null;
        let userData = null;
        let userId = 1; // Fallback default
        let sessionId = 12; // Fallback default
        let empName = 'Unknown'; // Fallback default
        
        if (mainWindow && mainWindow.webContents) {
          try {
            // Get auth token
            authToken = await mainWindow.webContents.executeJavaScript('localStorage.getItem("auth_token")');
            console.log('🔑 [AUTH] Retrieved token:', authToken ? '✅ Present' : '❌ Missing');
            
            // Get user data
            const userDataStr = await mainWindow.webContents.executeJavaScript('localStorage.getItem("user_data")');
            if (userDataStr) {
              userData = JSON.parse(userDataStr);
              userId = userData.userId || userData.id || userData.UserId || 1;
              empName = userData.name || userData.userName || userData.UserName || 'Unknown';
              console.log('👤 [USER] Retrieved user data:', { userId, empName });
            }
            
            // Get current API session ID if available
            const apiSessionId = await mainWindow.webContents.executeJavaScript('sessionStorage.getItem("api_session_id")');
            if (apiSessionId) {
              sessionId = parseInt(apiSessionId) || sessionId;
              console.log('📝 [SESSION] Retrieved session ID:', sessionId);
            }
          } catch (error) {
            console.error('❌ [AUTH] Failed to get user data:', error);
          }
        }
        
        const uploadData = {
          filePath: result.path,
          filename: result.path.split('\\').pop() || 'screenshot.jpg',
          userId: userId,
          sessionId: sessionId,
          empName: empName,
          captureTime: new Date().toISOString(),
          uploadTime: new Date().toISOString(),
          apiUrl: 'https://dooura.fluxionsolution.com/api/v1/screenshots/upload',
          authToken: authToken
        };
        
        try {
          
          // Send upload attempt to renderer for dev tools visibility
          if (mainWindow) {
            mainWindow.webContents.send('upload-attempt', {
              type: 'upload-start',
              data: uploadData,
              timestamp: new Date().toISOString()
            });
          }
          
          // Call the upload function directly (extract the logic from the IPC handler)
          const uploadResult: any = await performScreenshotUpload(uploadData);
          
          // Send upload result to renderer for dev tools visibility
          if (mainWindow) {
            mainWindow.webContents.send('upload-attempt', {
              type: 'upload-complete',
              data: uploadData,
              result: uploadResult,
              timestamp: new Date().toISOString()
            });
          }
          
          if (uploadResult.success) {
            console.log('✅ Screenshot uploaded successfully:', uploadResult.message);
          } else {
            console.error('❌ Screenshot upload failed:', uploadResult.error);
          }
        } catch (uploadError) {
          console.error('❌ Upload attempt failed:', uploadError);
          
          // Send upload error to renderer for dev tools visibility
          if (mainWindow) {
            mainWindow.webContents.send('upload-attempt', {
              type: 'upload-error',
              data: uploadData,
              error: uploadError,
              timestamp: new Date().toISOString()
            });
          }
        }
    }
  }, 2 * 60 * 1000); // 2 minutes
}

// Get path to activity monitor executable
function getActivityMonitorPath(): string {
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  
  if (isDev) {
    // Development: Use project root
    return join(__dirname, '../../extra_resource/Dooura_Activity_Monitor.exe');
  } else {
    // Production: electron-builder places extraResources in resources/ directory
    // Try multiple possible locations
    const appPath = app.getAppPath();
    const resourcesPath = (process as any).resourcesPath || app.getAppPath();
    const possiblePaths = [
      // Standard electron-builder location: resources/extra_resource/
      join(resourcesPath, 'extra_resource', 'Dooura_Activity_Monitor.exe'),
      // Alternative: resources/extraResources/extra_resource/
      join(resourcesPath, 'extraResources', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
      // Another alternative: relative to app path
      join(appPath, '..', 'resources', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
      // Another alternative: relative to app path (extraResources subfolder)
      join(appPath, '..', 'resources', 'extraResources', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
      // Fallback: same directory as app
      join(appPath, '..', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
    ];
    
    // Return first path (will check existence in startActivityMonitor)
    return possiblePaths[0];
  }
}

// Start the activity monitor process
function startActivityMonitor() {
  try {
    const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
    let exePath = getActivityMonitorPath();
    
    console.log('🚀 [ACTIVITY MONITOR] Environment:', isDev ? 'Development' : 'Production');
    console.log('🚀 [ACTIVITY MONITOR] App path:', app.getAppPath());
    const resourcesPath = (process as any).resourcesPath || app.getAppPath();
    console.log('🚀 [ACTIVITY MONITOR] Resources path:', resourcesPath);
    console.log('🚀 [ACTIVITY MONITOR] Initial path:', exePath);
    
    // Check if file exists
    if (!existsSync(exePath)) {
      console.log('⚠️ [ACTIVITY MONITOR] Executable not found at initial path, trying alternatives...');
      
      // Build list of all possible paths
      const allPaths: string[] = [];
      
      if (isDev) {
        // Development paths
        allPaths.push(
          join(__dirname, '../../extra_resource/Dooura_Activity_Monitor.exe'),
          join(__dirname, '../extra_resource/Dooura_Activity_Monitor.exe'),
          join(__dirname, '../../../extra_resource/Dooura_Activity_Monitor.exe'),
        );
      } else {
        // Production paths - electron-builder places extraResources in resources/
        const appPath = app.getAppPath();
        const resourcesPath = (process as any).resourcesPath || app.getAppPath();
        allPaths.push(
          // Standard electron-builder location
          join(resourcesPath, 'extra_resource', 'Dooura_Activity_Monitor.exe'),
          // Alternative structures
          join(resourcesPath, 'extraResources', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
          join(appPath, '..', 'resources', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
          join(appPath, '..', 'resources', 'extraResources', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
          join(appPath, '..', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
          // If app is in asar, try unpacked location
          join(appPath.replace('app.asar', 'app.asar.unpacked'), 'extra_resource', 'Dooura_Activity_Monitor.exe'),
          // Try relative to executable location
          join(process.execPath, '..', 'resources', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
          join(process.execPath, '..', 'extra_resource', 'Dooura_Activity_Monitor.exe'),
        );
      }
      
      // Try each path
      let found = false;
      for (const testPath of allPaths) {
        console.log('🔍 [ACTIVITY MONITOR] Checking:', testPath);
        if (existsSync(testPath)) {
          console.log('✅ [ACTIVITY MONITOR] Found executable at:', testPath);
          exePath = testPath;
          found = true;
          break;
        }
      }
      
      if (!found) {
        console.error('❌ [ACTIVITY MONITOR] Could not find executable in any expected location');
        console.error('❌ [ACTIVITY MONITOR] Searched paths:');
        allPaths.forEach((p, i) => {
          console.error(`   ${i + 1}. ${p}`);
        });
        return false;
      }
    } else {
      console.log('✅ [ACTIVITY MONITOR] Found executable at initial path');
    }
    
    return startActivityMonitorWithPath(exePath);
  } catch (error) {
    console.error('❌ [ACTIVITY MONITOR] Failed to start:', error);
    return false;
  }
}

function startActivityMonitorWithPath(exePath: string): boolean {
  try {
    // Check if process is already running
    if (activityMonitorProcess && !activityMonitorProcess.killed) {
      console.log('⚠️ [ACTIVITY MONITOR] Process already running');
      return true;
    }
    
    // Start the process
    console.log('🚀 [ACTIVITY MONITOR] Launching:', exePath);
    activityMonitorProcess = spawn(exePath, [], {
      detached: false,
      stdio: 'ignore',
      cwd: require('path').dirname(exePath)
    });
    
    activityMonitorProcess.on('error', (error: Error) => {
      console.error('❌ [ACTIVITY MONITOR] Process error:', error);
      activityMonitorProcess = null;
    });
    
    activityMonitorProcess.on('exit', (code: number, signal: string) => {
      console.log(`ℹ️ [ACTIVITY MONITOR] Process exited with code ${code}, signal ${signal}`);
      activityMonitorProcess = null;
    });
    
    // Give it a moment to start
    setTimeout(() => {
      if (activityMonitorProcess && !activityMonitorProcess.killed) {
        console.log('✅ [ACTIVITY MONITOR] Process started successfully (PID:', activityMonitorProcess.pid, ')');
      }
    }, 1000);
    
    return true;
  } catch (error) {
    console.error('❌ [ACTIVITY MONITOR] Failed to spawn process:', error);
    activityMonitorProcess = null;
    return false;
  }
}

// Stop the activity monitor process
function stopActivityMonitor() {
  try {
    if (activityMonitorProcess && !activityMonitorProcess.killed) {
      console.log('🛑 [ACTIVITY MONITOR] Stopping process (PID:', activityMonitorProcess.pid, ')');
      
      // Try graceful shutdown first
      if (process.platform === 'win32') {
        // On Windows, try taskkill first (graceful)
        exec(`taskkill /PID ${activityMonitorProcess.pid} /T`, (error) => {
          if (error) {
            // If graceful fails, force kill
            console.log('⚠️ [ACTIVITY MONITOR] Graceful shutdown failed, forcing kill...');
            try {
              activityMonitorProcess.kill('SIGKILL');
            } catch (e) {
              console.error('❌ [ACTIVITY MONITOR] Failed to kill process:', e);
            }
          } else {
            console.log('✅ [ACTIVITY MONITOR] Process stopped gracefully');
          }
          activityMonitorProcess = null;
        });
      } else {
        // On other platforms, try SIGTERM first, then SIGKILL
        activityMonitorProcess.kill('SIGTERM');
        setTimeout(() => {
          if (activityMonitorProcess && !activityMonitorProcess.killed) {
            console.log('⚠️ [ACTIVITY MONITOR] Process did not stop, forcing kill...');
            activityMonitorProcess.kill('SIGKILL');
          }
          activityMonitorProcess = null;
        }, 3000);
      }
    } else {
      // Fallback: Try to kill by process name if we lost track of the process
      console.log('ℹ️ [ACTIVITY MONITOR] Process reference lost, trying to kill by name...');
      if (process.platform === 'win32') {
        exec('taskkill /IM "Dooura_Activity_Monitor.exe" /F', (error) => {
          if (error) {
            console.log('ℹ️ [ACTIVITY MONITOR] No running process found (or already stopped)');
          } else {
            console.log('✅ [ACTIVITY MONITOR] Process stopped by name');
          }
        });
      } else {
        exec('pkill -f "Dooura_Activity_Monitor"', (error) => {
          if (error) {
            console.log('ℹ️ [ACTIVITY MONITOR] No running process found (or already stopped)');
          } else {
            console.log('✅ [ACTIVITY MONITOR] Process stopped by name');
          }
        });
      }
      activityMonitorProcess = null;
    }
  } catch (error) {
    console.error('❌ [ACTIVITY MONITOR] Error stopping process:', error);
    activityMonitorProcess = null;
  }
}

// Setup auto-start
function setupAutoStart() {
  try {
    app.setLoginItemSettings({
      openAtLogin: true,
      name: 'Dooura TimeDesk',
      path: process.execPath,
      args: []
    });
    console.log('✅ Auto-start configured for', process.platform);
  } catch (error) {
    console.error('Failed to setup auto-start:', error);
  }
}

// Create main window
function createMainWindow() {
  const preloadPath = join(__dirname, '../preload/index.js');
  console.log('🔧 Preload script path:', preloadPath);
  console.log('🔧 Preload script exists:', existsSync(preloadPath));
  
  const defaultState = { width: 1200, height: 800, x: 0, y: 0 };
  const currentWindowState = windowState || defaultState;
  
  mainWindow = new BrowserWindow({
    width: currentWindowState.width,
    height: currentWindowState.height,
    x: currentWindowState.x,
    y: currentWindowState.y,
    minWidth: 800,
    minHeight: 600,
    maxWidth: 1920,
    maxHeight: 1080,
    resizable: true,
    maximizable: true,
    minimizable: true,
    closable: true, // Enable close button for testing
    show: false,
    autoHideMenuBar: true,
    center: !currentWindowState.x && !currentWindowState.y,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      devTools: true, // Enable dev tools for testing
      preload: preloadPath,
    },
  });

  // Load the React app
  const isDev = !app.isPackaged;
  
  if (isDev) {
    // Clear ALL cache and storage in development for hot reload
    mainWindow.webContents.session.clearCache();
    mainWindow.webContents.session.clearStorageData();
    
    // Disable HTTP cache completely for development
    mainWindow.webContents.session.webRequest.onBeforeRequest((details, callback) => {
      callback({});
    });
    
    // Add cache busting query parameter - force fresh load
    const devUrl = 'http://localhost:3000?_=' + Date.now();
    console.log('🔗 Loading dev server (cache cleared):', devUrl);
    mainWindow.loadURL(devUrl);
    
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
  
  // DevTools enabled for testing - can be accessed via F12, Ctrl+Shift+I, etc.

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    
    // Open DevTools automatically for testing (when not packaged)
    if (isDev) {
      setTimeout(() => {
        mainWindow?.webContents.openDevTools();
        console.log('✅ DevTools opened for testing');
      }, 500);
    }
  });
  
  // Also open DevTools when DOM is ready
  mainWindow.webContents.once('dom-ready', () => {
    if (isDev) {
      setTimeout(() => {
        mainWindow?.webContents.openDevTools();
        console.log('✅ DevTools opened (DOM ready)');
      }, 300);
    }
  });

  // Enable hot reload in development
  if (isDev) {
    // Force reload on navigation to ensure fresh content
    mainWindow.webContents.on('did-navigate', () => {
      console.log('🔄 Navigation detected, ensuring fresh content');
    });

    // Reload on load failure
    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
      if (validatedURL && validatedURL.includes('localhost:3000')) {
        console.log('🔄 Reloading window due to load failure...', errorDescription);
        setTimeout(() => {
          const reloadUrl = 'http://localhost:3000?t=' + Date.now();
          mainWindow?.loadURL(reloadUrl);
        }, 1000);
      }
    });

    // Keyboard shortcut for manual reload with cache clear
    mainWindow.webContents.on('before-input-event', (event, input) => {
      if ((input.control || input.meta) && input.key.toLowerCase() === 'r') {
        event.preventDefault();
        console.log('🔄 Manual reload with cache clear triggered');
        mainWindow.webContents.session.clearCache();
        mainWindow.webContents.session.clearStorageData();
        const reloadUrl = 'http://localhost:3000?_=' + Date.now();
        mainWindow?.loadURL(reloadUrl);
      }
    });
  }

  // Prevent window close when user is checked in
  mainWindow.on('close', (event: any) => {
    if (isCheckedIn) {
      event.preventDefault();
      console.log('⚠️ Cannot close app - User is still checked in. Please check out first.');
      
      // Show a dialog to inform the user
      const { dialog } = require('electron');
      dialog.showMessageBox(mainWindow!, {
        type: 'warning',
        title: 'Cannot Close Application',
        message: 'You are currently checked in',
        detail: 'Please check out before closing the application to ensure your time is properly tracked.',
        buttons: ['OK']
      });
    } else {
      console.log('✅ App closing - User has checked out');
      // Allow the app to close normally
    }
  });

  // Save window state on move/resize
  mainWindow.on('move', () => saveWindowState());
  mainWindow.on('resize', () => saveWindowState());

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }: { url: string }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

function ensureSleepBlocked() {
  if (sleepBlockerId !== null && powerSaveBlocker.isStarted(sleepBlockerId)) return;
  const mode = keepDisplayOn ? 'prevent-display-sleep' : 'prevent-app-suspension';
  sleepBlockerId = powerSaveBlocker.start(mode);
}

function stopSleepBlocking() {
  if (sleepBlockerId !== null && powerSaveBlocker.isStarted(sleepBlockerId)) {
    powerSaveBlocker.stop(sleepBlockerId);
  }
  sleepBlockerId = null;
}

function createTray() {
  try {
    const iconPath = require('path').join(__dirname, '../../assets/icon.png');
    const icon = nativeImage.createFromPath(iconPath);
    tray = new Tray(icon.isEmpty() ? undefined : icon);
  } catch {
    tray = new Tray(nativeImage.createEmpty());
  }

  // Ensure visibility on macOS even if icon fails to load
  if (process.platform === 'darwin' && tray) {
    try { tray.setTitle('TimeDesk'); } catch {}
  }

  const buildMenu = () => Menu.buildFromTemplate([
    {
      label: 'Keep Awake (CPU only)',
      type: 'checkbox',
      checked: !keepDisplayOn,
      click: (item: any) => {
        keepDisplayOn = !item.checked ? true : false; // toggled by other item
        stopSleepBlocking();
        ensureSleepBlocked();
        updateTrayMenu();
      }
    },
    {
      label: 'Keep Display On',
      type: 'checkbox',
      checked: keepDisplayOn,
      click: (item: any) => {
        keepDisplayOn = item.checked;
        stopSleepBlocking();
        ensureSleepBlocked();
        updateTrayMenu();
      }
    },
    { type: 'separator' },
    { label: 'Show Window', click: () => mainWindow?.show() },
    { label: 'Quit', click: () => { stopSleepBlocking(); app.quit(); } }
  ]);

  const updateTrayMenu = () => {
    if (!tray) return;
    tray.setToolTip(keepDisplayOn ? 'TimeDesk • Display awake' : 'TimeDesk • CPU awake');
    tray.setContextMenu(buildMenu());
  };

  updateTrayMenu();
}

// Setup IPC handlers
function setupIpcHandlers() {
  // Screenshot handlers
  ipcMain.handle('startCapture', async () => {
    startAutoCapture();
    return { success: true };
  });

  ipcMain.handle('stopCapture', async () => {
    if (screenshotInterval) {
      clearInterval(screenshotInterval);
      screenshotInterval = null;
    }
    return { success: true };
  });

  ipcMain.handle('captureScreenshot', async () => {
    return await captureScreenshot();
  });

  ipcMain.handle('getCaptureStatus', async () => {
    return { 
      isCapturing: screenshotInterval !== null,
      interval: screenshotInterval ? 120000 : 0 // 2 minutes in ms
    };
  });

  // File operations
  ipcMain.handle('openFile', async (_: any, filePath: string) => {
    shell.openPath(filePath);
  });

  ipcMain.handle('deleteFile', async (_: any, filePath: string) => {
    const fs = require('fs');
    try {
      fs.unlinkSync(filePath);
      return true;
    } catch (error) {
      console.error('Failed to delete file:', error);
      return false;
    }
  });

  ipcMain.handle('openScreenshotsFolder', async () => {
    const path = require('path');
    const screenshotsDir = path.join(app.getPath('userData'), 'screenshots');
    shell.openPath(screenshotsDir);
  });

  // System info
  ipcMain.handle('get-system-info', () => {
    return {
      platform: process.platform,
      version: app.getVersion(),
      arch: process.arch,
    };
  });

  // Check-in/Check-out state management
  ipcMain.handle('set-checked-in', async () => {
    isCheckedIn = true;
    console.log('✅ User checked in - Close button will be disabled');
    return { success: true, isCheckedIn: true };
  });

  ipcMain.handle('set-checked-out', async () => {
    isCheckedIn = false;
    console.log('✅ User checked out - Close button will be enabled');
    return { success: true, isCheckedIn: false };
  });

  ipcMain.handle('get-check-in-status', async () => {
    return { isCheckedIn };
  });

  // Screenshot upload to API
  ipcMain.handle('uploadScreenshotToCloud', async (_, uploadData) => {
    try {
      const { filePath, filename, userId, sessionId, empName, captureTime, uploadTime, apiUrl } = uploadData;
      
      console.log('📤 Uploading screenshot to API:', {
        filename,
        userId,
        sessionId,
        empName,
        apiUrl
      });

      // Read the file
      const fs = require('fs');
      const fileBuffer = fs.readFileSync(filePath);
      
      // Create form data for multipart upload
      const FormData = require('form-data');
      const form = new FormData();
      
      form.append('File', fileBuffer, {
        filename: filename,
        contentType: 'image/jpeg'
      });
      form.append('UserId', userId.toString());
      form.append('SessionId', sessionId.toString());
      form.append('EmpName', empName);
      form.append('CaptureTime', captureTime);
      form.append('UploadTime', uploadTime);

      // Make the API request
      const https = require('https');
      const http = require('http');
      const url = require('url');
      
      const parsedUrl = new url.URL(apiUrl);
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
          // 'Authorization': 'Bearer test-token-for-debug' // Temporarily disabled for testing
        },
        timeout: 30000 // 30 second timeout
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
                console.log('✅ Screenshot uploaded successfully:', response);
                resolve({
                  success: true,
                  message: 'Screenshot uploaded successfully',
                  uploadUrl: response.uploadUrl || response.url || apiUrl,
                  response: response
                });
              } else {
                console.error('❌ Upload failed with status:', res.statusCode, response);
                resolve({
                  success: false,
                  error: response.message || response.error || `Upload failed with status ${res.statusCode}`,
                  statusCode: res.statusCode
                });
              }
            } catch (parseError) {
              console.error('❌ Failed to parse response:', parseError);
              resolve({
                success: false,
                error: 'Invalid response from server',
                rawResponse: data
              });
            }
          });
        });

        req.on('error', (error) => {
          console.error('❌ Upload request failed:', error);
          resolve({
            success: false,
            error: error.message || 'Network error during upload'
          });
        });

        req.on('timeout', () => {
          console.error('❌ Upload request timed out');
          req.destroy();
          resolve({
            success: false,
            error: 'Upload request timed out'
          });
        });

        // Send the form data
        form.pipe(req);
      });

    } catch (error) {
      console.error('❌ Upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown upload error'
      };
    }
  });

    // Test API connection
    ipcMain.handle('testScreenshotUpload', async (_, testData) => {
      try {
        const { userId, sessionId, empName, apiUrl } = testData;
        
        console.log('🔍 [TEST] ===========================================');
        console.log('🔍 [TEST] Testing API connection');
        console.log('🔍 [TEST] - API URL:', apiUrl);
        console.log('🔍 [TEST] - User ID:', userId);
        console.log('🔍 [TEST] - Session ID:', sessionId);
        console.log('🔍 [TEST] - Employee Name:', empName);
        console.log('🔍 [TEST] ===========================================');

        const https = require('https');
        const http = require('http');
        const url = require('url');
        
        const parsedUrl = new url.URL(apiUrl);
        const isHttps = parsedUrl.protocol === 'https:';
        const client = isHttps ? https : http;
        
        // Create a test file buffer (small test image)
        const testImageBuffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
        
        // Create form data for multipart upload (same format as actual upload)
        const FormData = require('form-data');
        const form = new FormData();
        
        form.append('File', testImageBuffer, {
          filename: 'test.png',
          contentType: 'image/png'
        });
        form.append('UserId', userId.toString());
        form.append('SessionId', sessionId.toString());
        form.append('EmpName', empName);
        const testCaptureTime = new Date().toISOString();
        const testUploadTime = new Date().toISOString();
        form.append('CaptureTime', testCaptureTime);
        form.append('UploadTime', testUploadTime);

        // Generate cURL command for manual testing
        const testCurlCommand = `curl -X POST "${apiUrl}" \\
  -H "Content-Type: multipart/form-data" \\
  -H "User-Agent: DoouraTimeDesk/1.0.0" \\
  -F "File=@test.png" \\
  -F "UserId=${userId}" \\
  -F "SessionId=${sessionId}" \\
  -F "EmpName=${empName}" \\
  -F "CaptureTime=${testCaptureTime}" \\
  -F "UploadTime=${testUploadTime}" \\
  -v`;

        console.log('📋 [CURL TEST] ===========================================');
        console.log('📋 [CURL TEST] Copy this command to test API manually:');
        console.log('📋 [CURL TEST] (Replace test.png with actual screenshot file)');
        console.log('📋 [CURL TEST] ===========================================');
        console.log(testCurlCommand);
        console.log('📋 [CURL TEST] ===========================================');

        const options = {
          hostname: parsedUrl.hostname,
          port: parsedUrl.port || (isHttps ? 443 : 80),
          path: parsedUrl.pathname,
          method: 'POST',
          headers: {
            ...form.getHeaders(),
            'User-Agent': 'DoouraTimeDesk/1.0.0'
            // 'Authorization': 'Bearer test-token-for-debug' // Temporarily disabled for testing
          },
          timeout: 10000 // 10 second timeout for test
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
                  console.log('✅ API connection test successful:', response);
                  resolve({
                    success: true,
                    message: 'API connection successful',
                    response: response
                  });
                } else {
                  console.error('❌ API test failed with status:', res.statusCode, response);
                  resolve({
                    success: false,
                    message: `API test failed with status ${res.statusCode}`,
                    error: response.message || response.error || 'Unknown error',
                    statusCode: res.statusCode
                  });
                }
              } catch (parseError) {
                console.error('❌ Failed to parse response:', parseError);
                resolve({
                  success: false,
                  message: 'Invalid response from server',
                  rawResponse: data
                });
              }
            });
          });

          req.on('error', (error) => {
            console.error('❌ API test request failed:', error);
            resolve({
              success: false,
              message: `API connection failed: ${error.message}`
            });
          });

          req.on('timeout', () => {
            console.error('❌ API test request timed out');
            req.destroy();
            resolve({
              success: false,
              message: 'API connection test timed out'
            });
          });

          // Send the form data
          form.pipe(req);
        });

      } catch (error) {
        console.error('❌ API test error:', error);
        return {
          success: false,
          message: error instanceof Error ? error.message : 'Unknown API test error'
        };
      }
    });
}

// App event handlers
app.whenReady().then(async () => {
  console.log('🚀 Dooura TimeDesk starting...');
  
  loadWindowState();
  setupIpcHandlers();
  createMainWindow();
  createTray();
  setupAutoStart();
  
  // Start activity monitor process
  startActivityMonitor();
  
  // Start automatic screenshot capture
  startAutoCapture();
  ensureSleepBlocked();
  
  console.log('✅ Dooura TimeDesk initialized successfully');
});

app.on('window-all-closed', () => {
  // Allow app to quit for testing
  app.quit();
  console.log('✅ App quitting for testing');
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});

app.on('before-quit', async () => {
  // Cleanup resources
  if (screenshotInterval) {
    clearInterval(screenshotInterval);
  }
  stopSleepBlocking();
  
  // Stop activity monitor process
  stopActivityMonitor();
});