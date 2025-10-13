// Core Notification entity
export interface Notification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export class NotificationEntity {
  constructor(private notification: Notification) {}

  isSuccess(): boolean {
    return this.notification.type === 'success';
  }

  isInfo(): boolean {
    return this.notification.type === 'info';
  }

  isWarning(): boolean {
    return this.notification.type === 'warning';
  }

  isError(): boolean {
    return this.notification.type === 'error';
  }

  hasAction(): boolean {
    return !!this.notification.action;
  }

  getAge(): number {
    return Date.now() - new Date(this.notification.timestamp).getTime();
  }

  isRecent(): boolean {
    return this.getAge() < 5 * 60 * 1000; // 5 minutes
  }
}
