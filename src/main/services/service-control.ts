import { exec } from 'child_process';
import { promisify } from 'util';
import type { ServiceStatus } from '../../types';

const execAsync = promisify(exec);

export class ServiceControlService {
  private settings: any = null;

  async initialize() {
    // Initialize service control settings
  }

  async getServiceStatus(): Promise<ServiceStatus> {
    try {
      // Check if the service is running using Windows Service Control Manager
      const { stdout } = await execAsync(`sc query "${this.settings?.serviceName || 'DoouraTimeService'}"`);
      
      const isRunning = stdout.includes('RUNNING');
      const isPaused = stdout.includes('PAUSED');
      
      let state: ServiceStatus['state'] = 'unknown';
      if (isRunning && !isPaused) state = 'running';
      else if (isPaused) state = 'paused';
      else state = 'stopped';
      
      return {
        name: this.settings?.serviceName || 'DoouraTimeService',
        running: isRunning,
        state,
      };
    } catch (error) {
      console.error('Failed to get service status:', error);
      return {
        name: this.settings?.serviceName || 'DoouraTimeService',
        running: false,
        state: 'unknown',
      };
    }
  }

  async startService(): Promise<boolean> {
    try {
      // Use Windows Scheduled Task to start the service
      const taskName = this.settings?.serviceStartTask || 'DoouraTimeStart';
      await execAsync(`schtasks /run /tn "${taskName}"`);
      return true;
    } catch (error) {
      console.error('Failed to start service:', error);
      return false;
    }
  }

  async stopService(): Promise<boolean> {
    try {
      // Use Windows Scheduled Task to stop the service
      const taskName = this.settings?.serviceStopTask || 'DoouraTimeStop';
      await execAsync(`schtasks /run /tn "${taskName}"`);
      return true;
    } catch (error) {
      console.error('Failed to stop service:', error);
      return false;
    }
  }

  async pauseService(): Promise<boolean> {
    try {
      // Use Windows Scheduled Task to pause the service
      const taskName = this.settings?.servicePauseTask || 'DoouraTimePause';
      await execAsync(`schtasks /run /tn "${taskName}"`);
      return true;
    } catch (error) {
      console.error('Failed to pause service:', error);
      return false;
    }
  }

  async resumeService(): Promise<boolean> {
    try {
      // Use Windows Scheduled Task to resume the service
      const taskName = this.settings?.serviceResumeTask || 'DoouraTimeResume';
      await execAsync(`schtasks /run /tn "${taskName}"`);
      return true;
    } catch (error) {
      console.error('Failed to resume service:', error);
      return false;
    }
  }

  updateSettings(settings: any) {
    this.settings = settings;
  }
}
