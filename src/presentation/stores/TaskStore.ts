import { create } from 'zustand';
import { Task } from '../../core/entities/Task';
import { TaskApi } from '../../infrastructure/api/TaskApi';
import { TaskService } from '../../core/services/TaskService';

interface TaskState {
  tasks: Task[];
  selectedTask: Task | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    searchTerm: string;
    status: string;
    priority: string;
    assignee: string;
  };
  
  // Actions
  loadTasks: () => Promise<void>;
  getTask: (id: string) => Promise<void>;
  createTask: (task: any) => Promise<void>;
  updateTask: (id: string, updates: any) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  setSelectedTask: (task: Task | null) => void;
  setFilters: (filters: Partial<TaskState['filters']>) => void;
  clearError: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  selectedTask: null,
  isLoading: false,
  error: null,
  filters: {
    searchTerm: '',
    status: 'all',
    priority: 'all',
    assignee: 'all'
  },

  loadTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const api = new TaskApi();
      const tasks = await api.getTasks();
      
      set({ tasks, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load tasks',
        isLoading: false 
      });
    }
  },

  getTask: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TaskApi();
      const task = await api.getTask(id);
      
      set({ selectedTask: task, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to get task',
        isLoading: false 
      });
    }
  },

  createTask: async (taskData: any) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TaskApi();
      const newTask = await api.createTask(taskData);
      
      set(state => ({ 
        tasks: [...state.tasks, newTask], 
        isLoading: false 
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create task',
        isLoading: false 
      });
    }
  },

  updateTask: async (id: string, updates: any) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TaskApi();
      const updatedTask = await api.updateTask({ id, ...updates });
      
      set(state => ({
        tasks: state.tasks.map(task => 
          task.id === id ? updatedTask : task
        ),
        selectedTask: state.selectedTask?.id === id ? updatedTask : state.selectedTask,
        isLoading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update task',
        isLoading: false 
      });
    }
  },

  deleteTask: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TaskApi();
      await api.deleteTask(id);
      
      set(state => ({
        tasks: state.tasks.filter(task => task.id !== id),
        selectedTask: state.selectedTask?.id === id ? null : state.selectedTask,
        isLoading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete task',
        isLoading: false 
      });
    }
  },

  setSelectedTask: (task: Task | null) => {
    set({ selectedTask: task });
  },

  setFilters: (filters: Partial<TaskState['filters']>) => {
    set(state => ({ filters: { ...state.filters, ...filters } }));
  },

  clearError: () => set({ error: null })
}));
