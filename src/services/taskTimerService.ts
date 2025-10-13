import { Task, TaskTimer, TaskHistory, TaskAction } from '@/types/task';

export class TaskTimerService {
  private static instance: TaskTimerService;
  private activeTimers: Map<string, TaskTimer> = new Map();
  private taskHistory: TaskHistory[] = [];
  private currentActiveTaskId: string | null = null;

  private constructor() {
    this.loadFromStorage();
    this.validateAndFixData();
  }

  public static getInstance(): TaskTimerService {
    if (!TaskTimerService.instance) {
      TaskTimerService.instance = new TaskTimerService();
    }
    return TaskTimerService.instance;
  }

  // Start timer for a task
  public startTimer(taskId: string, userId: string, userName: string): boolean {
    // Stop any currently active timer
    if (this.currentActiveTaskId && this.currentActiveTaskId !== taskId) {
      this.stopTimer(this.currentActiveTaskId, userId, userName);
    }

    // Check if task already has an active timer
    if (this.activeTimers.has(taskId)) {
      const existingTimer = this.activeTimers.get(taskId)!;
      if (existingTimer.isActive) {
        console.warn(`Timer for task ${taskId} is already running`);
        return false;
      }
    }

    const now = new Date();
    
    // Preserve existing duration if resuming a paused timer
    let existingDuration = 0;
    if (this.activeTimers.has(taskId)) {
      const existingTimer = this.activeTimers.get(taskId)!;
      existingDuration = existingTimer.duration || 0;
    }

    const timer: TaskTimer = {
      taskId,
      startTime: now,
      duration: existingDuration, // Preserve existing duration
      isActive: true
    };

    this.activeTimers.set(taskId, timer);
    this.currentActiveTaskId = taskId;

    // Add to history
    const actionText = existingDuration > 0 ? 'Timer resumed' : 'Timer started';
    this.addToHistory(taskId, 'timer-started', actionText, userId, userName);

    this.saveToStorage();
    return true;
  }

  // Stop timer for a task
  public stopTimer(taskId: string, userId: string, userName: string): boolean {
    const timer = this.activeTimers.get(taskId);
    if (!timer || !timer.isActive) {
      console.warn(`No active timer found for task ${taskId}`);
      return false;
    }

    const now = new Date();
    timer.endTime = now;
    
    // Accumulate the current session duration with existing duration
    const currentSessionDuration = now.getTime() - timer.startTime.getTime();
    timer.duration = (timer.duration || 0) + currentSessionDuration;
    timer.isActive = false;

    if (this.currentActiveTaskId === taskId) {
      this.currentActiveTaskId = null;
    }

    // Add to history
    this.addToHistory(taskId, 'timer-stopped', `Timer paused after ${this.formatDuration(currentSessionDuration)} (Total: ${this.formatDuration(timer.duration)})`, userId, userName);

    this.saveToStorage();
    return true;
  }

  // Get current elapsed time for a task
  public getElapsedTime(taskId: string): number {
    const timer = this.activeTimers.get(taskId);
    if (!timer || !timer.isActive) {
      return 0;
    }

    try {
      const now = new Date();
      const startTime = timer.startTime instanceof Date ? timer.startTime : new Date(timer.startTime);
      const currentSessionDuration = now.getTime() - startTime.getTime();
      const accumulatedDuration = timer.duration || 0;
      return accumulatedDuration + currentSessionDuration;
    } catch (error) {
      console.error('Error calculating elapsed time for task:', taskId, error);
      return 0;
    }
  }

  // Get total time spent on a task
  public getTotalTimeSpent(taskId: string): number {
    const timer = this.activeTimers.get(taskId);
    if (!timer) {
      return 0;
    }

    try {
      if (timer.isActive) {
        const currentElapsed = this.getElapsedTime(taskId);
        return (timer.duration || 0) + currentElapsed;
      }

      return timer.duration || 0;
    } catch (error) {
      console.error('Error calculating total time spent for task:', taskId, error);
      return 0;
    }
  }

  // Check if a task has an active timer
  public isTimerActive(taskId: string): boolean {
    const timer = this.activeTimers.get(taskId);
    return timer ? timer.isActive : false;
  }

  // Get the currently active task ID
  public getCurrentActiveTaskId(): string | null {
    return this.currentActiveTaskId;
  }

  // Format duration in milliseconds to readable format
  public formatDuration(milliseconds: number): string {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }

  // Format duration for live display (hh:mm:ss)
  public formatLiveDuration(milliseconds: number): string {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  // Get task history
  public getTaskHistory(taskId: string): TaskHistory[] {
    return this.taskHistory.filter(history => history.taskId === taskId);
  }

  // Add entry to task history
  private addToHistory(taskId: string, action: TaskAction, description: string, userId: string, userName: string): void {
    const history: TaskHistory = {
      id: `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      taskId,
      action,
      description,
      timestamp: new Date(),
      user: {
        id: userId,
        name: userName
      }
    };

    this.taskHistory.push(history);
  }

  // Save to localStorage
  private saveToStorage(): void {
    try {
      const data = {
        activeTimers: Array.from(this.activeTimers.entries()),
        taskHistory: this.taskHistory,
        currentActiveTaskId: this.currentActiveTaskId
      };
      localStorage.setItem('taskTimerData', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save task timer data:', error);
    }
  }

  // Load from localStorage
  private loadFromStorage(): void {
    try {
      const data = localStorage.getItem('taskTimerData');
      if (data) {
        const parsed = JSON.parse(data);
        
        // Restore active timers with proper Date objects
        this.activeTimers = new Map();
        if (parsed.activeTimers) {
          parsed.activeTimers.forEach(([taskId, timerData]: [string, any]) => {
            const timer: TaskTimer = {
              taskId,
              startTime: new Date(timerData.startTime),
              duration: timerData.duration || 0,
              isActive: timerData.isActive || false,
              endTime: timerData.endTime ? new Date(timerData.endTime) : undefined
            };
            this.activeTimers.set(taskId, timer);
          });
        }
        
        // Restore task history
        this.taskHistory = (parsed.taskHistory || []).map((h: any) => ({
          ...h,
          timestamp: new Date(h.timestamp)
        }));
        
        // Restore current active task ID
        this.currentActiveTaskId = parsed.currentActiveTaskId || null;
      }
    } catch (error) {
      console.error('Failed to load task timer data:', error);
    }
  }

  // Clear all data (for testing)
  public clearAllData(): void {
    this.activeTimers.clear();
    this.taskHistory = [];
    this.currentActiveTaskId = null;
    localStorage.removeItem('taskTimerData');
  }

  // Clear corrupted timer data and start fresh
  public clearCorruptedData(): void {
    console.log('Clearing corrupted timer data...');
    this.clearAllData();
  }

  // Reset timer for a specific task (start fresh)
  public resetTimer(taskId: string, userId: string, userName: string): void {
    console.log('Resetting timer for task:', taskId);
    this.activeTimers.delete(taskId);
    this.addToHistory(taskId, 'timer-reset', 'Timer reset to start fresh', userId, userName);
    this.saveToStorage();
  }

  // Validate and fix corrupted timer data
  private validateAndFixData(): void {
    let hasCorruptedData = false;
    
    // Check for corrupted timers
    for (const [taskId, timer] of this.activeTimers.entries()) {
      if (!(timer.startTime instanceof Date) || isNaN(timer.startTime.getTime())) {
        console.warn('Found corrupted timer data for task:', taskId, 'startTime:', timer.startTime);
        hasCorruptedData = true;
        break;
      }
      if (timer.endTime && (!(timer.endTime instanceof Date) || isNaN(timer.endTime.getTime()))) {
        console.warn('Found corrupted timer data for task:', taskId, 'endTime:', timer.endTime);
        hasCorruptedData = true;
        break;
      }
    }
    
    if (hasCorruptedData) {
      console.log('Corrupted timer data detected, clearing all data...');
      this.clearAllData();
    }
  }
}
