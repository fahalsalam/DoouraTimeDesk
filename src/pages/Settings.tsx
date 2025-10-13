import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { motion } from 'framer-motion';
import { 
  Save, 
  TestTube, 
  Camera, 
  Upload as UploadIcon,
  Shield,
  Clock,
  Database
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { AppSettings, ScreenshotConfig } from '@/types';

export default function Settings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [settings, setSettings] = useState<Partial<AppSettings>>({});
  const [screenshotConfig, setScreenshotConfig] = useState<Partial<ScreenshotConfig>>({});

  // Queries
  const { data: currentSettings, isLoading: settingsLoading } = useQuery<AppSettings>(
    'app-settings',
    () => window.app.getSettings()
  );

  const { data: currentScreenshotConfig, isLoading: screenshotLoading } = useQuery<ScreenshotConfig>(
    'screenshot-config',
    () => window.app.getScreenshotConfig()
  );

  // Mutations
  const saveSettingsMutation = useMutation(
    (newSettings: Partial<AppSettings>) => window.app.saveSettings(newSettings),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('app-settings');
        toast({
          title: 'Settings saved',
          description: 'Your settings have been updated successfully',
        });
      },
      onError: () => {
        toast({
          title: 'Error',
          description: 'Failed to save settings',
          variant: 'destructive',
        });
      },
    }
  );

  const saveScreenshotConfigMutation = useMutation(
    (config: Partial<ScreenshotConfig>) => window.app.saveScreenshotConfig(config),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('screenshot-config');
        toast({
          title: 'Screenshot settings saved',
          description: 'Screenshot configuration updated',
        });
      },
      onError: () => {
        toast({
          title: 'Error',
          description: 'Failed to save screenshot settings',
          variant: 'destructive',
        });
      },
    }
  );

  const captureNowMutation = useMutation(
    () => window.app.capture.snapshotNow(),
    {
      onSuccess: (result) => {
        if (result.ok) {
          toast({
            title: 'Screenshot captured',
            description: `Saved to ${result.path}`,
          });
        } else {
          toast({
            title: 'Capture failed',
            description: result.error || 'Unknown error',
            variant: 'destructive',
          });
        }
      },
    }
  );

  const handleSettingsChange = (key: keyof AppSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleScreenshotConfigChange = (key: keyof ScreenshotConfig, value: any) => {
    setScreenshotConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = () => {
    saveSettingsMutation.mutate(settings);
  };

  const handleSaveScreenshotConfig = () => {
    saveScreenshotConfigMutation.mutate(screenshotConfig);
  };

  const handleCaptureTest = () => {
    captureNowMutation.mutate();
  };

  if (settingsLoading || screenshotLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your time tracking and monitoring preferences
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>General Settings</span>
            </CardTitle>
            <CardDescription>
              Basic application configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Employee ID</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentSettings?.employeeId}
                onChange={(e) => handleSettingsChange('employeeId', e.target.value)}
                placeholder="Enter your employee ID"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Device ID</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                value={currentSettings?.deviceId || ''}
                readOnly
                disabled
              />
              <p className="text-xs text-muted-foreground mt-1">
                This is automatically generated and cannot be changed
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Service Name</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentSettings?.serviceName}
                onChange={(e) => handleSettingsChange('serviceName', e.target.value)}
                placeholder="Windows Service name"
              />
            </div>

            <Button 
              onClick={handleSaveSettings}
              disabled={saveSettingsMutation.isLoading}
              className="w-full"
            >
              <Save className="mr-2 h-4 w-4" />
              Save Settings
            </Button>
          </CardContent>
        </Card>

        {/* Screenshot Monitoring */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Camera className="h-5 w-5" />
              <span>Screenshot Monitoring</span>
            </CardTitle>
            <CardDescription>
              Configure screen capture settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Enable Screenshots</label>
              <input
                type="checkbox"
                defaultChecked={currentScreenshotConfig?.enabled}
                onChange={(e) => handleScreenshotConfigChange('enabled', e.target.checked)}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Capture Interval (minutes)</label>
              <select
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentScreenshotConfig?.intervalMinutes}
                onChange={(e) => handleScreenshotConfigChange('intervalMinutes', Number(e.target.value))}
              >
                <option value={0.5}>30 seconds</option>
                <option value={1}>1 minute</option>
                <option value={2}>2 minutes</option>
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Upload URL</label>
              <input
                type="url"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentScreenshotConfig?.uploadUrl}
                onChange={(e) => handleScreenshotConfigChange('uploadUrl', e.target.value)}
                placeholder="https://api.example.com/upload"
              />
            </div>

            <div className="flex space-x-2">
              <Button 
                onClick={handleSaveScreenshotConfig}
                disabled={saveScreenshotConfigMutation.isLoading}
                className="flex-1"
              >
                <Save className="mr-2 h-4 w-4" />
                Save Config
              </Button>
              
              <Button 
                onClick={handleCaptureTest}
                disabled={captureNowMutation.isLoading}
                variant="outline"
              >
                <TestTube className="mr-2 h-4 w-4" />
                Test
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Service Control Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Service Control</span>
            </CardTitle>
            <CardDescription>
              Windows Service task configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Start Task</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentSettings?.serviceStartTask}
                onChange={(e) => handleSettingsChange('serviceStartTask', e.target.value)}
                placeholder="Task name for starting service"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Stop Task</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentSettings?.serviceStopTask}
                onChange={(e) => handleSettingsChange('serviceStopTask', e.target.value)}
                placeholder="Task name for stopping service"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Pause Task</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentSettings?.servicePauseTask}
                onChange={(e) => handleSettingsChange('servicePauseTask', e.target.value)}
                placeholder="Task name for pausing service"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Resume Task</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentSettings?.serviceResumeTask}
                onChange={(e) => handleSettingsChange('serviceResumeTask', e.target.value)}
                placeholder="Task name for resuming service"
              />
            </div>
          </CardContent>
        </Card>

        {/* Upload Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <UploadIcon className="h-5 w-5" />
              <span>Upload Settings</span>
            </CardTitle>
            <CardDescription>
              Configure screenshot upload parameters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Enable Upload</label>
              <input
                type="checkbox"
                defaultChecked={currentSettings?.upload?.enabled}
                onChange={(e) => handleSettingsChange('upload', { 
                  ...currentSettings?.upload, 
                  enabled: e.target.checked 
                })}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">HTTP Method</label>
              <select
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentSettings?.upload?.method}
                onChange={(e) => handleSettingsChange('upload', { 
                  ...currentSettings?.upload, 
                  method: e.target.value as 'POST' | 'PUT'
                })}
              >
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Field Name</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentSettings?.upload?.fieldName}
                onChange={(e) => handleSettingsChange('upload', { 
                  ...currentSettings?.upload, 
                  fieldName: e.target.value 
                })}
                placeholder="file"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Authentication Type</label>
              <select
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                defaultValue={currentSettings?.upload?.authType}
                onChange={(e) => handleSettingsChange('upload', { 
                  ...currentSettings?.upload, 
                  authType: e.target.value as 'none' | 'bearer' | 'apiKey'
                })}
              >
                <option value="none">None</option>
                <option value="bearer">Bearer Token</option>
                <option value="apiKey">API Key</option>
              </select>
            </div>

            {currentSettings?.upload?.authType === 'bearer' && (
              <div>
                <label className="block text-sm font-medium mb-2">Bearer Token</label>
                <input
                  type="password"
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  defaultValue={currentSettings?.upload?.bearerToken}
                  onChange={(e) => handleSettingsChange('upload', { 
                    ...currentSettings?.upload, 
                    bearerToken: e.target.value 
                  })}
                  placeholder="Enter bearer token"
                />
              </div>
            )}

            {currentSettings?.upload?.authType === 'apiKey' && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Header Name</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    defaultValue={currentSettings?.upload?.apiKeyHeader}
                    onChange={(e) => handleSettingsChange('upload', { 
                      ...currentSettings?.upload, 
                      apiKeyHeader: e.target.value 
                    })}
                    placeholder="X-API-Key"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">API Key Value</label>
                  <input
                    type="password"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    defaultValue={currentSettings?.upload?.apiKeyValue}
                    onChange={(e) => handleSettingsChange('upload', { 
                      ...currentSettings?.upload, 
                      apiKeyValue: e.target.value 
                    })}
                    placeholder="Enter API key"
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* System Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>System Information</span>
          </CardTitle>
          <CardDescription>
            Application and system details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-medium mb-2">Application</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div>Version: 1.0.0</div>
                <div>Platform: Windows</div>
                <div>Architecture: x64</div>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Storage</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div>Database: SQLite</div>
                <div>Screenshots: Local cache</div>
                <div>Logs: Application data</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
