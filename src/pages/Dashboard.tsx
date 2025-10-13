/// <reference path="../types/electron.d.ts" />
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Bar, BarChart as RechartsBarChart, XAxis } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { 
  Clock, 
  Coffee, 
  UtensilsCrossed, 
  Timer as TimerIcon, 
  Activity,
  TrendingUp,
  BarChart3,
  User,
  Heart,
  Building,
  Target,
  Award,
  Zap,
  CheckCircle2,
  Lightbulb,
  Droplets,
  LogOut,
  FileText,
  BarChart
} from 'lucide-react';
import { sessionService } from '@/services/sessionService';
import { WorkSession } from '@/types/session';
import { apiService, WorkSessionEndRequest, ApiError, TimeEntryStartRequest, TimeEntryEndRequest, CurrentSessionResponse } from '@/services/api';
import { tokenService } from '@/services/tokenService';

interface DashboardProps {
  onLogout: () => void;
  onCheckOut?: () => void;
}

export default function Dashboard({ onLogout, onCheckOut }: DashboardProps) {
  const [currentSession, setCurrentSession] = useState<WorkSession | null>(null);
  const [currentState, setCurrentState] = useState<'working' | 'break' | 'lunch'>('working');
  const [currentDisplayTime, setCurrentDisplayTime] = useState(0);
  const [currentBreakTime, setCurrentBreakTime] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showBreakTypeDialog, setShowBreakTypeDialog] = useState(false);
  const [selectedBreakType, setSelectedBreakType] = useState<string | null>(null);
  const [showCheckoutDialog, setShowCheckoutDialog] = useState(false);
  const [isBreakLoading, setIsBreakLoading] = useState(false);
  const [isLunchLoading, setIsLunchLoading] = useState(false);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);

  // No Data Found Component (Static)
  const NoDataAnimation = ({ icon: Icon, message, subMessage }: { icon: any, message: string, subMessage: string }) => (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="bg-primary/10 rounded-full p-6">
        <Icon className="h-12 w-12 text-primary/60" />
      </div>
      <div className="mt-6 text-center">
        <h3 className="text-lg font-semibold text-foreground mb-2">{message}</h3>
        <p className="text-sm text-muted-foreground">{subMessage}</p>
      </div>
    </div>
  );

  // Sync with server session
  const syncWithServer = async () => {
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    // Prevent multiple simultaneous sync calls
    if (isSyncing) {
      if (isDevelopment) {
        console.log('⏸️ [SYNC] Sync already in progress, skipping...');
      }
      return;
    }
    
    setIsSyncing(true);
    
    try {
      // Development mode logging
      if (isDevelopment) {
        console.log('🔄 [SYNC] Starting server sync...');
        console.log('🔄 [SYNC] Current local state:', {
          currentState,
          apiSessionId: sessionService.getApiSessionId(),
          currentSession: sessionService.getCurrentSession()
        });
      }
      
      // Get the current session ID from the session service
      const currentSessionId = sessionService.getApiSessionId();
      const response: CurrentSessionResponse = await apiService.getCurrentSession(undefined, currentSessionId || undefined);
      
      if (response.success && response.data) {
        const serverSession = response.data;
        
        // Development mode logging
        if (isDevelopment) {
          console.log('📊 [SYNC] Server session data:', {
            sessionId: serverSession.sessionId,
            userId: serverSession.userId,
            checkInTime: serverSession.checkInTime,
            checkOutTime: serverSession.checkOutTime,
            totalWorkingTime: serverSession.totalWorkingTime,
            totalBreakTime: serverSession.totalBreakTime,
            totalLunchTime: serverSession.totalLunchTime,
            status: serverSession.status,
            currentActivity: serverSession.currentActivity,
            currentActivityStartTime: serverSession.currentActivityStartTime,
            sessionDate: serverSession.sessionDate,
            notes: serverSession.notes
          });
        }
        
        // Update local session with server data
        sessionService.setApiSessionId(serverSession.sessionId);
        
        // Development mode logging
        if (isDevelopment) {
          console.log('✅ [SYNC] Updated API session ID to:', serverSession.sessionId);
        }
        
        // Update state based on server current activity
        const previousState = currentState;
        if (serverSession.currentActivity === 'working') {
          setCurrentState('working');
        } else if (serverSession.currentActivity === 'break') {
          setCurrentState('break');
        } else if (serverSession.currentActivity === 'lunch') {
          setCurrentState('lunch');
        }
        
        // Development mode logging
        if (isDevelopment) {
          console.log('🔄 [SYNC] State changed from', previousState, 'to', serverSession.currentActivity);
        }
        
        // Update session times from server response
        // NOTE: We don't update checkInTime from server as it would reset working time calculation
        // The server checkInTime might be different from local due to timezone or session restart
        if (isDevelopment) {
          console.log('⏰ [SYNC] Server check-in time:', serverSession.checkInTime, '(preserving local check-in time to maintain working time calculation)');
        }
        
        // Update only break and lunch times from server (preserve local working time)
        (sessionService as any).updateTotalBreakTime(serverSession.totalBreakTime);
        (sessionService as any).updateTotalLunchTime(serverSession.totalLunchTime);
        
        // Development mode logging
        if (isDevelopment) {
          console.log('📈 [SYNC] Updated break/lunch totals (preserving local working time):', {
            break: serverSession.totalBreakTime,
            lunch: serverSession.totalLunchTime,
            note: 'Working time preserved from local timer'
          });
        }
        
        // Update current activity start time
        // NOTE: We don't update currentActivityStartTime from server as it might interfere with local timer
        if (isDevelopment) {
          console.log('⏱️ [SYNC] Server activity start time:', serverSession.currentActivityStartTime, '(preserving local activity timing)');
        }
        
        // Development mode logging
        if (isDevelopment) {
          console.log('✅ [SYNC] Server sync completed successfully');
        }
      } else {
        // Always log warnings/errors, even in production
        console.warn('⚠️ [SYNC] Server response was not successful:', response);
      }
    } catch (error) {
      // Always log errors, even in production
      console.error('❌ [SYNC] Failed to sync with server:', error);
      console.error('❌ [SYNC] Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      // Continue with local session if server sync fails
    } finally {
      setIsSyncing(false);
    }
  };

  // Initialize session and update timers
  useEffect(() => {
    // Get token from localStorage (set by login) or use fallback for testing
    const storedToken = localStorage.getItem('auth_token');
    const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1laWQiOiIxIiwidW5pcXVlX25hbWUiOiJGUyIsImVtYWlsIjoiZmFoYWxAZ21haWwuY29tIiwicm9sZSI6IkFkbWluIiwiQ2xpZW50SWQiOiIxMDAxIiwiVXNlcklkIjoiMSIsIlVzZXJOYW1lIjoiRlMiLCJTa2lsbHMiOiIiLCJIb3VybHlSYXRlIjoiMTcuMDAiLCJqdGkiOiI3M2ZiYWVkNy03OWRmLTQwYTctOGY4Yi1iMjA3YTFmYjRmNmQiLCJpYXQiOjE3NTc3MDYzNzQsIm5iZiI6MTc1NzcwNjM3NCwiZXhwIjoxNzU3NzA5OTc0LCJpc3MiOiJEb291cmEuQVBJIiwiYXVkIjoiRG9vdXJhLkNsaWVudCJ9.djp2zAvN_DMibNBF1sSugMwMrCxC_Xpfe3y9JNjU-IY';
    
    // Use stored token from login, or fallback to test token
    const tokenToUse = storedToken || testToken;
    apiService.setToken(tokenToUse);
    
    // Validate token using token service
    if (!tokenService.validateToken(tokenToUse)) {
      console.warn('⚠️ [TOKEN] Token validation failed, redirecting to login');
      // The token service will handle the logout callback
      return;
    }

    // Log token info for debugging
    const tokenInfo = tokenService.getTokenInfo(tokenToUse);
    if (tokenInfo) {
      console.log('✅ [TOKEN] Token is valid:', {
        userId: tokenInfo.userId,
        userName: tokenInfo.userName,
        role: tokenInfo.role,
        expiresAt: tokenInfo.expiresAt,
        timeUntilExpiry: tokenInfo.timeUntilExpiry,
        source: storedToken ? 'login' : 'fallback'
      });
    }

    // Sync with server first
    syncWithServer();

    // Load existing session or create new one
    let session = sessionService.getCurrentSession();
    if (!session) {
      // Create new session for demo
      session = sessionService.startSession('demo_employee');
    }
    
    setCurrentSession(session);
    setCurrentState(sessionService.getCurrentState());

    // Set up event listeners
    const handleSessionEvent = () => {
      setCurrentSession(sessionService.getCurrentSession());
      setCurrentState(sessionService.getCurrentState());
    };

    sessionService.addEventListener(handleSessionEvent);

    return () => {
      sessionService.removeEventListener(handleSessionEvent);
    };
  }, []);

  // Update timers every second
  useEffect(() => {
    const interval = setInterval(() => {
      // Show appropriate time based on current state
      if (currentState === 'working') {
      setCurrentDisplayTime(sessionService.getCurrentWorkingTime());
      } else if (currentState === 'break' || currentState === 'lunch') {
        // getCurrentBreakTime() handles both break and lunch times
        setCurrentDisplayTime(sessionService.getCurrentBreakTime());
      }
      setCurrentBreakTime(sessionService.getCurrentBreakTime());
    }, 1000);

    return () => clearInterval(interval);
  }, [currentState]);

  const formatTime = (milliseconds: number) => {
    return sessionService.formatDisplayTime(milliseconds);
  };

  const getBreakTypeIcon = (breakType: string) => {
    const option = breakTypeOptions.find(opt => opt.type === breakType);
    return option ? option.icon : Building;
  };

  const handleBreak = async () => {
    if (currentState === 'working') {
      // Show break type selection dialog
      setShowBreakTypeDialog(true);
    } else if (currentState === 'break') {
      // End break time entry
      await endBreak();
    }
  };

  const handleBreakTypeSelection = async (breakType: string) => {
    try {
      setIsBreakLoading(true);
      const apiSessionId = sessionService.getApiSessionId();
      
      if (!apiSessionId) {
        throw new ApiError('No active API session found. Please check in again.');
      }

      // Start break time entry with selected type
        const breakRequest: TimeEntryStartRequest = {
          sessionId: apiSessionId,
          entryType: 'break',
          startTime: new Date().toISOString(),
        notes: `Started ${breakType.toLowerCase()} break`
        };

        // Development mode logging
        if (process.env.NODE_ENV === 'development') {
          console.log('🔄 [BREAK] Starting break with request:', breakRequest);
        }
      
        await apiService.startTimeEntry(breakRequest);
        sessionService.startBreak('break');
      
      // Store selected break type
      setSelectedBreakType(breakType);
        
        // Auto-sync with server after successful API call
        await syncWithServer();
      
      // Close dialog
      setShowBreakTypeDialog(false);
        
        toast.success('Break Started', {
        description: `Taking a ${breakType.toLowerCase()} break. Rest well!`,
          action: {
            label: 'Resume',
            onClick: () => handleBreak(),
          },
        });
    } catch (error) {
      console.error('Break action failed:', error);
      
      let errorMessage = 'Unable to start break. Please try again.';
      if (error instanceof ApiError) {
        errorMessage = error.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast.error('Break Action Failed', {
        description: errorMessage,
      });
    } finally {
      setIsBreakLoading(false);
    }
  };

  const endBreak = async () => {
    try {
      setIsBreakLoading(true);
      const apiSessionId = sessionService.getApiSessionId();
      
      if (!apiSessionId) {
        throw new ApiError('No active API session found. Please check in again.');
      }

        // End break time entry
        const endBreakRequest: TimeEntryEndRequest = {
          sessionId: apiSessionId,
          entryType: 'break',
          endTime: new Date().toISOString(),
          notes: 'Ended break'
        };

        // Development mode logging
        if (process.env.NODE_ENV === 'development') {
          console.log('🔄 [BREAK] Ending break with request:', endBreakRequest);
        }
        await apiService.endTimeEntry(endBreakRequest);
        sessionService.endBreak('break');
      
      // Clear selected break type
      setSelectedBreakType(null);
        
        // Auto-sync with server after successful API call
        await syncWithServer();
        
        toast.success('Break Ended', {
          description: 'Welcome back to work!',
        });
    } catch (error) {
      console.error('Break end failed:', error);
      
      let errorMessage = 'Unable to end break. Please try again.';
      if (error instanceof ApiError) {
        errorMessage = error.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast.error('Break End Failed', {
        description: errorMessage,
      });
    } finally {
      setIsBreakLoading(false);
    }
  };

  const handleLunch = async () => {
    try {
      setIsLunchLoading(true);
      const apiSessionId = sessionService.getApiSessionId();
      
      if (!apiSessionId) {
        throw new ApiError('No active API session found. Please check in again.');
      }

      if (currentState === 'working') {
        // Start lunch time entry
        const lunchRequest: TimeEntryStartRequest = {
          sessionId: apiSessionId,
          entryType: 'lunch',
          startTime: new Date().toISOString(),
          notes: 'Started lunch break'
        };

        // Development mode logging
        if (process.env.NODE_ENV === 'development') {
          console.log('🍽️ [LUNCH] Starting lunch with request:', lunchRequest);
        }
        await apiService.startTimeEntry(lunchRequest);
        sessionService.startBreak('lunch');
        
        // Auto-sync with server after successful API call
        await syncWithServer();
        
        toast.success('Lunch Break Started', {
          description: 'Enjoy your meal and take a well-deserved break',
          action: {
            label: 'Resume',
            onClick: () => handleLunch(),
          },
        });
      } else if (currentState === 'lunch') {
        // End lunch time entry
        const endLunchRequest: TimeEntryEndRequest = {
          sessionId: apiSessionId,
          entryType: 'lunch',
          endTime: new Date().toISOString(),
          notes: 'Ended lunch break'
        };

        // Development mode logging
        if (process.env.NODE_ENV === 'development') {
          console.log('🍽️ [LUNCH] Ending lunch with request:', endLunchRequest);
        }
        await apiService.endTimeEntry(endLunchRequest);
        sessionService.endBreak('lunch');
        
        // Auto-sync with server after successful API call
        await syncWithServer();
        
        toast.success('Lunch Break Ended', {
          description: 'Ready to continue working!',
        });
      }
    } catch (error) {
      console.error('Lunch action failed:', error);
      
      let errorMessage = 'Unable to process lunch action. Please try again.';
      if (error instanceof ApiError) {
        errorMessage = error.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast.error('Lunch Action Failed', {
        description: errorMessage,
      });
    } finally {
      setIsLunchLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setIsCheckoutLoading(true);
      // Get API session ID
      const apiSessionId = sessionService.getApiSessionId();
      
      if (!apiSessionId) {
        throw new ApiError('No active API session found. Please check in again.');
      }

      // Prepare API request
      const checkOutTime = new Date().toISOString();
      const endSessionRequest: WorkSessionEndRequest = {
        sessionId: apiSessionId,
        checkOutTime: checkOutTime,
        notes: 'Work session completed'
      };

      // Call API to end work session
      await apiService.endWorkSession(endSessionRequest);
      
      // Auto-sync with server after successful API call
      await syncWithServer();
      
      // End local session
      const completedSession = sessionService.endSession();
      
      if (completedSession) {
        const totalWorkingTime = sessionService.formatDisplayTime(completedSession.totalWorkingTime);
        const totalBreakTime = sessionService.formatDisplayTime(completedSession.totalBreakTime);
        const totalLunchTime = sessionService.formatDisplayTime(completedSession.totalLunchTime);
        
        // Clear API session ID
        sessionService.clearApiSessionId();
        
        // Set checked-out state in Electron main process to enable close button
        if (window.electronAPI?.setCheckedOut) {
          await window.electronAPI.setCheckedOut();
          console.log('✅ [CHECKOUT] Close button enabled - user has checked out');
        }
        
        toast.success('Session Completed', {
          description: `Total working time: ${totalWorkingTime}`,
          action: {
            label: 'View Summary',
            onClick: () => {
              toast.info('Session Summary', {
                description: `Work: ${totalWorkingTime} | Break: ${totalBreakTime} | Lunch: ${totalLunchTime}`,
              });
            },
          },
        });

        // Redirect to login page after successful check-out
        setTimeout(() => {
          onCheckOut?.();
        }, 2000);
      }
    } catch (error) {
      console.error('Check-out failed:', error);
      
      let errorMessage = 'Unable to end work session. Please try again.';
      let errorDetails = '';
      
      if (error instanceof ApiError) {
        errorMessage = error.message;
        // Handle error array from API response
        if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
          errorDetails = error.errors.join(', ');
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      // Show detailed error message in toast
      const fullErrorMessage = errorDetails ? `${errorMessage}: ${errorDetails}` : errorMessage;
      
      toast.error('Check-Out Failed', {
        description: fullErrorMessage,
      });
    } finally {
      setIsCheckoutLoading(false);
    }
    // Stay on dashboard after checkout
  };


  const getStateIcon = () => {
    switch (currentState) {
      case 'working': return <Clock className="h-6 w-6 text-blue-600" />;
      case 'break': return <Coffee className="h-6 w-6 text-orange-600" />;
      case 'lunch': return <UtensilsCrossed className="h-6 w-6 text-purple-600" />;
    }
  };

  const getStateTitle = () => {
    switch (currentState) {
      case 'working': return 'Working Time';
      case 'break': return 'Break Time';
      case 'lunch': return 'Lunch Time';
    }
  };

  const getStateDescription = () => {
    switch (currentState) {
      case 'working': return 'You are currently working. Take breaks as needed.';
      case 'break': return 'You are on a break. Click Resume when ready to continue working.';
      case 'lunch': return 'You are on lunch break. Click Resume when ready to continue working.';
    }
  };

  // Calculate daily goal progress (assuming 8 hours = 100%)
  const dailyGoalHours = 8;
  const currentWorkingHours = currentDisplayTime / (1000 * 60 * 60);
  const dailyGoalProgress = Math.min((currentWorkingHours / dailyGoalHours) * 100, 100);

  // Mock data for break breakdown
  const breakBreakdown = [
    { type: 'Restroom', duration: 8, icon: Building },
    { type: 'Refreshment', duration: 15, icon: Coffee },
    { type: 'Personal', duration: 12, icon: User },
    { type: 'Wellness', duration: 5, icon: Heart },
    { type: 'Lunch', duration: 20, icon: UtensilsCrossed }
  ];

  // Mock data for today's metrics
  const todaysMetrics = [
    { label: 'Tasks Done', value: '8', change: '+25%', trend: 'up', color: 'blue' },
    { label: 'Efficiency', value: '89%', change: '+12%', trend: 'up', color: 'purple' },
    { label: 'Breaks', value: '5', sublabel: '60m total', color: 'orange' },
    { label: 'Overdue', value: '2', change: '-1', trend: 'down', color: 'red' }
  ];

  // Mock data for weekly performance
  const weeklyData = [
    { date: '2024-01-15', working: 8.2, break: 1.2 },
    { date: '2024-01-16', working: 7.5, break: 1.5 },
    { date: '2024-01-17', working: 9.1, break: 0.9 },
    { date: '2024-01-18', working: 6.8, break: 1.8 },
    { date: '2024-01-19', working: 8.3, break: 1.3 },
    { date: '2024-01-20', working: 4.2, break: 0.8 },
    { date: '2024-01-21', working: 6.7, break: 1.1 }
  ];

  const chartConfig = {
    working: {
      label: "Working",
      color: "hsl(var(--chart-1))",
    },
    break: {
      label: "Break", 
      color: "hsl(var(--chart-2))",
    },
  } satisfies ChartConfig;

  // Task status - empty by default, will be populated from API
  const taskStatus: Array<{ status: string; count: number; color: string; progress: number }> = [];

  const totalTasks = taskStatus.reduce((sum, task) => sum + task.count, 0);

  // Enhanced insights data
  const productivityInsights = [
    {
      title: "Peak Performance Time",
      description: "You're most productive between 10 AM - 12 PM",
      icon: Zap,
      type: "success" as const,
      action: "Optimize scheduling"
    },
    {
      title: "Break Optimization",
      description: "Consider shorter, more frequent breaks for better focus",
      icon: Lightbulb,
      type: "info" as const,
      action: "Learn more"
    },
    {
      title: "Weekly Goal Progress",
      description: "You're 15% ahead of your weekly target",
      icon: Target,
      type: "success" as const,
      action: "View details"
    }
  ];

  // Activity feed - empty by default, will be populated from API
  const activityFeed: Array<{ time: string; action: string; type: string; icon: any }> = [];

  // Weekly performance data - empty by default, will be populated from API
  const weeklyPerformanceData: Array<{ date: string; productivity: number; efficiency: number }> = [];

  const weeklyPerformanceConfig = {
    productivity: {
      label: "Productivity",
      color: "#3b82f6",
    },
    efficiency: {
      label: "Efficiency", 
      color: "#10b981",
    },
  } satisfies ChartConfig;

  const performanceTrendData = [
    { day: 'Mon', efficiency: 85, focus: 78 },
    { day: 'Tue', efficiency: 92, focus: 85 },
    { day: 'Wed', efficiency: 88, focus: 82 },
    { day: 'Thu', efficiency: 95, focus: 90 },
    { day: 'Fri', efficiency: 89, focus: 86 },
    { day: 'Sat', efficiency: 45, focus: 40 },
    { day: 'Sun', efficiency: 30, focus: 25 }
  ];

  const COLORS = ['#10b981', '#f59e0b', '#8b5cf6'];

  // Break type options
  const breakTypeOptions = [
    { 
      type: 'Restroom', 
      icon: Building, 
      description: 'Quick restroom break',
      color: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800'
    },
    { 
      type: 'Refreshment', 
      icon: Droplets, 
      description: 'Get a drink or snack',
      color: 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800'
    },
    { 
      type: 'Personal', 
      icon: User, 
      description: 'Personal time or call',
      color: 'bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800'
    },
    { 
      type: 'Wellness', 
      icon: Heart, 
      description: 'Stretch or wellness break',
      color: 'bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800'
    }
  ];

  return (
    <div className="min-h-full bg-background p-4 relative">
      {(isBreakLoading || isLunchLoading || isCheckoutLoading || isSyncing) && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-50">
          <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-purple-500 to-orange-500 animate-[progress_1.2s_linear_infinite]" />
          <div className="mt-2 flex items-center justify-center">
            <div className="animate-spin h-4 w-4 mr-2 border-2 border-blue-600 border-t-transparent rounded-full" />
            <span className="text-xs text-muted-foreground">Processing...</span>
          </div>
          <style>{`@keyframes progress{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}`}</style>
        </div>
      )}
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Quick Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Working Time Card */}
          <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Working Time</p>
                  <p className="text-2xl font-bold text-foreground">{formatTime(currentDisplayTime)}</p>
                  <p className="text-xs text-muted-foreground">+12% vs yesterday</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <Activity className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Tasks Completed Card */}
          <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Tasks Completed</p>
                  <p className="text-2xl font-bold text-foreground">8</p>
                  <p className="text-xs text-muted-foreground">+25% vs yesterday</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Lunch Time Card */}
          <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Lunch Time</p>
                  <p className="text-2xl font-bold text-foreground">{formatTime(currentSession?.totalLunchTime || 0)}</p>
                  <p className="text-xs text-muted-foreground">Optimal balance</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <UtensilsCrossed className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Break Time Card */}
          <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Break Time</p>
                  <p className="text-2xl font-bold text-foreground">{formatTime(currentSession?.totalBreakTime || 0)}</p>
                  <p className="text-xs text-muted-foreground">Optimal balance</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <Coffee className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Left Column - Session Control */}
          <div className="space-y-6">
            {/* Active Session Card */}
            <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center text-foreground">
                    <TimerIcon className="h-4 w-4 mr-2 text-muted-foreground" />
                    Active Session
                  </CardTitle>
                  <Badge variant={currentState === 'working' ? 'default' : currentState === 'break' ? 'secondary' : 'outline'} className="text-xs">
                    {currentState.charAt(0).toUpperCase() + currentState.slice(1)}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Session Duration */}
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2 text-foreground">
                    {formatTime(currentDisplayTime)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {currentState === 'working' ? 'Started at' : currentState === 'break' ? 'Break started at' : 'Lunch started at'} {currentSession ? sessionService.formatDisplayTimeOnly(currentSession.checkInTime) : '8:00 AM'}
                  </div>
                </div>

                {/* Break Type Display */}
                {currentState === 'break' && selectedBreakType && (
                  <div className="flex items-center justify-center">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border">
                      {(() => {
                        const IconComponent = getBreakTypeIcon(selectedBreakType);
                        return <IconComponent className="h-4 w-4 text-muted-foreground" />;
                      })()}
                      <span className="text-sm font-medium text-foreground">{selectedBreakType} Break</span>
                    </div>
                  </div>
                )}

                {/* Daily Goal Progress */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-medium">Daily Goal Progress</span>
                    <span className="font-semibold text-foreground">{Math.round(dailyGoalProgress)}%</span>
                  </div>
                  <Progress value={dailyGoalProgress} className="h-2" />
                  <div className="text-xs text-muted-foreground text-center">
                    {Math.round(currentWorkingHours)} of 8 hours completed
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={handleBreak}
                  variant={currentState === 'break' ? 'default' : 'outline'}
                  size="sm"
                    disabled={currentState === 'lunch' || isBreakLoading}
                    className={`
                      h-12 text-sm font-medium transition-all duration-300 transform hover:scale-105 hover:shadow-lg
                      ${currentState === 'break' 
                        ? 'bg-orange-600 hover:bg-orange-700 text-white border-orange-600' 
                        : currentState === 'lunch'
                        ? 'opacity-50 cursor-not-allowed border-gray-300 text-gray-400 dark:border-gray-600 dark:text-gray-500'
                        : 'border-orange-300 text-orange-700 hover:bg-orange-50 dark:text-orange-400 dark:border-orange-600 dark:hover:bg-orange-950'
                      }
                    `}
                >
                  {isBreakLoading ? (
                      <span className="flex items-center"><span className="animate-spin h-4 w-4 mr-2 border-2 border-orange-600 border-t-transparent rounded-full"></span>Processing...</span>
                    ) : (
                      <>
                        <Coffee className="h-4 w-4 mr-2" />
                        {currentState === 'break' ? 'Resume' : 'Break'}
                      </>
                    )}
                </Button>
                <Button
                  onClick={handleLunch}
                  variant={currentState === 'lunch' ? 'default' : 'outline'}
                  size="sm"
                    disabled={currentState === 'break' || isLunchLoading}
                    className={`
                      h-12 text-sm font-medium transition-all duration-300 transform hover:scale-105 hover:shadow-lg
                      ${currentState === 'lunch' 
                        ? 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600' 
                        : currentState === 'break'
                        ? 'opacity-50 cursor-not-allowed border-gray-300 text-gray-400 dark:border-gray-600 dark:text-gray-500'
                        : 'border-purple-300 text-purple-700 hover:bg-purple-50 dark:text-purple-400 dark:border-purple-600 dark:hover:bg-purple-950'
                      }
                    `}
                >
                  {isLunchLoading ? (
                      <span className="flex items-center"><span className="animate-spin h-4 w-4 mr-2 border-2 border-purple-600 border-t-transparent rounded-full"></span>Processing...</span>
                    ) : (
                      <>
                        <UtensilsCrossed className="h-4 w-4 mr-2" />
                        {currentState === 'lunch' ? 'Resume' : 'Lunch'}
                      </>
                    )}
                </Button>
                </div>

                {/* Check Out Button */}
                <Button
                  onClick={() => setShowCheckoutDialog(true)}
                  variant="destructive"
                  disabled={currentState === 'break' || currentState === 'lunch' || isCheckoutLoading}
                  className={`
                    w-full h-12 text-base font-semibold shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl
                    ${currentState === 'break' || currentState === 'lunch'
                      ? 'opacity-50 cursor-not-allowed bg-gray-400 hover:bg-gray-400 border-gray-400'
                      : 'bg-red-600 hover:bg-red-700 border-red-600'
                    }
                  `}
                >
                  {isCheckoutLoading ? (
                    <span className="flex items-center"><span className="animate-spin h-5 w-5 mr-2 border-2 border-white border-t-transparent rounded-full"></span>Checking out...</span>
                  ) : (
                    <>
                      <LogOut className={`h-5 w-5 mr-2 ${currentState === 'working' ? 'animate-pulse' : ''}`} />
                      Check Out & End Session
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Weekly Performance */}
            <Card className="shadow-lg flex flex-col">
              <CardHeader className="items-center pb-0">
                <CardTitle className="text-lg font-semibold text-foreground flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-primary" />
                  Weekly Performance
                </CardTitle>
                <CardDescription>Your productivity and efficiency over the past week</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 pb-0">
                {weeklyPerformanceData && weeklyPerformanceData.length > 0 ? (
                  <ChartContainer
                    config={weeklyPerformanceConfig}
                    className="mx-auto max-h-[250px] w-full"
                  >
                    <RechartsBarChart accessibilityLayer data={weeklyPerformanceData}>
                      <XAxis
                        dataKey="date"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                        tickFormatter={(value) => {
                          return new Date(value).toLocaleDateString("en-US", {
                            weekday: "short",
                          })
                        }}
                      />
                      <Bar
                        dataKey="productivity"
                        stackId="a"
                        fill="var(--color-productivity)"
                        radius={[0, 0, 4, 4]}
                      />
                      <Bar
                        dataKey="efficiency"
                        stackId="a"
                        fill="var(--color-efficiency)"
                        radius={[4, 4, 0, 0]}
                      />
                      <ChartTooltip
                        content={<ChartTooltipContent />}
                        cursor={false}
                        defaultIndex={1}
                      />
                    </RechartsBarChart>
                  </ChartContainer>
                ) : (
                  <NoDataAnimation
                    icon={BarChart}
                    message="No Performance Data"
                    subMessage="Start tracking your time to see weekly performance insights"
                  />
                )}
              </CardContent>
              {weeklyPerformanceData && weeklyPerformanceData.length > 0 && (
                <CardContent className="flex-col gap-2 text-sm">
                  <div className="flex items-center gap-2 leading-none font-medium text-foreground">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    Avg Productivity: 75% • Avg Efficiency: 69%
                  </div>
                </CardContent>
              )}
            </Card>
          </div>

          {/* Right Column - Activity & Tasks */}
          <div className="space-y-6">
            {/* Activity Feed */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-foreground flex items-center">
                  <Clock className="h-5 w-5 mr-2 text-muted-foreground" />
                  Activity Feed
                </CardTitle>
                <CardDescription>Recent activities and milestones</CardDescription>
              </CardHeader>
              <CardContent>
                {activityFeed && activityFeed.length > 0 ? (
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-3">
                      {activityFeed.map((activity, index) => (
                        <div key={index} className="flex items-start space-x-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className={`p-1 rounded-full ${
                            activity.type === 'completed' ? 'bg-green-100 dark:bg-green-900/20' :
                            activity.type === 'break' ? 'bg-orange-100 dark:bg-orange-900/20' : 'bg-blue-100 dark:bg-blue-900/20'
                          }`}>
                            <activity.icon className={`h-3 w-3 ${
                              activity.type === 'completed' ? 'text-green-600 dark:text-green-400' :
                              activity.type === 'break' ? 'text-orange-600 dark:text-orange-400' : 'text-blue-600 dark:text-blue-400'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">{activity.action}</p>
                            <p className="text-xs text-muted-foreground">{activity.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="h-[300px]">
                    <NoDataAnimation
                      icon={Activity}
                      message="No Recent Activity"
                      subMessage="Your recent activities will appear here as you work"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Task Status Overview */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-foreground flex items-center">
                  <Award className="h-5 w-5 mr-2 text-primary" />
                  Task Status Overview
                </CardTitle>
                <CardDescription>Your current task distribution</CardDescription>
              </CardHeader>
              <CardContent>
                {taskStatus && taskStatus.length > 0 ? (
                  <div className="space-y-4">
                    {taskStatus.map((task, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-foreground">{task.status}</span>
                          <span className={`text-sm font-bold text-${task.color}-600 dark:text-${task.color}-400`}>{task.count}</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className={`bg-${task.color}-500 h-2 rounded-full transition-all duration-300`}
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                      </div>
                    ))}
                    
                    <Separator />
                    
                    <div className="text-center">
                      <div className="text-3xl font-bold text-foreground leading-tight">{totalTasks}</div>
                      <div className="text-sm text-muted-foreground font-medium">Total Tasks</div>
                    </div>
                  </div>
                ) : (
                  <NoDataAnimation
                    icon={FileText}
                    message="No Tasks Available"
                    subMessage="Tasks will appear here once they are assigned to you"
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>

      </div>

      {/* Break Type Selection Dialog */}
      <Dialog open={showBreakTypeDialog} onOpenChange={setShowBreakTypeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Coffee className="h-5 w-5 text-orange-600" />
              Select Break Type
            </DialogTitle>
            <DialogDescription>
              Choose the type of break you're taking to help track your time more accurately.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-4">
            {breakTypeOptions.map((option, index) => (
              <Button
                key={index}
                variant="outline"
                className={`h-auto p-4 flex flex-col items-center gap-2 border-2 transition-all duration-200 hover:scale-105 ${option.color}`}
                onClick={() => handleBreakTypeSelection(option.type)}
              >
                <option.icon className="h-6 w-6" />
                <div className="text-center">
                  <div className="font-semibold text-sm">{option.type}</div>
                  <div className="text-xs opacity-75">{option.description}</div>
          </div>
              </Button>
            ))}
        </div>
          <div className="flex justify-end">
            <Button 
              variant="ghost" 
              onClick={() => setShowBreakTypeDialog(false)}
              className="text-muted-foreground"
            >
              Cancel
            </Button>
      </div>
        </DialogContent>
      </Dialog>

      {/* Checkout Confirmation Dialog */}
      <AlertDialog open={showCheckoutDialog} onOpenChange={setShowCheckoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Checkout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to check out and end your work session? This action cannot be undone.
              <br />
              <br />
              <strong>Current Session Details:</strong>
              <br />
              • Total Working Time: {sessionService.formatDisplayTime(currentDisplayTime)}
              {currentSession && (
                <>
                  <br />
                  • Started at: {sessionService.formatDisplayTimeOnly(currentSession.checkInTime)}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                setShowCheckoutDialog(false);
                handleCheckOut();
              }}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Yes, Check Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}