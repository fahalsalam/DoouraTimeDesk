import { Task, TaskEntity } from '../entities/Task';
import { User, UserEntity } from '../entities/User';

export class TaskService {
  static canCreateTask(user: User): boolean {
    const userEntity = new UserEntity(user);
    return userEntity.canManageTasks();
  }

  static canEditTask(user: User, task: Task): boolean {
    const userEntity = new UserEntity(user);
    return userEntity.canManageTasks() || task.createdBy === user.id;
  }

  static canDeleteTask(user: User, task: Task): boolean {
    const userEntity = new UserEntity(user);
    return userEntity.canManageTasks() || task.createdBy === user.id;
  }

  static getTaskStatusColor(task: Task): string {
    const taskEntity = new TaskEntity(task);
    return taskEntity.getStatusColor();
  }

  static getTaskPriorityColor(task: Task): string {
    const taskEntity = new TaskEntity(task);
    return taskEntity.getPriorityColor();
  }

  static isTaskOverdue(task: Task): boolean {
    const taskEntity = new TaskEntity(task);
    return taskEntity.isOverdue();
  }

  static getTaskProgress(task: Task): number {
    switch (task.status) {
      case 'completed': return 100;
      case 'in-progress': return 50;
      case 'pending': return 0;
      case 'on-hold': return 25;
      case 'cancelled': return 0;
      default: return 0;
    }
  }

  static getTaskStatusText(task: Task): string {
    const taskEntity = new TaskEntity(task);
    
    if (taskEntity.isCompleted()) return 'Completed';
    if (taskEntity.isInProgress()) return 'In Progress';
    if (taskEntity.isPending()) return 'Pending';
    if (taskEntity.isOnHold()) return 'On Hold';
    if (taskEntity.isCancelled()) return 'Cancelled';
    
    return 'Unknown';
  }
}
