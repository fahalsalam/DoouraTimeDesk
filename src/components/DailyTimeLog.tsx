import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Clock, Coffee, UtensilsCrossed, CheckCircle, AlertCircle, Timer, Calendar } from 'lucide-react';
import { DailyTimeLog } from '@/types/session';
import { sessionService } from '@/services/sessionService';

interface DailyTimeLogProps {
  dailyLog: DailyTimeLog;
  className?: string;
}

export default function DailyTimeLogComponent({ dailyLog, className = '' }: DailyTimeLogProps) {
  const formatTime = (hours: number) => {
    if (hours === 0) return '0h 0m';
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours}h ${minutes}m`;
  };

  const getStatusVariant = () => {
    switch (dailyLog.status) {
      case 'complete':
        return 'success';
      case 'incomplete':
        return 'warning';
      case 'overtime':
        return 'info';
      default:
        return 'secondary';
    }
  };

  const getStatusIcon = () => {
    switch (dailyLog.status) {
      case 'complete':
        return <CheckCircle className="h-4 w-4" />;
      case 'incomplete':
        return <AlertCircle className="h-4 w-4" />;
      case 'overtime':
        return <Timer className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusText = () => {
    switch (dailyLog.status) {
      case 'complete':
        return 'Complete';
      case 'incomplete':
        return 'Incomplete';
      case 'overtime':
        return 'Overtime';
      default:
        return 'Unknown';
    }
  };

  return (
    <Card className={`shadow-sm border-0 bg-white/80 backdrop-blur-sm ${className}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-xl font-semibold text-gray-900">
                Daily Time Log
              </CardTitle>
              <CardDescription className="text-sm text-gray-600">
                {sessionService.formatDisplayDate(new Date(dailyLog.date))}
              </CardDescription>
            </div>
          </div>
          <Badge variant={getStatusVariant()} className="flex items-center space-x-1">
            {getStatusIcon()}
            <span>{getStatusText()}</span>
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Time Summary Grid */}
        <div className="grid grid-cols-3 gap-4">
          {/* Working Time */}
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-3">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-blue-900 mb-1">
                {formatTime(dailyLog.totalWorkingHours)}
              </div>
              <div className="text-sm text-blue-700 font-medium">Working Time</div>
            </CardContent>
          </Card>

          {/* Break Time */}
          <Card className="border-orange-200 bg-orange-50/50">
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-3">
                <div className="p-2 bg-orange-100 rounded-full">
                  <Coffee className="h-6 w-6 text-orange-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-orange-900 mb-1">
                {formatTime(dailyLog.totalBreakHours)}
              </div>
              <div className="text-sm text-orange-700 font-medium">Break Time</div>
            </CardContent>
          </Card>

          {/* Lunch Time */}
          <Card className="border-purple-200 bg-purple-50/50">
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-3">
                <div className="p-2 bg-purple-100 rounded-full">
                  <UtensilsCrossed className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-purple-900 mb-1">
                {formatTime(dailyLog.totalLunchHours)}
              </div>
              <div className="text-sm text-purple-700 font-medium">Lunch Time</div>
            </CardContent>
          </Card>
        </div>

        <Separator />

        {/* Session Details */}
        {dailyLog.sessions.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <h4 className="text-lg font-semibold text-gray-900">Session Details</h4>
              <Badge variant="secondary">{dailyLog.sessions.length} Session{dailyLog.sessions.length !== 1 ? 's' : ''}</Badge>
            </div>
            
            {dailyLog.sessions.map((session, index) => (
              <Card key={session.id} className="bg-gray-50/50 border-gray-200">
                <CardContent className="p-4">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">Session {index + 1}</Badge>
                      {session.isActive && (
                        <Badge variant="success" className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          <span>Active</span>
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      {sessionService.formatDisplayTimeOnly(session.checkInTime)}
                      {session.checkOutTime && ` - ${sessionService.formatDisplayTimeOnly(session.checkOutTime)}`}
                      {!session.checkOutTime && ' - Active'}
                    </div>
                  </div>
                  
                  {/* Break Sessions */}
                  {session.breaks.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Coffee className="h-4 w-4 text-orange-600" />
                        <span className="text-sm font-medium text-gray-700">
                          Breaks ({session.breaks.length})
                        </span>
                      </div>
                      <div className="ml-6 space-y-1">
                        {session.breaks.map((breakSession, breakIndex) => (
                          <div key={breakSession.id} className="flex justify-between items-center text-xs text-gray-600">
                            <span>Break {breakIndex + 1}:</span>
                            <div className="flex items-center space-x-2">
                              <span>
                                {sessionService.formatDisplayTimeOnly(breakSession.startTime)} - {breakSession.endTime ? sessionService.formatDisplayTimeOnly(breakSession.endTime) : 'Active'}
                              </span>
                              {breakSession.duration && (
                                <Badge variant="outline" className="text-xs">
                                  {sessionService.formatDisplayTime(breakSession.duration)}
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Lunch Sessions */}
                  {session.lunches.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <UtensilsCrossed className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-medium text-gray-700">
                          Lunch ({session.lunches.length})
                        </span>
                      </div>
                      <div className="ml-6 space-y-1">
                        {session.lunches.map((lunchSession, lunchIndex) => (
                          <div key={lunchSession.id} className="flex justify-between items-center text-xs text-gray-600">
                            <span>Lunch {lunchIndex + 1}:</span>
                            <div className="flex items-center space-x-2">
                              <span>
                                {sessionService.formatDisplayTimeOnly(lunchSession.startTime)} - {lunchSession.endTime ? sessionService.formatDisplayTimeOnly(lunchSession.endTime) : 'Active'}
                              </span>
                              {lunchSession.duration && (
                                <Badge variant="outline" className="text-xs">
                                  {sessionService.formatDisplayTime(lunchSession.duration)}
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Separator />

        {/* Progress Bar */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Daily Progress</span>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">{dailyLog.totalWorkingHours.toFixed(1)}h / 8h</span>
              <Badge variant="outline" className="text-xs">
                {Math.round((dailyLog.totalWorkingHours / 8) * 100)}%
              </Badge>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ease-out ${
                dailyLog.status === 'complete' ? 'bg-green-500' :
                dailyLog.status === 'overtime' ? 'bg-blue-500' :
                'bg-orange-500'
              }`}
              style={{ width: `${Math.min(100, (dailyLog.totalWorkingHours / 8) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>0h</span>
            <span>8h target</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}