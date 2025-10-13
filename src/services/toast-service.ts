import { toast } from "sonner";
import { CheckCircle2, XCircle, AlertCircle, Info, Loader2 } from "lucide-react";
import React from "react";

// Toast types for better type safety
export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading';

// Toast configuration interface
export interface ToastConfig {
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
  dismissible?: boolean;
}

// Professional Toast Service
export class ToastService {
  // Success toast with green styling
  static success(config: ToastConfig) {
    return toast(config.title, {
      description: config.description,
      action: config.action,
      duration: config.duration || 4000,
      dismissible: config.dismissible !== false,
      icon: React.createElement(CheckCircle2, { className: "h-4 w-4 text-green-600" }),
      classNames: {
        toast: 'border-green-200 bg-green-50 text-green-900 shadow-lg',
        description: 'text-green-700',
        actionButton: 'bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium transition-colors',
        closeButton: 'text-green-600 hover:text-green-800',
        title: 'font-semibold text-green-900'
      }
    });
  }

  // Error toast with red styling
  static error(config: ToastConfig) {
    return toast(config.title, {
      description: config.description,
      action: config.action,
      duration: config.duration || 6000,
      dismissible: config.dismissible !== false,
      icon: React.createElement(XCircle, { className: "h-4 w-4 text-red-600" }),
      classNames: {
        toast: 'border-red-200 bg-red-50 text-red-900 shadow-lg',
        description: 'text-red-700',
        actionButton: 'bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium transition-colors',
        closeButton: 'text-red-600 hover:text-red-800',
        title: 'font-semibold text-red-900'
      }
    });
  }

  // Warning toast with yellow styling
  static warning(config: ToastConfig) {
    return toast(config.title, {
      description: config.description,
      action: config.action,
      duration: config.duration || 5000,
      dismissible: config.dismissible !== false,
      icon: React.createElement(AlertCircle, { className: "h-4 w-4 text-yellow-600" }),
      classNames: {
        toast: 'border-yellow-200 bg-yellow-50 text-yellow-900 shadow-lg',
        description: 'text-yellow-700',
        actionButton: 'bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-md font-medium transition-colors',
        closeButton: 'text-yellow-600 hover:text-yellow-800',
        title: 'font-semibold text-yellow-900'
      }
    });
  }

  // Info toast with blue styling
  static info(config: ToastConfig) {
    return toast(config.title, {
      description: config.description,
      action: config.action,
      duration: config.duration || 4000,
      dismissible: config.dismissible !== false,
      icon: React.createElement(Info, { className: "h-4 w-4 text-blue-600" }),
      classNames: {
        toast: 'border-blue-200 bg-blue-50 text-blue-900 shadow-lg',
        description: 'text-blue-700',
        actionButton: 'bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors',
        closeButton: 'text-blue-600 hover:text-blue-800',
        title: 'font-semibold text-blue-900'
      }
    });
  }

  // Loading toast with spinner
  static loading(config: ToastConfig) {
    return toast(config.title, {
      description: config.description,
      duration: config.duration || Infinity, // Loading toasts stay until dismissed
      dismissible: config.dismissible !== false,
      icon: React.createElement(Loader2, { className: "h-4 w-4 animate-spin text-blue-600" }),
      classNames: {
        toast: 'border-blue-200 bg-blue-50 text-blue-900 shadow-lg',
        description: 'text-blue-700',
        closeButton: 'text-blue-600 hover:text-blue-800',
        title: 'font-semibold text-blue-900'
      }
    });
  }

  // Promise-based toast for async operations
  static promise<T>(
    promise: Promise<T>,
    config: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
      description?: string | ((data: T) => string);
    }
  ) {
    return toast.promise(promise, {
      loading: config.loading,
      success: (data: T) => {
        const title = typeof config.success === 'function' ? config.success(data) : config.success;
        return title;
      },
      error: (error: any) => {
        const title = typeof config.error === 'function' ? config.error(error) : config.error;
        return title;
      }
    });
  }

  // Dismiss specific toast
  static dismiss(toastId: string | number) {
    toast.dismiss(toastId);
  }

  // Dismiss all toasts
  static dismissAll() {
    toast.dismiss();
  }

  // Custom toast with full control
  static custom(config: ToastConfig & { type?: ToastType }) {
    return toast(config.title, {
      description: config.description,
      action: config.action,
      duration: config.duration || 4000,
      dismissible: config.dismissible !== false,
      style: {
        border: '1px solid #e5e7eb',
        backgroundColor: '#f9fafb',
      },
      classNames: {
        toast: 'border-gray-200 bg-gray-50 text-gray-900',
        description: 'text-gray-700',
        actionButton: 'bg-gray-600 hover:bg-gray-700 text-white',
      }
    });
  }
}

// Convenience functions for common scenarios
export const showToast = {
  // Task management specific toasts
  taskCreated: (taskTitle: string) => ToastService.success({
    title: "Task Created Successfully",
    description: `"${taskTitle}" has been created and saved to the database.`,
    action: {
      label: "View",
      onClick: () => console.log("View task")
    }
  }),

  taskUpdated: (taskTitle: string) => ToastService.success({
    title: "Task Updated Successfully", 
    description: `"${taskTitle}" has been updated in the system.`,
  }),

  taskDeleted: (taskTitle: string) => ToastService.success({
    title: "Task Deleted",
    description: `"${taskTitle}" has been removed from the system.`,
    action: {
      label: "Undo",
      onClick: () => console.log("Undo delete")
    }
  }),

  // Authentication toasts
  loginSuccess: (userName: string) => ToastService.success({
    title: "Welcome back!",
    description: `Successfully logged in as ${userName}.`,
  }),

  loginError: (message: string) => ToastService.error({
    title: "Login Failed",
    description: message,
  }),

  logoutSuccess: () => ToastService.info({
    title: "Logged Out",
    description: "You have been successfully logged out.",
  }),

  // API error toasts
  apiError: (message: string, action?: { label: string; onClick: () => void }) => ToastService.error({
    title: "API Error",
    description: message,
    action,
  }),

  networkError: () => ToastService.error({
    title: "Network Error",
    description: "Unable to connect to the server. Please check your internet connection.",
    action: {
      label: "Retry",
      onClick: () => window.location.reload()
    }
  }),

  // Validation toasts
  validationError: (message: string) => ToastService.warning({
    title: "Validation Error",
    description: message,
  }),

  // Loading states
  loading: (message: string) => ToastService.loading({
    title: "Loading...",
    description: message,
  }),
};

// Export the main toast function for direct use
export { toast };
