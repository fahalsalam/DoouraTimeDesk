import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useConfig, useFeatureFlags } from '../hooks/useConfig';
import { Settings, Save, RotateCcw, AlertTriangle, CheckCircle } from 'lucide-react';

export function ConfigSettings() {
  const { 
    config, 
    isLoading, 
    error, 
    updateNestedConfig, 
    resetConfig, 
    validateConfig 
  } = useConfig();
  
  const { 
    flags, 
    isFeatureEnabled, 
    updateFlags 
  } = useFeatureFlags();

  const [validationResult, setValidationResult] = useState<any>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const handleConfigChange = (section: string, key: string, value: any) => {
    updateNestedConfig(section as any, key as any, value);
    setHasChanges(true);
  };

  const handleFeatureFlagChange = (path: string, value: boolean) => {
    const keys = path.split('.');
    const newFlags = { ...flags };
    let current: any = newFlags;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) current[keys[i]] = {};
      current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
    updateFlags(newFlags);
    setHasChanges(true);
  };

  const handleSave = () => {
    const result = validateConfig();
    setValidationResult(result);
    setHasChanges(false);
  };

  const handleReset = () => {
    resetConfig();
    setHasChanges(false);
    setValidationResult(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Configuration Settings</h1>
          <p className="text-gray-600">Manage application settings and feature flags</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={!hasChanges}>
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
          <Button onClick={handleReset} variant="outline">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>
      </div>

      {/* Validation Results */}
      {validationResult && (
        <Alert className={validationResult.isValid ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          {validationResult.isValid ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription>
            {validationResult.isValid ? (
              <div>
                <p className="font-medium text-green-800">Configuration is valid</p>
                {validationResult.warnings.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-yellow-800">Warnings:</p>
                    <ul className="list-disc list-inside text-sm text-yellow-700">
                      {validationResult.warnings.map((warning: string, index: number) => (
                        <li key={index}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <p className="font-medium text-red-800">Configuration has errors</p>
                <ul className="list-disc list-inside text-sm text-red-700 mt-2">
                  {validationResult.errors.map((error: string, index: number) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Error Display */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      )}

      {/* Configuration Tabs */}
      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
          <TabsTrigger value="screenshot">Screenshot</TabsTrigger>
          <TabsTrigger value="upload">Upload</TabsTrigger>
          <TabsTrigger value="windows">Windows</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Basic application configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="app-name">Application Name</Label>
                  <Input
                    id="app-name"
                    value={config.app.name}
                    onChange={(e) => handleConfigChange('app', 'name', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="app-version">Version</Label>
                  <Input
                    id="app-version"
                    value={config.app.version}
                    disabled
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="app-environment">Environment</Label>
                  <Select
                    value={config.app.environment}
                    onValueChange={(value) => handleConfigChange('app', 'environment', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="development">Development</SelectItem>
                      <SelectItem value="staging">Staging</SelectItem>
                      <SelectItem value="production">Production</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="app-debug"
                    checked={config.app.debug}
                    onCheckedChange={(checked) => handleConfigChange('app', 'debug', checked)}
                  />
                  <Label htmlFor="app-debug">Debug Mode</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Settings */}
        <TabsContent value="api" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>API Configuration</CardTitle>
              <CardDescription>Configure API endpoints and settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="api-base-url">Base URL</Label>
                <Input
                  id="api-base-url"
                  value={config.api.baseUrl}
                  onChange={(e) => handleConfigChange('api', 'baseUrl', e.target.value)}
                  placeholder="https://api.example.com"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="api-timeout">Timeout (ms)</Label>
                  <Input
                    id="api-timeout"
                    type="number"
                    value={config.api.timeout}
                    onChange={(e) => handleConfigChange('api', 'timeout', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="api-retry-attempts">Retry Attempts</Label>
                  <Input
                    id="api-retry-attempts"
                    type="number"
                    value={config.api.retryAttempts}
                    onChange={(e) => handleConfigChange('api', 'retryAttempts', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Screenshot Settings */}
        <TabsContent value="screenshot" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Screenshot Configuration</CardTitle>
              <CardDescription>Configure screenshot capture settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="screenshot-enabled"
                  checked={config.screenshot.enabled}
                  onCheckedChange={(checked) => handleConfigChange('screenshot', 'enabled', checked)}
                />
                <Label htmlFor="screenshot-enabled">Enable Screenshot Capture</Label>
              </div>
              
              {config.screenshot.enabled && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="screenshot-interval">Interval (ms)</Label>
                      <Input
                        id="screenshot-interval"
                        type="number"
                        value={config.screenshot.interval}
                        onChange={(e) => handleConfigChange('screenshot', 'interval', parseInt(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="screenshot-quality">Quality (1-100)</Label>
                      <Input
                        id="screenshot-quality"
                        type="number"
                        min="1"
                        max="100"
                        value={config.screenshot.quality}
                        onChange={(e) => handleConfigChange('screenshot', 'quality', parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="screenshot-format">Format</Label>
                      <Select
                        value={config.screenshot.format}
                        onValueChange={(value) => handleConfigChange('screenshot', 'format', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="jpg">JPEG</SelectItem>
                          <SelectItem value="png">PNG</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="screenshot-retention">Max Retention (days)</Label>
                      <Input
                        id="screenshot-retention"
                        type="number"
                        value={config.screenshot.maxRetentionDays}
                        onChange={(e) => handleConfigChange('screenshot', 'maxRetentionDays', parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Upload Settings */}
        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upload Configuration</CardTitle>
              <CardDescription>Configure screenshot upload settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="upload-enabled"
                  checked={config.upload.enabled}
                  onCheckedChange={(checked) => handleConfigChange('upload', 'enabled', checked)}
                />
                <Label htmlFor="upload-enabled">Enable Upload</Label>
              </div>
              
              {config.upload.enabled && (
                <>
                  <div>
                    <Label htmlFor="upload-url">Upload URL</Label>
                    <Input
                      id="upload-url"
                      value={config.upload.url}
                      onChange={(e) => handleConfigChange('upload', 'url', e.target.value)}
                      placeholder="https://api.example.com/upload"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="upload-method">Method</Label>
                      <Select
                        value={config.upload.method}
                        onValueChange={(value) => handleConfigChange('upload', 'method', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="POST">POST</SelectItem>
                          <SelectItem value="PUT">PUT</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="upload-field-name">Field Name</Label>
                      <Input
                        id="upload-field-name"
                        value={config.upload.fieldName}
                        onChange={(e) => handleConfigChange('upload', 'fieldName', e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="upload-auth-type">Authentication Type</Label>
                    <Select
                      value={config.upload.authType}
                      onValueChange={(value) => handleConfigChange('upload', 'authType', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="bearer">Bearer Token</SelectItem>
                        <SelectItem value="apiKey">API Key</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Windows Settings */}
        <TabsContent value="windows" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Windows Service Configuration</CardTitle>
              <CardDescription>Configure Windows service settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="windows-service-name">Service Name</Label>
                <Input
                  id="windows-service-name"
                  value={config.windows.serviceName}
                  onChange={(e) => handleConfigChange('windows', 'serviceName', e.target.value)}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="windows-start-task">Start Task</Label>
                  <Input
                    id="windows-start-task"
                    value={config.windows.startTask}
                    onChange={(e) => handleConfigChange('windows', 'startTask', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="windows-stop-task">Stop Task</Label>
                  <Input
                    id="windows-stop-task"
                    value={config.windows.stopTask}
                    onChange={(e) => handleConfigChange('windows', 'stopTask', e.target.value)}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="windows-pause-task">Pause Task</Label>
                  <Input
                    id="windows-pause-task"
                    value={config.windows.pauseTask}
                    onChange={(e) => handleConfigChange('windows', 'pauseTask', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="windows-resume-task">Resume Task</Label>
                  <Input
                    id="windows-resume-task"
                    value={config.windows.resumeTask}
                    onChange={(e) => handleConfigChange('windows', 'resumeTask', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Feature Flags */}
        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Feature Flags</CardTitle>
              <CardDescription>Enable or disable application features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Time Tracking Features */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Time Tracking</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Break Tracking</Label>
                      <p className="text-sm text-gray-600">Track break periods</p>
                    </div>
                    <Switch
                      checked={isFeatureEnabled('timeTracking.breakTracking')}
                      onCheckedChange={(checked) => handleFeatureFlagChange('timeTracking.breakTracking', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Lunch Tracking</Label>
                      <p className="text-sm text-gray-600">Track lunch periods</p>
                    </div>
                    <Switch
                      checked={isFeatureEnabled('timeTracking.lunchTracking')}
                      onCheckedChange={(checked) => handleFeatureFlagChange('timeTracking.lunchTracking', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Overtime Tracking</Label>
                      <p className="text-sm text-gray-600">Track overtime hours</p>
                    </div>
                    <Switch
                      checked={isFeatureEnabled('timeTracking.overtimeTracking')}
                      onCheckedChange={(checked) => handleFeatureFlagChange('timeTracking.overtimeTracking', checked)}
                    />
                  </div>
                </div>
              </div>

              {/* Screenshot Features */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Screenshot</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto Capture</Label>
                      <p className="text-sm text-gray-600">Automatically capture screenshots</p>
                    </div>
                    <Switch
                      checked={isFeatureEnabled('screenshot.autoCapture')}
                      onCheckedChange={(checked) => handleFeatureFlagChange('screenshot.autoCapture', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Manual Capture</Label>
                      <p className="text-sm text-gray-600">Allow manual screenshot capture</p>
                    </div>
                    <Switch
                      checked={isFeatureEnabled('screenshot.manualCapture')}
                      onCheckedChange={(checked) => handleFeatureFlagChange('screenshot.manualCapture', checked)}
                    />
                  </div>
                </div>
              </div>

              {/* UI Features */}
              <div>
                <h3 className="text-lg font-semibold mb-4">User Interface</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Dark Mode</Label>
                      <p className="text-sm text-gray-600">Enable dark theme</p>
                    </div>
                    <Switch
                      checked={isFeatureEnabled('ui.darkMode')}
                      onCheckedChange={(checked) => handleFeatureFlagChange('ui.darkMode', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Notifications</Label>
                      <p className="text-sm text-gray-600">Show system notifications</p>
                    </div>
                    <Switch
                      checked={isFeatureEnabled('ui.notifications')}
                      onCheckedChange={(checked) => handleFeatureFlagChange('ui.notifications', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Animations</Label>
                      <p className="text-sm text-gray-600">Enable UI animations</p>
                    </div>
                    <Switch
                      checked={isFeatureEnabled('ui.animations')}
                      onCheckedChange={(checked) => handleFeatureFlagChange('ui.animations', checked)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

