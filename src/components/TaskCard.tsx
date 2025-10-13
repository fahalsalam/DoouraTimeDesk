import React, { useState, useEffect } from 'react';
import { Task, TaskStatus } from '@/types/task';
import { TaskTimerService } from '@/services/taskTimerService';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Play, Pause, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useDialogContext } from '@/contexts/DialogContext';
import { formatTaskTitle } from '@/lib/titleUtils';

interface TaskCardProps {
  task: Task;
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  currentUserId: string;
  currentUserName: string;
}

const statusColors: Record<TaskStatus, string> = {
  'backlog': 'bg-gray-100 text-gray-800',
  'in-progress': 'bg-blue-100 text-blue-800',
  'review': 'bg-yellow-100 text-yellow-800',
  'done': 'bg-green-100 text-green-800'
};

const priorityColors: Record<string, string> = {
  'low': 'bg-gray-100 text-gray-600',
  'medium': 'bg-blue-100 text-blue-600',
  'high': 'bg-orange-100 text-orange-600',
  'urgent': 'bg-red-100 text-red-600'
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onTaskClick,
  onStatusChange,
  currentUserId,
  currentUserName
}) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [forceUpdate, setForceUpdate] = useState(0);
  const [showReasonDialog, setShowReasonDialog] = useState(false);
  const [stopReason, setStopReason] = useState('');
  const timerService = TaskTimerService.getInstance();
  const { setAnyDialogOpen } = useDialogContext();

  // Clear corrupted data on component mount if needed
  useEffect(() => {
    try {
      // Try to get total time spent to check for corruption
      timerService.getTotalTimeSpent(task.id);
    } catch (error) {
      console.error('Corrupted timer data detected, clearing...', error);
      timerService.clearCorruptedData();
    }
  }, [task.id, timerService]);

  // Update elapsed time every second if timer is running
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    console.log('TaskCard Timer useEffect - task.id:', task.id, 'isActive:', timerService.isTimerActive(task.id));

    // Always set up interval for real-time updates
    interval = setInterval(() => {
      if (timerService.isTimerActive(task.id)) {
        const elapsed = timerService.getElapsedTime(task.id);
        console.log('TaskCard Timer tick - elapsed:', elapsed, 'formatted:', timerService.formatLiveDuration(elapsed));
        setElapsedTime(elapsed);
      } else {
        setElapsedTime(0);
      }
    }, 1000);
    
    // Set initial elapsed time
    if (timerService.isTimerActive(task.id)) {
      const initialElapsed = timerService.getElapsedTime(task.id);
      setElapsedTime(initialElapsed);
    } else {
      setElapsedTime(0);
    }

    return () => {
      if (interval) {
        console.log('TaskCard Clearing timer interval for task:', task.id);
        clearInterval(interval);
      }
    };
  }, [task.id, timerService, forceUpdate]);

  const handleTimerToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    console.log('TaskCard Timer toggle for task:', task.id);
    console.log('TaskCard Current timer active:', timerService.isTimerActive(task.id));
    
    if (timerService.isTimerActive(task.id)) {
      // Show reason dialog when stopping timer
      setShowReasonDialog(true);
      setAnyDialogOpen(true);
    } else {
      console.log('TaskCard Starting timer...');
      const success = timerService.startTimer(task.id, currentUserId, currentUserName);
      console.log('TaskCard Start timer success:', success);
      
      if (success) {
        const existingDuration = timerService.getTotalTimeSpent(task.id);
        if (existingDuration > 0) {
          toast.success('Timer Resumed', {
            description: `"${task.title}" timer resumed from ${timerService.formatDuration(existingDuration)}`,
            duration: 3000,
          });
        } else {
          toast.success('Timer Started', {
            description: `"${task.title}" timer started`,
            duration: 3000,
          });
        }
      } else {
        toast.error('Failed to Start Timer', {
          description: 'Could not start the timer. Please try again.',
          duration: 3000,
        });
      }
      
      // Force re-render to update timer state
      setElapsedTime(0);
      setForceUpdate(prev => prev + 1);
    }
  };

  const handleStopTimer = () => {
    // Validate that reason is provided
    if (!stopReason.trim()) {
      toast.error('Reason Required', {
        description: 'Please provide a reason for stopping the timer.',
        duration: 3000,
      });
      return;
    }

    console.log('TaskCard Stopping timer with reason:', stopReason);
    
    // Close dialog first to prevent any state conflicts
    setShowReasonDialog(false);
    setAnyDialogOpen(false);
    const reasonToSave = stopReason;
    setStopReason('');
    
    const success = timerService.stopTimer(task.id, currentUserId, currentUserName);
    console.log('TaskCard Stop timer success:', success);
    
    if (success) {
      const totalTime = timerService.getTotalTimeSpent(task.id);
      toast.success('Timer Paused', {
        description: `"${task.title}" timer paused. Total time: ${timerService.formatDuration(totalTime)}`,
        duration: 3000,
      });
      
      // Log the stop reason for tracking
      console.log(`Timer stopped for task "${task.title}" with reason: ${reasonToSave}`);
      // Here you could save the reason to a database or analytics service
    } else {
      toast.error('Failed to Pause Timer', {
        description: 'Could not pause the timer. Please try again.',
        duration: 3000,
      });
    }
    
    // Force re-render to update timer state
    setElapsedTime(0);
    setForceUpdate(prev => prev + 1);
  };

  const handleCancelStop = () => {
    setShowReasonDialog(false);
    setAnyDialogOpen(false);
    setStopReason('');
  };

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onTaskClick(task);
  };

  const isTimerActive = timerService.isTimerActive(task.id);
  const totalTimeSpent = timerService.getTotalTimeSpent(task.id);

  console.log('TaskCard rendering for task:', task.title);
  console.log('TaskCard Timer state - isActive:', isTimerActive, 'totalTime:', totalTimeSpent, 'elapsed:', elapsedTime);
  console.log('TaskCard Timer display - should show:', isTimerActive ? timerService.formatLiveDuration(elapsedTime) : timerService.formatDuration(totalTimeSpent));
  
  // Debug: Show accumulated time
  const timer = timerService['activeTimers'].get(task.id);
  if (timer) {
    console.log('TaskCard Timer details - accumulated duration:', timer.duration, 'current session start:', timer.startTime);
  }

  return (
    <>
    <Card 
      className="cursor-pointer hover:shadow-md transition-shadow duration-200 rounded-xl shadow-sm"
      onClick={handleCardClick}
    >
      <CardContent className="p-4">
        {/* Header with title and priority */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-sm leading-tight line-clamp-2 flex-1 mr-2">
            {formatTaskTitle(task.title)}
          </h3>
          <Badge 
            variant="secondary" 
            className={cn("text-xs", priorityColors[task.priority])}
          >
            {task.priority}
          </Badge>
        </div>

        {/* Description */}
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>

        {/* Status badge */}
        <div className="flex items-center justify-between mb-3">
          <Badge 
            variant="secondary" 
            className={cn("text-xs", statusColors[task.status])}
          >
            {task.status.replace('-', ' ')}
          </Badge>
        </div>

        {/* Assignee and timer section */}
        <div className="flex items-center justify-between">
          {/* Assignee */}
          <div className="flex items-center space-x-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={task.assignee.avatar} />
              <AvatarFallback className="text-xs">
                {task.assignee.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-gray-600 truncate max-w-20">
              {task.assignee.name}
            </span>
          </div>

          {/* Timer section */}
          <div className="flex items-center space-x-2">
            {/* Timer button */}
            <Button
              size="sm"
              variant="ghost"
              className={cn(
                "h-6 w-6 p-0 rounded-full",
                isTimerActive 
                  ? "text-red-600 hover:text-red-700 hover:bg-red-50" 
                  : "text-green-600 hover:text-green-700 hover:bg-green-50"
              )}
              onClick={handleTimerToggle}
            >
              {isTimerActive ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
            </Button>

            {/* Time display */}
            <div className="flex items-center space-x-1 text-xs text-gray-500">
              <Clock className="h-3 w-3" />
              {isTimerActive ? (
                <span className="font-mono text-green-600">
                  {timerService.formatLiveDuration(elapsedTime)}
                </span>
              ) : (
                <span>
                  {timerService.formatDuration(totalTimeSpent)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Due date if exists */}
        {task.dueDate && (
          <div className="mt-2 text-xs text-gray-500">
            Due: {task.dueDate.toLocaleDateString()}
          </div>
        )}
      </CardContent>
    </Card>

    {/* Timer Stop Reason Dialog */}
    <AlertDialog open={showReasonDialog} onOpenChange={(open) => {
      if (!open) {
        handleCancelStop();
      }
    }}>
      <AlertDialogContent 
        className="max-w-md"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>Why are you stopping the timer?</AlertDialogTitle>
          <AlertDialogDescription>
            Please provide a reason for stopping the timer on "{task.title}". This helps track productivity patterns and interruptions.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="stop-reason">Reason <span className="text-red-500">*</span></Label>
            <Textarea
              id="stop-reason"
              placeholder="Enter your reason here..."
              value={stopReason}
              onChange={(e) => setStopReason(e.target.value)}
              className={`mt-2 ${!stopReason.trim() ? 'border-red-300 focus:border-red-500' : ''}`}
              rows={3}
              autoFocus
              required
            />
            {!stopReason.trim() && (
              <p className="text-sm text-red-500 mt-1">Reason is required to stop the timer.</p>
            )}
          </div>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel 
            onClick={(e) => {
              e.preventDefault();
              handleCancelStop();
            }}
            type="button"
          >
            Continue Timer
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={(e) => {
              e.preventDefault();
              handleStopTimer();
            }} 
            className={`${stopReason.trim() ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-400 cursor-not-allowed'}`}
            disabled={!stopReason.trim()}
            type="button"
          >
            Stop Timer
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
};
