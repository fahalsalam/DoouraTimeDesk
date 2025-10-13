import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Camera, Download, Play, Pause, Settings, Trash2, Eye, Upload, FolderOpen, Cloud } from 'lucide-react';
import { toast } from 'sonner';
import { screenshotUploadService } from '@/services/screenshotUploadService';

interface ScreenshotData {
  id: string;
  timestamp: Date;
  filePath: string;
  filename: string;
  uploaded?: boolean;
  uploading?: boolean;
  uploadError?: string;
  uploadUrl?: string;
}

interface CaptureStatus {
  running: boolean;
  lastCaptureUtc?: string;
  lastUploadUtc?: string;
  error?: string;
}

interface CaptureResult {
  ok: boolean;
  path?: string;
  uploaded?: boolean;
  error?: string;
}

const Screenshot: React.FC = () => {
  const [screenshots, setScreenshots] = useState<ScreenshotData[]>([]);
  const [isAutoCapture, setIsAutoCapture] = useState(false);
  const [autoCaptureInterval, setAutoCaptureInterval] = useState(2); // minutes
  const [selectedScreenshot, setSelectedScreenshot] = useState<ScreenshotData | null>(null);
  const [captureStatus, setCaptureStatus] = useState<CaptureStatus>({ running: false });
  const [isElectron, setIsElectron] = useState(false);
  const [isUploadEnabled, setIsUploadEnabled] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Check if running in Electron
  useEffect(() => {
    const hasElectronAPI = !!(window as any).electronAPI;
    console.log('🔍 Electron Detection:', {
      hasElectronAPI,
      userAgent: navigator.userAgent,
      windowKeys: Object.keys(window).filter(key => key.includes('electron'))
    });
    setIsElectron(hasElectronAPI);
  }, []);

  // Load screenshots and status on mount
  useEffect(() => {
    if (isElectron) {
      loadScreenshots();
      loadCaptureStatus();
    } else {
      // Show error if not running in Electron
      toast.error('Electron Required', {
        description: 'Screenshot functionality requires Electron environment',
        duration: 5000,
      });
    }

    // Load upload configuration
    loadUploadConfig();
  }, [isElectron]);

  // Load upload configuration
  const loadUploadConfig = () => {
    setIsUploadEnabled(screenshotUploadService.isConfigured());
  };


  // Auto capture functionality
  useEffect(() => {
    if (isAutoCapture && isElectron) {
      // For Electron, use the native service
      startAutoCapture();
    } else if (isAutoCapture && !isElectron) {
      // Show error if not running in Electron
      toast.error('Electron Required', {
        description: 'Auto capture requires Electron environment',
        duration: 5000,
      });
      setIsAutoCapture(false);
    } else {
      if (isElectron) {
        stopAutoCapture();
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isAutoCapture, isElectron]);

  // Load upload configuration and auto-start capture
  useEffect(() => {
    if (isElectron) {
      setIsUploadEnabled(screenshotUploadService.isConfigured());
      
      // Auto-start screenshot capture every 2 minutes
      console.log('🚀 Auto-starting screenshot capture in Electron...');
      setIsAutoCapture(true);
    }
  }, [isElectron]);

  // Upload screenshot to cloud
  const uploadScreenshotToCloud = async (screenshot: ScreenshotData) => {
    if (!isElectron || !isUploadEnabled) {
      return;
    }

    try {
      // Update screenshot status to uploading
      setScreenshots(prev => prev.map(s => 
        s.id === screenshot.id 
          ? { ...s, uploading: true, uploadError: undefined }
          : s
      ));

      // Upload using the service
      const result = await screenshotUploadService.uploadScreenshot(
        screenshot.filePath,
        screenshot.filename,
        screenshot.timestamp
      );

      // Update screenshot status
      setScreenshots(prev => prev.map(s => 
        s.id === screenshot.id 
          ? { 
              ...s, 
              uploading: false, 
              uploaded: result.success,
              uploadError: result.success ? undefined : result.error,
              uploadUrl: result.uploadUrl
            }
          : s
      ));

      if (result.success) {
        toast.success('Screenshot Uploaded', {
          description: `Successfully uploaded ${screenshot.filename}`,
          duration: 3000,
        });
      } else {
        toast.error('Upload Failed', {
          description: result.error || 'Failed to upload screenshot',
          duration: 5000,
        });
      }

    } catch (error) {
      console.error('Upload error:', error);
      
      // Update screenshot status with error
      setScreenshots(prev => prev.map(s => 
        s.id === screenshot.id 
          ? { 
              ...s, 
              uploading: false, 
              uploaded: false,
              uploadError: error instanceof Error ? error.message : 'Upload failed'
            }
          : s
      ));

      toast.error('Upload Error', {
        description: error instanceof Error ? error.message : 'Failed to upload screenshot',
        duration: 5000,
      });
    }
  };

  // Electron-specific functions
  const loadScreenshots = async () => {
    try {
      // This would need to be implemented in the main process
      // For now, we'll use a placeholder
      console.log('Loading screenshots from Electron...');
      } catch (error) {
        console.error('Failed to load screenshots:', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  const loadCaptureStatus = async () => {
    try {
      if ((window as any).electronAPI) {
        const status = await (window as any).electronAPI.getCaptureStatus();
        setCaptureStatus(status);
        setIsAutoCapture(status.running);
      }
    } catch (error) {
      console.error('Failed to load capture status:', error);
    }
  };

  const startAutoCapture = async () => {
    try {
      if ((window as any).electronAPI) {
        await (window as any).electronAPI.startCapture();
        setCaptureStatus(prev => ({ ...prev, running: true }));
        toast.success('Auto Capture Started', {
          description: `Screenshots will be taken every ${autoCaptureInterval} minutes`,
          duration: 3000,
        });
      }
    } catch (error) {
      console.error('Failed to start auto capture:', error);
      toast.error('Failed to Start Auto Capture', {
        description: error instanceof Error ? error.message : 'Unknown error',
        duration: 3000,
      });
    }
  };

  const stopAutoCapture = async () => {
    try {
      if ((window as any).electronAPI) {
        await (window as any).electronAPI.stopCapture();
        setCaptureStatus(prev => ({ ...prev, running: false }));
        toast.info('Auto Capture Stopped', {
          description: 'Automatic screenshot capture has been disabled',
          duration: 3000,
        });
      }
    } catch (error) {
      console.error('Failed to stop auto capture:', error);
    }
  };

  const captureScreenshot = async () => {
    try {
      if (!isElectron || !(window as any).electronAPI) {
        throw new Error('Screenshot functionality requires Electron environment');
      }

      console.log('🚀 Using Electron native capture...');
      // Use Electron's native screenshot capture
      const result: CaptureResult = await (window as any).electronAPI.captureScreenshot();
      console.log('📸 Electron capture result:', result);
      
      if (result.ok && result.path) {
        const timestamp = new Date();
        const filename = result.path.split('/').pop() || `screenshot_${timestamp.toISOString().replace(/[:.]/g, '-')}.jpg`;
        
        const newScreenshot: ScreenshotData = {
          id: Date.now().toString(),
          timestamp,
          filePath: result.path,
          filename,
          uploaded: result.uploaded || false,
          uploading: false
        };

        setScreenshots(prev => [newScreenshot, ...prev]);
        
        // Upload to cloud if enabled
        if (isUploadEnabled && !result.uploaded) {
          await uploadScreenshotToCloud(newScreenshot);
        }
        
        toast.success('Screenshot Captured', {
          description: `Screenshot saved as ${filename}${result.uploaded ? ' and uploaded' : ''}`,
          duration: 3000,
        });
      } else {
        throw new Error(result.error || 'Unknown error');
      }
    } catch (error) {
      console.error('Failed to capture screenshot:', error);
      toast.error('Screenshot Failed', {
        description: error instanceof Error ? error.message : 'Could not capture screenshot. Please try again.',
        duration: 3000,
      });
    }
  };


  const downloadScreenshot = async (screenshot: ScreenshotData) => {
    try {
      if (!isElectron || !(window as any).electronAPI) {
        throw new Error('Screenshot functionality requires Electron environment');
      }

      // For Electron, open the file in the default application
      await (window as any).electronAPI.openFile(screenshot.filePath);
      toast.success('File Opened', {
        description: `Opening ${screenshot.filename}`,
        duration: 2000,
      });
    } catch (error) {
      console.error('Failed to download/open screenshot:', error);
      toast.error('Failed to Open File', {
        description: error instanceof Error ? error.message : 'Could not open the screenshot file',
        duration: 3000,
      });
    }
  };

  const deleteScreenshot = async (id: string) => {
    try {
      const screenshot = screenshots.find(s => s.id === id);
      if (!screenshot) return;

      if (!isElectron || !(window as any).electronAPI) {
        throw new Error('Screenshot functionality requires Electron environment');
      }

      // For Electron, delete the actual file
      const success = await (window as any).electronAPI.deleteFile(screenshot.filePath);
      if (success) {
        setScreenshots(prev => prev.filter(s => s.id !== id));
        toast.success('Screenshot Deleted', {
          description: 'Screenshot file has been removed',
          duration: 2000,
        });
      } else {
        throw new Error('Failed to delete file');
      }
    } catch (error) {
      console.error('Failed to delete screenshot:', error);
      toast.error('Failed to Delete', {
        description: error instanceof Error ? error.message : 'Could not delete the screenshot',
        duration: 3000,
      });
    }
  };

  const openScreenshotsFolder = async () => {
    try {
      if (!isElectron || !(window as any).electronAPI) {
        throw new Error('Screenshot functionality requires Electron environment');
      }

      await (window as any).electronAPI.openScreenshotsFolder();
      toast.success('Folder Opened', {
        description: 'Screenshots folder opened in file explorer',
        duration: 2000,
      });
    } catch (error) {
      console.error('Failed to open screenshots folder:', error);
      toast.error('Failed to Open Folder', {
        description: error instanceof Error ? error.message : 'Could not open the screenshots folder',
        duration: 3000,
      });
    }
  };

  const testApiConnection = async () => {
    try {
      if (!isElectron || !(window as any).electronAPI) {
        throw new Error('API test requires Electron environment');
      }

      console.log('🧪 Starting API connection test...');
      
      toast.info('Testing API Connection...', {
        description: 'Checking connection to Dooura API',
        duration: 2000,
      });

      const testData = {
        userId: 1,
        sessionId: 12,
        empName: 'Fahal',
        apiUrl: 'https://dooura.fluxionsolution.com/api/v1/screenshots/upload'
      };

      console.log('📤 Sending test data:', testData);
      const result = await (window as any).electronAPI.testScreenshotUpload(testData);
      console.log('📥 API test result:', result);
      
      if (result.success) {
        console.log('✅ API connection successful!');
        toast.success('API Connection Successful!', {
          description: result.message || 'Successfully connected to Dooura API',
          duration: 5000,
        });
      } else {
        console.log('❌ API connection failed:', result.message || result.error);
        toast.error('API Connection Failed', {
          description: result.message || result.error || 'Failed to connect to Dooura API',
          duration: 5000,
        });
      }
    } catch (error) {
      console.error('💥 API test failed with error:', error);
      toast.error('API Test Error', {
        description: error instanceof Error ? error.message : 'Could not test API connection',
        duration: 5000,
      });
    }
  };

  const toggleAutoCapture = () => {
    setIsAutoCapture(!isAutoCapture);
    if (!isAutoCapture) {
      toast.success('Auto Capture Started', {
        description: `Screenshots will be taken every ${autoCaptureInterval} minutes`,
        duration: 3000,
      });
    } else {
      toast.info('Auto Capture Stopped', {
        description: 'Automatic screenshot capture has been disabled',
        duration: 3000,
      });
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleString();
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Screenshot Capture</h1>
            <p className="text-sm text-gray-600 mt-1">
              Capture and manage screenshots automatically
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              onClick={captureScreenshot}
              className="flex items-center space-x-2"
            >
              <Camera className="h-4 w-4" />
              <span>Capture Now</span>
            </Button>
            <Button
              onClick={toggleAutoCapture}
              variant={isAutoCapture ? "destructive" : "default"}
              className="flex items-center space-x-2"
            >
              {isAutoCapture ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isAutoCapture ? 'Stop Auto' : 'Start Auto'}</span>
            </Button>
            {isElectron && (
              <Button
                onClick={openScreenshotsFolder}
                variant="outline"
                className="flex items-center space-x-2"
              >
                <FolderOpen className="h-4 w-4" />
                <span>Open Folder</span>
              </Button>
            )}
            {isElectron && (
              <Button
                onClick={testApiConnection}
                variant="outline"
                className="flex items-center space-x-2"
              >
                <Cloud className="h-4 w-4" />
                <span>Test API</span>
              </Button>
            )}
          </div>
        </div>

        {/* Settings */}
        <div className="flex items-center space-x-4 mt-4">
          <div className="flex items-center space-x-2">
            <Settings className="h-4 w-4 text-gray-400" />
            <label className="text-sm text-gray-600">Auto capture interval:</label>
            <select
              value={autoCaptureInterval}
              onChange={(e) => setAutoCaptureInterval(Number(e.target.value))}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isAutoCapture}
            >
              <option value={1}>1 minute</option>
              <option value={2}>2 minutes</option>
              <option value={5}>5 minutes</option>
              <option value={10}>10 minutes</option>
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
            </select>
          </div>
          {isAutoCapture && (
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              Auto capture active
            </Badge>
          )}
          {isElectron && (
            <Badge variant="outline" className="bg-blue-50 text-blue-800">
              Native Electron
            </Badge>
          )}
          {captureStatus.lastCaptureUtc && (
            <Badge variant="outline" className="bg-gray-100 text-gray-800">
              Last: {new Date(captureStatus.lastCaptureUtc).toLocaleTimeString()}
            </Badge>
          )}
          {captureStatus.lastUploadUtc && (
            <Badge variant="outline" className="bg-purple-100 text-purple-800">
              Uploaded: {new Date(captureStatus.lastUploadUtc).toLocaleTimeString()}
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {screenshots.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Camera className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Screenshots Yet</h3>
              <p className="text-gray-600 mb-4">
                Start capturing screenshots manually or enable auto capture
              </p>
              <Button onClick={captureScreenshot} className="flex items-center space-x-2">
                <Camera className="h-4 w-4" />
                <span>Take First Screenshot</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {screenshots.map((screenshot) => (
                <Card key={screenshot.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium text-gray-700">
                        {screenshot.filename}
                      </CardTitle>
                      <div className="flex items-center space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedScreenshot(screenshot)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => downloadScreenshot(screenshot)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteScreenshot(screenshot.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">
                      {formatDate(screenshot.timestamp)}
                    </p>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="aspect-video bg-gray-100 rounded-md overflow-hidden">
                      <img
                        src={screenshot.filePath.startsWith('data:') ? screenshot.filePath : `file://${screenshot.filePath}`}
                        alt="Screenshot"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback for Electron files that can't be displayed directly
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = `
                              <div class="flex items-center justify-center h-full text-gray-500">
                                <div class="text-center">
                                  <Camera class="h-8 w-8 mx-auto mb-2" />
                                  <p class="text-sm">Screenshot file</p>
                                  <p class="text-xs">${screenshot.filename}</p>
                                </div>
                              </div>
                            `;
                          }
                        }}
                      />
                    </div>
                    {screenshot.uploaded && (
                      <div className="mt-2 flex items-center justify-center">
                        <Badge variant="outline" className="bg-green-50 text-green-800">
                          <Upload className="h-3 w-3 mr-1" />
                          Uploaded
                        </Badge>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Screenshot Preview Modal */}
      {selectedScreenshot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl max-h-full overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                {selectedScreenshot.filename}
              </h3>
              <div className="flex items-center space-x-2">
                <Button
                  onClick={() => downloadScreenshot(selectedScreenshot)}
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button
                  onClick={() => setSelectedScreenshot(null)}
                  variant="ghost"
                  size="sm"
                >
                  Close
                </Button>
              </div>
            </div>
            <div className="p-4">
              <img
                src={`file://${selectedScreenshot.filePath}`}
                alt="Screenshot preview"
                className="max-w-full max-h-96 object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Screenshot;
