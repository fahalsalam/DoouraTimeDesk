// Core TimeSession entity
export interface TimeSession {
  id: number;
  userId: number;
  startTime: string;
  endTime?: string;
  status: 'active' | 'completed' | 'paused';
  totalWorkingTime?: number;
  totalBreakTime?: number;
  totalLunchTime?: number;
  currentActivity?: string;
  currentActivityStartTime?: string;
  notes?: string;
}

export class TimeSessionEntity {
  constructor(private session: TimeSession) {}

  isActive(): boolean {
    return this.session.status === 'active' && !this.session.endTime;
  }

  isPaused(): boolean {
    return this.session.status === 'paused';
  }

  isCompleted(): boolean {
    return this.session.status === 'completed' && !!this.session.endTime;
  }

  getDuration(): number {
    if (!this.session.endTime) return 0;
    return new Date(this.session.endTime).getTime() - new Date(this.session.startTime).getTime();
  }

  getWorkingTime(): number {
    return this.session.totalWorkingTime || 0;
  }

  getBreakTime(): number {
    return this.session.totalBreakTime || 0;
  }

  getLunchTime(): number {
    return this.session.totalLunchTime || 0;
  }

  getCurrentActivity(): string {
    return this.session.currentActivity || 'working';
  }
}
