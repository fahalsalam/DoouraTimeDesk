import { create } from 'zustand';

interface NavigationState {
  currentPage: string;
  selectedTask: any | null;
  
  // Actions
  setCurrentPage: (page: string) => void;
  setSelectedTask: (task: any | null) => void;
  navigateToTask: (task: any) => void;
  navigateBack: () => void;
}

export const useNavigationStore = create<NavigationState>((set, get) => ({
  currentPage: 'dashboard',
  selectedTask: null,

  setCurrentPage: (page: string) => {
    set({ currentPage: page });
  },

  setSelectedTask: (task: any | null) => {
    set({ selectedTask: task });
  },

  navigateToTask: (task: any) => {
    set({ selectedTask: task, currentPage: 'taskdetails' });
  },

  navigateBack: () => {
    set({ selectedTask: null, currentPage: 'taskmanagement' });
  }
}));
