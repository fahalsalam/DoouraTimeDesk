import { create } from 'zustand';
import { Notification } from '../../core/entities/Notification';
import { NotificationService } from '../../core/services/NotificationService';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  
  // Actions
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  addSuccess: (title: string, message: string, action?: { label: string; onClick: () => void }) => void;
  addInfo: (title: string, message: string, action?: { label: string; onClick: () => void }) => void;
  addWarning: (title: string, message: string, action?: { label: string; onClick: () => void }) => void;
  addError: (title: string, message: string, action?: { label: string; onClick: () => void }) => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,

  addNotification: (notification: Notification) => {
    set(state => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1
    }));
  },

  removeNotification: (id: string) => {
    set(state => {
      const notification = state.notifications.find(n => n.id === id);
      const wasUnread = notification && !notification.isRead;
      
      return {
        notifications: state.notifications.filter(n => n.id !== id),
        unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount
      };
    });
  },

  markAsRead: (id: string) => {
    set(state => {
      const notification = state.notifications.find(n => n.id === id);
      if (notification && !notification.isRead) {
        return {
          notifications: state.notifications.map(n => 
            n.id === id ? { ...n, isRead: true } : n
          ),
          unreadCount: state.unreadCount - 1
        };
      }
      return state;
    });
  },

  markAllAsRead: () => {
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, isRead: true })),
      unreadCount: 0
    }));
  },

  clearAll: () => {
    set({ notifications: [], unreadCount: 0 });
  },

  addSuccess: (title: string, message: string, action?: { label: string; onClick: () => void }) => {
    const notification = NotificationService.createSuccess(title, message, action);
    get().addNotification(notification);
  },

  addInfo: (title: string, message: string, action?: { label: string; onClick: () => void }) => {
    const notification = NotificationService.createInfo(title, message, action);
    get().addNotification(notification);
  },

  addWarning: (title: string, message: string, action?: { label: string; onClick: () => void }) => {
    const notification = NotificationService.createWarning(title, message, action);
    get().addNotification(notification);
  },

  addError: (title: string, message: string, action?: { label: string; onClick: () => void }) => {
    const notification = NotificationService.createError(title, message, action);
    get().addNotification(notification);
  }
}));
