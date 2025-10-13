export type AdminTaskStatus = 'pending' | 'in-progress' | 'completed' | 'cancelled' | 'on-hold';
export type AdminTaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface TimeEntry {
  id: string;
  taskId: string;
  userId: number;
  startTime: Date;
  endTime: Date | null; // null if currently running
  duration: number; // in minutes
  description: string;
  createdAt: Date;
}

export interface TaskTimeAnalytics {
  taskId: string;
  totalTimeSpent: number; // in minutes
  estimatedTime: number | null; // in minutes
  timeEfficiency: number | null; // percentage (actual vs estimated)
  averageSessionDuration: number; // in minutes
  totalSessions: number;
  timeThisWeek: number; // in minutes
  timeToday: number; // in minutes
  lastActivity: Date | null;
  isActive: boolean; // currently being tracked
}

export interface AdminTask {
  id: string;
  title: string;
  description: string;
  status: AdminTaskStatus;
  priority: AdminTaskPriority;
  assigneeId: number | null; // User ID from the system
  assigneeName: string | null; // User display name
  assigneeEmail: string | null; // User email
  createdBy: number; // Admin user ID who created the task
  createdByName: string; // Admin user name
  createdAt: Date;
  updatedAt: Date;
  dueDate: Date | null;
  estimatedHours: number | null;
  actualHours: number | null;
  tags: string[]; // Optional tags for categorization
  notes: string; // Additional notes/comments
  attachments: string[]; // File paths/URLs for attachments
  timeEntries: TimeEntry[]; // Time tracking entries
  timeAnalytics: TaskTimeAnalytics; // Computed time analytics
}

export interface CreateAdminTaskRequest {
  title: string;
  description: string;
  priority: AdminTaskPriority;
  assigneeId: number | null;
  dueDate: string | null; // ISO date string
  estimatedHours: number | null;
  tags: string[];
  notes: string;
}

export interface UpdateAdminTaskRequest {
  id: string;
  title?: string;
  description?: string;
  status?: AdminTaskStatus;
  priority?: AdminTaskPriority;
  assigneeId?: number | null;
  dueDate?: string | null;
  estimatedHours?: number | null;
  actualHours?: number | null;
  tags?: string[];
  notes?: string;
}

export interface AdminTaskFilters {
  status?: AdminTaskStatus | 'all';
  priority?: AdminTaskPriority | 'all';
  assigneeId?: number | 'all' | 'unassigned';
  search?: string;
  dueDateFrom?: Date;
  dueDateTo?: Date;
}

export interface AdminTaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
  highPriority: number;
  totalTimeSpent: number; // in minutes
  averageCompletionTime: number; // in hours
  timeEfficiency: number; // average efficiency percentage
  activeTimeTracking: number; // number of tasks currently being tracked
}