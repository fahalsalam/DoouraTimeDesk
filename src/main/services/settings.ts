import { app } from 'electron';
import { join } from 'path';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import type { AppSettings, ScreenshotConfig } from '../../types';

export class SettingsService {
  private settings: AppSettings | null = null;
  private settingsPath: string;

  constructor() {
    const userDataPath = app.getPath('userData');
    this.settingsPath = join(userDataPath, 'settings.json');
  }

  async initialize() {
    await this.loadSettings();
  }

  private async loadSettings(): Promise<void> {
    try {
      const storedSettings = await this.getStoredSettings();
      this.settings = this.getDefaultSettings();
      
      // Merge with stored settings
      if (storedSettings) {
        this.settings = { ...this.settings, ...storedSettings };
      }
      
      // Save default settings if none exist
      await this.saveStoredSettings(this.settings);
    } catch (error) {
      console.error('Failed to load settings:', error);
      this.settings = this.getDefaultSettings();
    }
  }

  private getDefaultSettings(): AppSettings {
    return {
      employeeId: '',
      deviceId: crypto.randomUUID(),
      serviceName: 'DoouraTimeService',
      serviceStartTask: 'DoouraTimeStart',
      serviceStopTask: 'DoouraTimeStop',
      servicePauseTask: 'DoouraTimePause',
      serviceResumeTask: 'DoouraTimeResume',
      
      captureEnabled: false,
      captureIntervalMs: 120000, // 2 minutes
      captureMaxRetentionDays: 7,
      
      upload: {
        enabled: false,
        url: '',
        method: 'POST',
        fieldName: 'file',
        authType: 'none',
        extraFields: {},
      },
    };
  }

  private async getStoredSettings(): Promise<Partial<AppSettings> | null> {
    try {
      if (!existsSync(this.settingsPath)) {
        return null;
      }
      
      const data = readFileSync(this.settingsPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Failed to get stored settings:', error);
      return null;
    }
  }

  private async saveStoredSettings(settings: AppSettings): Promise<void> {
    try {
      const userDataPath = app.getPath('userData');
      if (!existsSync(userDataPath)) {
        mkdirSync(userDataPath, { recursive: true });
      }
      
      writeFileSync(this.settingsPath, JSON.stringify(settings, null, 2));
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw error;
    }
  }

  async getSettings(): Promise<AppSettings> {
    if (!this.settings) {
      await this.loadSettings();
    }
    return this.settings!;
  }

  async saveSettings(newSettings: Partial<AppSettings>): Promise<AppSettings> {
    if (!this.settings) {
      await this.loadSettings();
    }
    
    this.settings = { ...this.settings!, ...newSettings };
    await this.saveStoredSettings(this.settings);
    
    return this.settings;
  }

  async getScreenshotConfig(): Promise<ScreenshotConfig> {
    const settings = await this.getSettings();
    return {
      intervalMinutes: settings.captureIntervalMs / 60000,
      uploadUrl: settings.upload.url,
      enabled: settings.captureEnabled,
    };
  }

  async saveScreenshotConfig(config: Partial<ScreenshotConfig>): Promise<ScreenshotConfig> {
    const currentSettings = await this.getSettings();
    
    const updates: Partial<AppSettings> = {};
    
    if (config.intervalMinutes !== undefined) {
      updates.captureIntervalMs = config.intervalMinutes * 60000;
    }
    
    if (config.uploadUrl !== undefined) {
      updates.upload = { ...currentSettings.upload, url: config.uploadUrl };
    }
    
    if (config.enabled !== undefined) {
      updates.captureEnabled = config.enabled;
    }
    
    const newSettings = await this.saveSettings(updates);
    
    return {
      intervalMinutes: newSettings.captureIntervalMs / 60000,
      uploadUrl: newSettings.upload.url,
      enabled: newSettings.captureEnabled,
    };
  }
}
