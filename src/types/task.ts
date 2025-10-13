export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  assignee: TaskAssignee;
  priority: TaskPriority;
  createdDate: Date;
  dueDate?: Date;
  totalTimeSpent: number; // in milliseconds
  currentTimerStart?: Date;
  isTimerRunning: boolean;
  tags?: string[];
}

export interface TaskAssignee {
  id: string;
  name: string;
  avatar?: string;
  email?: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  author: TaskAssignee;
  content: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface TaskAttachment {
  id: string;
  taskId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadedBy: TaskAssignee;
  uploadedAt: Date;
  downloadUrl?: string;
}

export interface TaskHistory {
  id: string;
  taskId: string;
  action: TaskAction;
  description: string;
  timestamp: Date;
  user: TaskAssignee;
  metadata?: Record<string, any>;
}

export type TaskStatus = 'backlog' | 'in-progress' | 'review' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskAction = 
  | 'created'
  | 'moved'
  | 'timer-started'
  | 'timer-stopped'
  | 'assigned'
  | 'priority-changed'
  | 'due-date-set'
  | 'comment-added'
  | 'attachment-added'
  | 'completed';

export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  color: string;
}

export interface TaskTimer {
  taskId: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in milliseconds
  isActive: boolean;
}
