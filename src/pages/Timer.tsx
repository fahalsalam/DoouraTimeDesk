import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Clock, Coffee, UtensilsCrossed, LogOut, Timer as TimerIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { sessionService } from '@/services/sessionService';
import { WorkSession, DailyTimeLog } from '@/types/session';
import DailyTimeLogComponent from '@/components/DailyTimeLog';

interface TimerProps {
  onCheckOut: () => void;
  onLogout: () => void;
}

export default function Timer({ onCheckOut, onLogout }: TimerProps) {
  const [currentSession, setCurrentSession] = useState<WorkSession | null>(null);
  const [currentState, setCurrentState] = useState<'working' | 'break' | 'lunch'>('working');
  const [currentDisplayTime, setCurrentDisplayTime] = useState(0);
  const [currentBreakTime, setCurrentBreakTime] = useState(0);
  const [dailyLog, setDailyLog] = useState<DailyTimeLog | null>(null);
  const [showCheckoutDialog, setShowCheckoutDialog] = useState(false);

  // Initialize session and update timers
  useEffect(() => {
    // Load existing session or create new one
    let session = sessionService.getCurrentSession();
    if (!session) {
      // Create new session for demo
      session = sessionService.startSession('demo_employee');
    }
    
    setCurrentSession(session);
    setCurrentState(sessionService.getCurrentState());
    updateDailyLog();

    // Set up event listeners
    const handleSessionEvent = () => {
      setCurrentSession(sessionService.getCurrentSession());
      setCurrentState(sessionService.getCurrentState());
      updateDailyLog();
    };

    sessionService.addEventListener(handleSessionEvent);

    return () => {
      sessionService.removeEventListener(handleSessionEvent);
    };
  }, []);

  // Update timers every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDisplayTime(sessionService.getCurrentWorkingTime());
      setCurrentBreakTime(sessionService.getCurrentBreakTime());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const updateDailyLog = () => {
    setDailyLog(sessionService.getDailyTimeLog());
  };

  const formatTime = (milliseconds: number) => {
    return sessionService.formatDisplayTime(milliseconds);
  };

  const handleBreak = () => {
    if (currentState === 'working') {
      // Starting break
      sessionService.startBreak('break');
    } else if (currentState === 'break') {
      // Resume from break
      sessionService.endBreak('break');
    }
  };

  const handleLunch = () => {
    if (currentState === 'working') {
      // Starting lunch
      sessionService.startBreak('lunch');
    } else if (currentState === 'lunch') {
      // Resume from lunch
      sessionService.endBreak('lunch');
    }
  };

  const handleCheckOut = () => {
    const completedSession = sessionService.endSession();
    if (completedSession) {
      console.log('Session completed:', completedSession);
      // Here you would typically send the session data to your API
      // sendSessionToAPI(completedSession);
    }
    onCheckOut();
  };

  const getStateColor = () => {
    switch (currentState) {
      case 'working': return 'from-blue-50 to-blue-100';
      case 'break': return 'from-orange-50 to-orange-100';
      case 'lunch': return 'from-purple-50 to-purple-100';
      default: return 'from-gray-50 to-gray-100';
    }
  };

  const getStateIcon = () => {
    switch (currentState) {
      case 'working': return <Clock className="h-8 w-8 text-blue-600" />;
      case 'break': return <Coffee className="h-8 w-8 text-orange-600" />;
      case 'lunch': return <UtensilsCrossed className="h-8 w-8 text-purple-600" />;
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

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getStateColor()} p-4`}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Main Timer Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center space-y-6 pb-8">
              <div className="flex justify-center">
                <div className={`p-4 rounded-full shadow-lg ${
                  currentState === 'working' ? 'bg-blue-100 border-4 border-blue-200' :
                  currentState === 'break' ? 'bg-orange-100 border-4 border-orange-200' : 
                  'bg-purple-100 border-4 border-purple-200'
                }`}>
                  {getStateIcon()}
                </div>
              </div>
              <div className="space-y-2">
                <CardTitle className="text-3xl font-bold text-gray-900">
                  {getStateTitle()}
                </CardTitle>
                <CardDescription className="text-lg text-gray-600">
                  {getStateDescription()}
                </CardDescription>
              </div>
              {currentSession && (
                <div className="flex justify-center">
                  <Badge 
                    variant="outline" 
                    className="flex items-center space-x-2 px-4 py-2"
                  >
                    <TimerIcon className="h-4 w-4" />
                    <span>
                      Started at {sessionService.formatDisplayTimeOnly(currentSession.checkInTime)}
                    </span>
                  </Badge>
                </div>
              )}
            </CardHeader>
            
            <CardContent className="space-y-8">
              {/* Timer Display */}
              <div className="text-center space-y-4">
                <div className={`text-7xl font-mono font-bold mb-4 ${
                  currentState === 'working' ? 'text-blue-600' :
                  currentState === 'break' ? 'text-orange-600' : 'text-purple-600'
                }`}>
                  {currentState === 'working' ? 
                    formatTime(currentDisplayTime) : 
                    formatTime(currentBreakTime)
                  }
                </div>
                <div className="flex justify-center">
                  <Badge 
                    variant={currentState === 'working' ? 'default' : currentState === 'break' ? 'destructive' : 'secondary'}
                    className="px-4 py-2 text-base"
                  >
                    {currentState === 'working' && 'Working Time'}
                    {currentState === 'break' && 'Break Time'}
                    {currentState === 'lunch' && 'Lunch Time'}
                  </Badge>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="grid grid-cols-2 gap-6">
                {/* Break Button */}
                <Button
                  onClick={handleBreak}
                  variant={currentState === 'break' ? 'default' : 'outline'}
                  size="lg"
                  className={`h-16 text-lg font-semibold transition-all duration-200 ${
                    currentState === 'break' 
                      ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-lg' 
                      : 'border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300'
                  }`}
                >
                  <Coffee className="h-6 w-6 mr-3" />
                  {currentState === 'break' ? 'Resume Work' : 'Take Break'}
                </Button>

                {/* Lunch Button */}
                <Button
                  onClick={handleLunch}
                  variant={currentState === 'lunch' ? 'default' : 'outline'}
                  size="lg"
                  className={`h-16 text-lg font-semibold transition-all duration-200 ${
                    currentState === 'lunch' 
                      ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg' 
                      : 'border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300'
                  }`}
                >
                  <UtensilsCrossed className="h-6 w-6 mr-3" />
                  {currentState === 'lunch' ? 'Resume Work' : 'Take Lunch'}
                </Button>
              </div>

              {/* Action Buttons */}
              <div className="space-y-4">
                <Button
                  onClick={() => setShowCheckoutDialog(true)}
                  size="lg"
                  className="w-full bg-red-600 hover:bg-red-700 text-white h-14 text-lg font-semibold shadow-lg"
                >
                  <LogOut className="h-6 w-6 mr-3" />
                  Check Out & End Session
                </Button>

                <Button
                  onClick={onLogout}
                  variant="ghost"
                  className="w-full h-12 text-gray-600 hover:text-gray-800"
                >
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Daily Time Log Summary */}
        {dailyLog && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <DailyTimeLogComponent dailyLog={dailyLog} />
          </motion.div>
        )}
      </div>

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