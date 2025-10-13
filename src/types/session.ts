export interface BreakSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration?: number; // in milliseconds
  type: 'break' | 'lunch';
}

export interface WorkSession {
  id: string;
  employeeId: string;
  checkInTime: Date;
  checkOutTime?: Date;
  breaks: BreakSession[];
  lunches: BreakSession[];
  totalWorkingTime: number; // in milliseconds
  totalBreakTime: number; // in milliseconds
  totalLunchTime: number; // in milliseconds
  isActive: boolean;
}

export interface DailyTimeLog {
  date: string; // YYYY-MM-DD format
  sessions: WorkSession[];
  totalWorkingHours: number;
  totalBreakHours: number;
  totalLunchHours: number;
  status: 'incomplete' | 'complete' | 'overtime';
}

export interface SessionEvent {
  type: 'checkin' | 'checkout' | 'break_start' | 'break_end' | 'lunch_start' | 'lunch_end';
  timestamp: Date;
  sessionId: string;
  employeeId: string;
  data?: any;
}
