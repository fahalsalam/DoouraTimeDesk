import { useTimeTrackingStore } from '../stores/TimeTrackingStore';
import { useUserStore } from '../stores/UserStore';
import { useNotificationStore } from '../stores/NotificationStore';
import { TimeTrackingService } from '../../core/services/TimeTrackingService';

export function useTimeTracking() {
  const { 
    currentSession, 
    isLoading, 
    error, 
    startSession, 
    endSession, 
    startBreak, 
    endBreak, 
    startLunch, 
    endLunch,
    getCurrentSession,
    clearError 
  } = useTimeTrackingStore();

  const { user } = useUserStore();
  const { addSuccess, addError } = useNotificationStore();

  const canStartSession = user && TimeTrackingService.canStartSession(user) && !currentSession;
  const canEndSession = currentSession && TimeTrackingService.canEndSession(currentSession);
  const canStartBreak = currentSession && TimeTrackingService.isSessionActive(currentSession);
  const canEndBreak = currentSession && TimeTrackingService.isSessionActive(currentSession);
  const canStartLunch = currentSession && TimeTrackingService.isSessionActive(currentSession);
  const canEndLunch = currentSession && TimeTrackingService.isSessionActive(currentSession);

  const handleStartSession = async () => {
    if (!user) return;
    
    try {
      await startSession(user.id);
      addSuccess('Session Started', 'Your work session has started successfully!');
    } catch (error) {
      addError('Session Start Failed', error instanceof Error ? error.message : 'Failed to start session');
    }
  };

  const handleEndSession = async (notes?: string) => {
    if (!currentSession) return;
    
    try {
      await endSession(currentSession.id, notes);
      addSuccess('Session Ended', 'Your work session has ended successfully!');
    } catch (error) {
      addError('Session End Failed', error instanceof Error ? error.message : 'Failed to end session');
    }
  };

  const handleStartBreak = async () => {
    if (!currentSession) return;
    
    try {
      await startBreak(currentSession.id);
      addSuccess('Break Started', 'Your break has started. Take a well-deserved rest!');
    } catch (error) {
      addError('Break Start Failed', error instanceof Error ? error.message : 'Failed to start break');
    }
  };

  const handleEndBreak = async () => {
    if (!currentSession) return;
    
    try {
      await endBreak(currentSession.id);
      addSuccess('Break Ended', 'Welcome back! Your work session has resumed.');
    } catch (error) {
      addError('Break End Failed', error instanceof Error ? error.message : 'Failed to end break');
    }
  };

  const handleStartLunch = async () => {
    if (!currentSession) return;
    
    try {
      await startLunch(currentSession.id);
      addSuccess('Lunch Started', 'Enjoy your lunch break!');
    } catch (error) {
      addError('Lunch Start Failed', error instanceof Error ? error.message : 'Failed to start lunch');
    }
  };

  const handleEndLunch = async () => {
    if (!currentSession) return;
    
    try {
      await endLunch(currentSession.id);
      addSuccess('Lunch Ended', 'Welcome back! Your work session has resumed.');
    } catch (error) {
      addError('Lunch End Failed', error instanceof Error ? error.message : 'Failed to end lunch');
    }
  };

  const loadCurrentSession = async () => {
    if (!user) return;
    
    try {
      await getCurrentSession(user.id);
    } catch (error) {
      addError('Session Load Failed', error instanceof Error ? error.message : 'Failed to load current session');
    }
  };

  const getSessionDuration = () => {
    if (!currentSession) return 0;
    return TimeTrackingService.calculateSessionDuration(currentSession);
  };

  const getFormattedDuration = () => {
    const duration = getSessionDuration();
    return TimeTrackingService.formatDuration(duration);
  };

  const getSessionStatus = () => {
    if (!currentSession) return 'No Active Session';
    return TimeTrackingService.getSessionStatus(currentSession);
  };

  return {
    // State
    currentSession,
    isLoading,
    error,
    user,
    
    // Computed
    canStartSession,
    canEndSession,
    canStartBreak,
    canEndBreak,
    canStartLunch,
    canEndLunch,
    sessionDuration: getSessionDuration(),
    formattedDuration: getFormattedDuration(),
    sessionStatus: getSessionStatus(),
    
    // Actions
    startSession: handleStartSession,
    endSession: handleEndSession,
    startBreak: handleStartBreak,
    endBreak: handleEndBreak,
    startLunch: handleStartLunch,
    endLunch: handleEndLunch,
    loadCurrentSession,
    clearError
  };
}
