import { create } from 'zustand';
import { TimeSession } from '../../core/entities/TimeSession';
import { TimeTrackingApi } from '../../infrastructure/api/TimeTrackingApi';

interface TimeTrackingState {
  currentSession: TimeSession | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  startSession: (userId: number) => Promise<void>;
  endSession: (sessionId: number, notes?: string) => Promise<void>;
  startBreak: (sessionId: number) => Promise<void>;
  endBreak: (sessionId: number) => Promise<void>;
  startLunch: (sessionId: number) => Promise<void>;
  endLunch: (sessionId: number) => Promise<void>;
  getCurrentSession: (userId: number) => Promise<void>;
  clearError: () => void;
}

export const useTimeTrackingStore = create<TimeTrackingState>((set) => ({
  currentSession: null,
  isLoading: false,
  error: null,

  startSession: async (userId: number) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TimeTrackingApi();
      const session = await api.startWorkSession({
        userId,
        checkInTime: new Date().toISOString()
      });
      
      set({ currentSession: session, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to start session',
        isLoading: false 
      });
    }
  },

  endSession: async (sessionId: number, notes?: string) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TimeTrackingApi();
      await api.endWorkSession({
        sessionId,
        checkOutTime: new Date().toISOString(),
        notes
      });
      
      set({ currentSession: null, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to end session',
        isLoading: false 
      });
    }
  },

  startBreak: async (sessionId: number) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TimeTrackingApi();
      await api.startTimeEntry({
        sessionId,
        entryType: 'break',
        startTime: new Date().toISOString()
      });
      
      set({ isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to start break',
        isLoading: false 
      });
    }
  },

  endBreak: async (sessionId: number) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TimeTrackingApi();
      await api.endTimeEntry({
        sessionId,
        entryType: 'break',
        endTime: new Date().toISOString()
      });
      
      set({ isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to end break',
        isLoading: false 
      });
    }
  },

  startLunch: async (sessionId: number) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TimeTrackingApi();
      await api.startTimeEntry({
        sessionId,
        entryType: 'lunch',
        startTime: new Date().toISOString()
      });
      
      set({ isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to start lunch',
        isLoading: false 
      });
    }
  },

  endLunch: async (sessionId: number) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TimeTrackingApi();
      await api.endTimeEntry({
        sessionId,
        entryType: 'lunch',
        endTime: new Date().toISOString()
      });
      
      set({ isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to end lunch',
        isLoading: false 
      });
    }
  },

  getCurrentSession: async (userId: number) => {
    set({ isLoading: true, error: null });
    try {
      const api = new TimeTrackingApi();
      const session = await api.getCurrentSession(userId);
      
      set({ currentSession: session, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to get current session',
        isLoading: false 
      });
    }
  },

  clearError: () => set({ error: null })
}));
