/// <reference path="../types/electron.d.ts" />
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Calendar, MapPin, CheckCircle } from 'lucide-react';
import { sessionService } from '@/services/sessionService';
import { apiService, WorkSessionStartRequest, ApiError } from '@/services/api';

interface CheckInFormProps {
  onCheckIn?: () => void;
  onLogout?: () => void;
}

export function CheckInForm({ onCheckIn, onLogout }: CheckInFormProps) {
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  const handleCheckIn = async () => {
    setIsCheckingIn(true);
    
    try {
      // Get employee information
      const employeeName = sessionService.getEmployeeName();
      const userId = apiService.getCurrentUserId();
      
      if (!userId) {
        throw new ApiError('User data not found. Please login again.');
      }

      // Prepare API request
      const checkInTime = new Date().toISOString();
      const workSessionRequest: WorkSessionStartRequest = {
        userId: userId,
        checkInTime: checkInTime
      };

      // Call API to start work session
      const apiResponse = await apiService.startWorkSession(workSessionRequest);
      
      // Start local session for UI state management
      const session = sessionService.startSession();
      
      // Store API session ID for later use
      sessionService.setApiSessionId(apiResponse.data.sessionId);
      
      // Set checked-in state in Electron main process to disable close button
      if (window.electronAPI?.setCheckedIn) {
        await window.electronAPI.setCheckedIn();
        console.log('✅ [CHECKIN] Close button disabled - user is checked in');
      }
      
      // Note: Auto-sync is handled by Dashboard component, no need to call here
      // But we can test the API call with the new sessionId
      try {
        const currentSessionResponse = await apiService.getCurrentSession(undefined, apiResponse.data.sessionId);
        if (currentSessionResponse.success) {
          console.log('✅ [CHECKIN] Verified session with API:', currentSessionResponse.data);
        }
      } catch (syncError) {
        console.error('❌ [CHECKIN] Session verification failed:', syncError);
      }
      
      // Success toast with employee info and API response
      toast.success('Check-In Successful', {
        description: `Welcome ${employeeName}! Work session started at ${sessionService.formatDisplayTimeOnly(session.checkInTime)}`,
        action: {
          label: 'Continue',
          onClick: () => onCheckIn?.(),
        },
      });

      // Call success callback after a short delay
      setTimeout(() => {
        onCheckIn?.();
      }, 1500);
    } catch (error) {
      console.error('Check-in failed:', error);
      
      let errorMessage = 'Unable to start work session. Please try again.';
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
      
      toast.error('Check-In Failed', {
        description: fullErrorMessage,
      });
    } finally {
      setIsCheckingIn(false);
    }
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return (
    <Card className="border-0 shadow-none">
      <CardHeader className="space-y-1 pb-6">
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Ready to Start?
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Click below to check in and begin tracking your time
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Current Date and Time */}
        <div className="bg-muted/50 rounded-lg p-6 space-y-4">
          <div className="flex items-center space-x-3 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{currentDate}</span>
          </div>
          <div className="flex items-center space-x-3 text-2xl font-mono font-semibold text-foreground">
            <Clock className="h-6 w-6 text-green-600" />
            <span>{currentTime}</span>
          </div>
          <div className="flex items-center space-x-3 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>Office Location</span>
          </div>
        </div>

        {/* Check In Button */}
        <Button
          onClick={handleCheckIn}
          disabled={isCheckingIn}
          className="w-full h-12 bg-green-600 hover:bg-green-700 text-white text-lg font-semibold"
        >
          {isCheckingIn ? (
            <>
              <div className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Checking in...
            </>
          ) : (
            <>
              <Clock className="mr-3 h-5 w-5" />
              Check In & Start Work
            </>
          )}
        </Button>

        {/* Additional Info */}
        <div className="text-center text-sm text-muted-foreground space-y-2">
          <p>Your work session will begin immediately after check-in</p>
          <p className="text-xs">
            Standard work hours: 9:00 AM - 6:00 PM
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
