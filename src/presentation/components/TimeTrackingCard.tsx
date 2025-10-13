import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Play, Pause, Square, Coffee, Utensils } from 'lucide-react';
import { useTimeTracking } from '../hooks/useTimeTracking';

export function TimeTrackingCard() {
  const {
    currentSession,
    isLoading,
    canStartSession,
    canEndSession,
    canStartBreak,
    canEndBreak,
    canStartLunch,
    canEndLunch,
    sessionDuration,
    formattedDuration,
    sessionStatus,
    startSession,
    endSession,
    startBreak,
    endBreak,
    startLunch,
    endLunch
  } = useTimeTracking();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Time Tracking
          </CardTitle>
          <CardDescription>Loading session data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Time Tracking
        </CardTitle>
        <CardDescription>
          {currentSession ? `Session started at ${new Date(currentSession.startTime).toLocaleTimeString()}` : 'No active session'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentSession ? (
          <div className="space-y-4">
            {/* Session Status */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Status:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                sessionStatus === 'Active' ? 'bg-green-100 text-green-800' :
                sessionStatus === 'Paused' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {sessionStatus}
              </span>
            </div>

            {/* Duration */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Duration:</span>
              <span className="text-lg font-bold text-blue-600">{formattedDuration}</span>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2">
              {canStartBreak && (
                <Button 
                  onClick={startBreak}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Coffee className="h-4 w-4" />
                  Start Break
                </Button>
              )}

              {canEndBreak && (
                <Button 
                  onClick={endBreak}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Coffee className="h-4 w-4" />
                  End Break
                </Button>
              )}

              {canStartLunch && (
                <Button 
                  onClick={startLunch}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Utensils className="h-4 w-4" />
                  Start Lunch
                </Button>
              )}

              {canEndLunch && (
                <Button 
                  onClick={endLunch}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Utensils className="h-4 w-4" />
                  End Lunch
                </Button>
              )}
            </div>

            {/* End Session Button */}
            {canEndSession && (
              <Button 
                onClick={endSession}
                variant="destructive"
                className="w-full flex items-center gap-2"
              >
                <Square className="h-4 w-4" />
                End Session
              </Button>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No active session</p>
            {canStartSession && (
              <Button 
                onClick={startSession}
                className="flex items-center gap-2"
              >
                <Play className="h-4 w-4" />
                Start Work Session
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
