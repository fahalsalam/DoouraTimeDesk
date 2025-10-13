// Core Task entity
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled' | 'on-hold';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigneeId?: number;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  notes?: string;
  isActive: boolean;
}

export class TaskEntity {
  constructor(private task: Task) {}

  isPending(): boolean {
    return this.task.status === 'pending';
  }

  isInProgress(): boolean {
    return this.task.status === 'in-progress';
  }

  isCompleted(): boolean {
    return this.task.status === 'completed';
  }

  isCancelled(): boolean {
    return this.task.status === 'cancelled';
  }

  isOnHold(): boolean {
    return this.task.status === 'on-hold';
  }

  isHighPriority(): boolean {
    return this.task.priority === 'high' || this.task.priority === 'urgent';
  }

  isOverdue(): boolean {
    if (!this.task.dueDate) return false;
    return new Date(this.task.dueDate) < new Date();
  }

  getStatusColor(): string {
    switch (this.task.status) {
      case 'completed': return 'green';
      case 'in-progress': return 'blue';
      case 'pending': return 'yellow';
      case 'on-hold': return 'orange';
      case 'cancelled': return 'red';
      default: return 'gray';
    }
  }

  getPriorityColor(): string {
    switch (this.task.priority) {
      case 'urgent': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'blue';
      case 'low': return 'green';
      default: return 'gray';
    }
  }
}
