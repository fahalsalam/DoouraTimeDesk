const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Screenshot capture methods
  startCapture: () => ipcRenderer.invoke('startCapture'),
  stopCapture: () => ipcRenderer.invoke('stopCapture'),
  captureScreenshot: () => ipcRenderer.invoke('captureScreenshot'),
  getCaptureStatus: () => ipcRenderer.invoke('getCaptureStatus'),
  
  // File operations
  openFile: (filePath) => ipcRenderer.invoke('openFile', filePath),
  deleteFile: (filePath) => ipcRenderer.invoke('deleteFile', filePath),
  openScreenshotsFolder: () => ipcRenderer.invoke('openScreenshotsFolder'),
  
  // Screenshot upload to cloud
  uploadScreenshotToCloud: (uploadData) => ipcRenderer.invoke('uploadScreenshotToCloud', uploadData),
  testScreenshotUpload: (config) => ipcRenderer.invoke('testScreenshotUpload', config),
});
