import { Notification, NotificationEntity } from '../entities/Notification';

export class NotificationService {
  static createSuccess(title: string, message: string, action?: { label: string; onClick: () => void }): Notification {
    return {
      id: this.generateId(),
      type: 'success',
      title,
      message,
      timestamp: new Date().toISOString(),
      isRead: false,
      action
    };
  }

  static createInfo(title: string, message: string, action?: { label: string; onClick: () => void }): Notification {
    return {
      id: this.generateId(),
      type: 'info',
      title,
      message,
      timestamp: new Date().toISOString(),
      isRead: false,
      action
    };
  }

  static createWarning(title: string, message: string, action?: { label: string; onClick: () => void }): Notification {
    return {
      id: this.generateId(),
      type: 'warning',
      title,
      message,
      timestamp: new Date().toISOString(),
      isRead: false,
      action
    };
  }

  static createError(title: string, message: string, action?: { label: string; onClick: () => void }): Notification {
    return {
      id: this.generateId(),
      type: 'error',
      title,
      message,
      timestamp: new Date().toISOString(),
      isRead: false,
      action
    };
  }

  static isRecent(notification: Notification): boolean {
    const notificationEntity = new NotificationEntity(notification);
    return notificationEntity.isRecent();
  }

  static getNotificationIcon(notification: Notification): string {
    const notificationEntity = new NotificationEntity(notification);
    
    if (notificationEntity.isSuccess()) return '✅';
    if (notificationEntity.isInfo()) return 'ℹ️';
    if (notificationEntity.isWarning()) return '⚠️';
    if (notificationEntity.isError()) return '❌';
    
    return '📢';
  }

  private static generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
