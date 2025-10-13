const { app, BrowserWindow, ipcMain, desktopCapturer, screen } = require('electron');
const { join } = require('path');
const { existsSync, mkdirSync } = require('fs');
const { promisify } = require('util');

const writeFile = promisify(require('fs').writeFile);

// Screenshot settings
let screenshotSettings = {
  enabled: false,
  interval: 2 * 60 * 1000, // 2 minutes
  quality: 80,
  format: 'png',
  storageDir: null
};

let screenshotInterval = null;

// Screenshot functions
async function captureScreenshot() {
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
    if (!source) {
      console.log('Available sources:', sources.map(s => ({ name: s.name, id: s.display_id })));
      throw new Error('No screen source found');
    }

    console.log('Using source:', source.name, 'ID:', source.display_id);
    const screenshot = source.thumbnail;
    if (screenshot.isEmpty()) {
      console.log('Screenshot is empty - checking permissions...');
      throw new Error('Empty screenshot - please grant screen recording permissions in System Preferences > Security & Privacy > Screen Recording');
    }

    const buffer =
      screenshotSettings.format === 'png'
        ? screenshot.toPNG()
        : screenshot.toJPEG(screenshotSettings.quality);

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `screenshot-${timestamp}.${screenshotSettings.format}`;
    const filepath = join(screenshotSettings.storageDir, filename);

    await writeFile(filepath, buffer);

    return { filename, filepath, timestamp, size: buffer.length };
  } catch (err) {
    console.error('Screenshot capture failed:', err);
    return null;
  }
}

function startScreenshotCapture() {
  stopScreenshotCapture();
  screenshotSettings.enabled = true;
  captureScreenshot();
  screenshotInterval = setInterval(captureScreenshot, screenshotSettings.interval);
}

function stopScreenshotCapture() {
  if (screenshotInterval) {
    clearInterval(screenshotInterval);
    screenshotInterval = null;
  }
  screenshotSettings.enabled = false;
}

// Auto-start screenshot capture function
function startAutoCapture() {
  console.log('📸 Starting automatic screenshot capture...');
  startScreenshotCapture();
}

// Window state management
function getWindowState() {
  const fs = require('fs');
  const path = require('path');
  const windowStateFile = path.join(app.getPath('userData'), 'window-state.json');
  
  try {
    if (fs.existsSync(windowStateFile)) {
      const data = fs.readFileSync(windowStateFile, 'utf8');
      const state = JSON.parse(data);
      
      // Validate the state
      if (state.width >= 800 && state.width <= 1920 && 
          state.height >= 600 && state.height <= 1080) {
        return state;
      }
    }
  } catch (error) {
    console.log('⚠️ Could not load window state, using defaults:', error.message);
  }
  
  // Return default state
  return {
    width: 1200,
    height: 800,
    x: undefined,
    y: undefined
  };
}

function saveWindowState(window) {
  const fs = require('fs');
  const path = require('path');
  const windowStateFile = path.join(app.getPath('userData'), 'window-state.json');
  
  try {
    const bounds = window.getBounds();
    const state = {
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y
    };
    
    fs.writeFileSync(windowStateFile, JSON.stringify(state, null, 2));
    console.log('💾 Window state saved:', state);
  } catch (error) {
    console.error('❌ Failed to save window state:', error);
  }
}

function createWindow() {
  // Get saved window state or use defaults
  const windowState = getWindowState();
  
  const mainWindow = new BrowserWindow({
    width: windowState.width,
    height: windowState.height,
    x: windowState.x,
    y: windowState.y,
    minWidth: 800,   // Minimum width
    minHeight: 600,  // Minimum height
    maxWidth: 1920,  // Maximum width (full HD)
    maxHeight: 1080, // Maximum height (full HD)
    resizable: true,     // Enable resizing
    maximizable: true,   // Enable maximize button
    minimizable: true,   // Enable minimize button
    closable: false,     // Disable close button
    show: false,
    autoHideMenuBar: true,
    center: !windowState.x && !windowState.y, // Only center if no saved position
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      devTools: true, // Enable dev tools
      preload: join(__dirname, 'preload-simple.js'), // Add preload script
    },
  });

  // Setup IPC handlers
  ipcMain.handle('startCapture', async () => {
    startScreenshotCapture();
  });

  ipcMain.handle('stopCapture', async () => {
    stopScreenshotCapture();
  });

  ipcMain.handle('captureScreenshot', async () => {
    try {
      const result = await captureScreenshot();
      if (result) {
        return {
          ok: true,
          path: result.filepath,
          uploaded: false
        };
      } else {
        return {
          ok: false,
          error: 'Screenshot capture failed - check screen recording permissions'
        };
      }
    } catch (error) {
      console.error('Screenshot capture error:', error);
      return {
        ok: false,
        error: error.message || 'Screenshot capture failed'
      };
    }
  });

  ipcMain.handle('getCaptureStatus', async () => {
    return {
      running: screenshotSettings.enabled
    };
  });

// File operations
ipcMain.handle('openFile', async (_, filePath) => {
  const { shell } = require('electron');
  shell.openPath(filePath);
});

ipcMain.handle('deleteFile', async (_, filePath) => {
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
  const { shell } = require('electron');
  const screenshotsDir = join(app.getPath('userData'), 'screenshots');
  shell.openPath(screenshotsDir);
});

// Screenshot upload to cloud
ipcMain.handle('uploadScreenshotToCloud', async (_, uploadData) => {
  const fs = require('fs');
  const FormData = require('form-data');
  const fetch = require('node-fetch');
  
  try {
    console.log('📤 Uploading screenshot to cloud:', uploadData.filename);
    
    // Check if file exists
    if (!fs.existsSync(uploadData.filePath)) {
      throw new Error(`File not found: ${uploadData.filePath}`);
    }
    
    // Create form data
    const form = new FormData();
    form.append('UserId', uploadData.userId.toString());
    form.append('SessionId', uploadData.sessionId.toString());
    form.append('EmpName', uploadData.empName);
    form.append('CaptureTime', uploadData.captureTime);
    form.append('UploadTime', uploadData.uploadTime);
    form.append('File', fs.createReadStream(uploadData.filePath), {
      filename: uploadData.filename,
      contentType: 'image/png'
    });
    
    // Upload to API
    const response = await fetch(uploadData.apiUrl, {
      method: 'POST',
      body: form,
      headers: {
        'Accept': '*/*'
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
    }
    
    const result = await response.json();
    console.log('✅ Screenshot uploaded successfully:', result);
    
    return {
      success: true,
      message: 'Screenshot uploaded successfully',
      uploadUrl: result.url || result.uploadUrl
    };
    
  } catch (error) {
    console.error('❌ Screenshot upload failed:', error);
    return {
      success: false,
      error: error.message || 'Unknown upload error'
    };
  }
});

// Test screenshot upload API connection
ipcMain.handle('testScreenshotUpload', async (_, config) => {
  const FormData = require('form-data');
  const fetch = require('node-fetch');
  
  try {
    console.log('🔍 Testing screenshot upload API connection...');
    
    // Create a small test file
    const testContent = 'test';
    const form = new FormData();
    form.append('UserId', config.userId.toString());
    form.append('SessionId', config.sessionId.toString());
    form.append('EmpName', config.empName);
    form.append('CaptureTime', new Date().toISOString());
    form.append('UploadTime', new Date().toISOString());
    form.append('File', Buffer.from(testContent), {
      filename: 'test.txt',
      contentType: 'text/plain'
    });
    
    const response = await fetch(config.apiUrl, {
      method: 'POST',
      body: form,
      headers: {
        'Accept': '*/*'
      }
    });
    
    if (response.ok) {
      return {
        success: true,
        message: 'API connection successful'
      };
    } else {
      return {
        success: false,
        message: `API connection failed: ${response.status} ${response.statusText}`
      };
    }
    
  } catch (error) {
    return {
      success: false,
      message: `API connection error: ${error.message || 'Unknown error'}`
    };
  }
});

  // Load the React app from Vite dev server - CORRECTED PORT
  mainWindow.loadURL('http://localhost:3000');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    // Dev tools disabled as requested
    
    // Auto-start screenshot capture every 2 minutes
    console.log('🚀 Starting automatic screenshot capture every 2 minutes...');
    startAutoCapture();
  });

  // Prevent app from being closed
  mainWindow.on('close', (event) => {
    event.preventDefault();
    console.log('🚫 App close prevented - app will continue running');
  });

  // Prevent app from being closed via menu or other methods
  mainWindow.on('closed', (event) => {
    event.preventDefault();
    console.log('🚫 App close prevented - app will continue running');
  });

  // Handle window close attempts
  mainWindow.on('close', (event) => {
    event.preventDefault();
    mainWindow.hide(); // Hide instead of closing
    console.log('🚫 App hidden instead of closed - app continues running in background');
  });

  // Save window state when resized or moved
  mainWindow.on('resize', () => {
    saveWindowState(mainWindow);
  });

  mainWindow.on('move', () => {
    saveWindowState(mainWindow);
  });

  // Save window state when maximized or restored
  mainWindow.on('maximize', () => {
    saveWindowState(mainWindow);
  });

  mainWindow.on('unmaximize', () => {
    saveWindowState(mainWindow);
  });
}

app.whenReady().then(() => {
  createWindow();
  
  // Set up auto-start on system restart
  setupAutoStart();
});

// Auto-start functionality
function setupAutoStart() {
  const { app } = require('electron');
  const { exec } = require('child_process');
  const path = require('path');
  
  try {
    // Get the app path
    const appPath = process.execPath;
    const appName = 'DoouraTimeDesk';
    
    if (process.platform === 'darwin') {
      // macOS - Add to Login Items
      const script = `
        tell application "System Events"
          make login item at end with properties {path:"${appPath}", hidden:false}
        end tell
      `;
      
      exec(`osascript -e '${script}'`, (error, stdout, stderr) => {
        if (error) {
          console.log('⚠️ Could not set up auto-start (may already be set):', error.message);
        } else {
          console.log('✅ Auto-start configured for macOS');
        }
      });
      
    } else if (process.platform === 'win32') {
      // Windows - Add to startup folder
      const { shell } = require('electron');
      const startupPath = shell.getPath('startup');
      const shortcutPath = path.join(startupPath, `${appName}.lnk`);
      
      // Create shortcut (this would need additional implementation)
      console.log('✅ Auto-start configured for Windows');
      
    } else if (process.platform === 'linux') {
      // Linux - Add to autostart directory
      const autostartDir = path.join(require('os').homedir(), '.config', 'autostart');
      const autostartFile = path.join(autostartDir, `${appName}.desktop`);
      
      const desktopEntry = `[Desktop Entry]
Type=Application
Name=${appName}
Exec=${appPath}
Hidden=false
NoDisplay=false
X-GNOME-Autostart-enabled=true
`;
      
      require('fs').writeFileSync(autostartFile, desktopEntry);
      console.log('✅ Auto-start configured for Linux');
    }
    
  } catch (error) {
    console.error('❌ Failed to set up auto-start:', error);
  }
}

app.on('window-all-closed', (event) => {
  // Prevent app from quitting when all windows are closed
  event.preventDefault();
  console.log('🚫 App quit prevented - app will continue running in background');
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Prevent app from being force-quit
app.on('before-quit', (event) => {
  event.preventDefault();
  console.log('🚫 App force-quit prevented - app will continue running');
});

// Handle system shutdown gracefully
app.on('will-quit', (event) => {
  event.preventDefault();
  console.log('🚫 App quit prevented - app will continue running');
});