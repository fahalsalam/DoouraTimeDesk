import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { AdminTask } from '@/types/adminTask';
import { Clock, Play, Pause, Target, TrendingUp, Calendar } from 'lucide-react';

interface TimeAnalyticsProps {
  tasks: AdminTask[];
  selectedTask?: AdminTask;
  onStartTimer?: (taskId: string) => void;
  onStopTimer?: (taskId: string) => void;
}

export const TimeAnalytics: React.FC<TimeAnalyticsProps> = ({
  tasks,
  selectedTask,
  onStartTimer,
  onStopTimer
}) => {
  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    return `${hours}h ${mins}m`;
  };

  const formatDecimalHours = (minutes: number): string => {
    return `${(minutes / 60).toFixed(1)}h`;
  };

  const calculateOverallStats = () => {
    const totalTasks = tasks.length;
    const totalTimeSpent = tasks.reduce((sum, task) => sum + task.timeAnalytics.totalTimeSpent, 0);
    const totalEstimated = tasks.reduce((sum, task) => sum + (task.estimatedHours ? task.estimatedHours * 60 : 0), 0);
    const completedTasks = tasks.filter(task => task.status === 'completed');
    const activeTasks = tasks.filter(task => task.timeAnalytics.isActive);
    
    const avgEfficiency = tasks
      .filter(task => task.timeAnalytics.timeEfficiency !== null)
      .reduce((sum, task, _, arr) => sum + (task.timeAnalytics.timeEfficiency! / arr.length), 0);

    return {
      totalTasks,
      totalTimeSpent,
      totalEstimated,
      completedTasks: completedTasks.length,
      activeTasks: activeTasks.length,
      avgEfficiency: avgEfficiency || 0,
      completionRate: totalTasks > 0 ? (completedTasks.length / totalTasks) * 100 : 0
    };
  };

  const getTasksByTimeSpent = () => {
    return [...tasks]
      .sort((a, b) => b.timeAnalytics.totalTimeSpent - a.timeAnalytics.totalTimeSpent)
      .slice(0, 5);
  };

  const getTasksByEfficiency = () => {
    return [...tasks]
      .filter(task => task.timeAnalytics.timeEfficiency !== null)
      .sort((a, b) => (b.timeAnalytics.timeEfficiency || 0) - (a.timeAnalytics.timeEfficiency || 0))
      .slice(0, 5);
  };

  const overallStats = calculateOverallStats();
  const topTimeSpenders = getTasksByTimeSpent();
  const topEfficient = getTasksByEfficiency();

  if (selectedTask) {
    // Individual task analytics view
    const analytics = selectedTask.timeAnalytics;
    const estimatedMinutes = selectedTask.estimatedHours ? selectedTask.estimatedHours * 60 : 0;
    const efficiency = analytics.timeEfficiency || 0;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Task Time Analysis</h3>
          <div className="flex items-center gap-2">
            {analytics.isActive ? (
              <Button
                onClick={() => onStopTimer?.(selectedTask.id)}
                variant="destructive"
                size="sm"
                className="flex items-center gap-2"
              >
                <Pause className="h-4 w-4" />
                Stop Timer
              </Button>
            ) : (
              <Button
                onClick={() => onStartTimer?.(selectedTask.id)}
                variant="default"
                size="sm"
                className="flex items-center gap-2"
              >
                <Play className="h-4 w-4" />
                Start Timer
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatTime(analytics.totalTimeSpent)}</div>
              <p className="text-xs text-muted-foreground">
                Across {analytics.totalSessions} sessions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Estimated vs Actual</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {estimatedMinutes > 0 ? `${efficiency.toFixed(0)}%` : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">
                {estimatedMinutes > 0 ? (
                  `${formatTime(estimatedMinutes)} estimated`
                ) : 'No estimate set'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Week</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatTime(analytics.timeThisWeek)}</div>
              <p className="text-xs text-muted-foreground">
                Today: {formatTime(analytics.timeToday)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Session</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatTime(analytics.averageSessionDuration)}</div>
              <p className="text-xs text-muted-foreground">
                {analytics.isActive ? (
                  <Badge variant="secondary" className="text-xs">Active Now</Badge>
                ) : analytics.lastActivity ? (
                  `Last: ${new Date(analytics.lastActivity).toLocaleDateString()}`
                ) : 'No activity'}
              </p>
            </CardContent>
          </Card>
        </div>

        {estimatedMinutes > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Progress vs Estimate</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Time Progress</span>
                  <span>{formatTime(analytics.totalTimeSpent)} / {formatTime(estimatedMinutes)}</span>
                </div>
                <Progress 
                  value={Math.min((analytics.totalTimeSpent / estimatedMinutes) * 100, 100)} 
                  className="h-2"
                />
              </div>
              <div className="text-sm text-muted-foreground">
                {analytics.totalTimeSpent > estimatedMinutes ? (
                  <span className="text-orange-600">
                    ⚠️ Over estimate by {formatTime(analytics.totalTimeSpent - estimatedMinutes)}
                  </span>
                ) : (
                  <span className="text-green-600">
                    ✓ Within estimate ({formatTime(estimatedMinutes - analytics.totalTimeSpent)} remaining)
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {selectedTask.timeEntries.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Time Entries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {selectedTask.timeEntries
                  .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
                  .slice(0, 5)
                  .map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">
                          {new Date(entry.startTime).toLocaleDateString()} 
                          {entry.endTime && ` - ${formatTime(entry.duration)}`}
                        </p>
                        {entry.description && (
                          <p className="text-xs text-muted-foreground">{entry.description}</p>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {entry.endTime ? (
                          formatDecimalHours(entry.duration)
                        ) : (
                          <Badge variant="secondary">Running</Badge>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Overall analytics view
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Time Analytics Overview</h3>
      
      {/* Overall Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Time Logged</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDecimalHours(overallStats.totalTimeSpent)}</div>
            <p className="text-xs text-muted-foreground">
              Across {overallStats.totalTasks} tasks
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.completionRate.toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground">
              {overallStats.completedTasks} of {overallStats.totalTasks} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tracking</CardTitle>
            <Play className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.activeTasks}</div>
            <p className="text-xs text-muted-foreground">
              Currently tracking time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Efficiency</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.avgEfficiency.toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground">
              Estimate vs actual
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Time Spenders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Time Consumers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topTimeSpenders.map((task, index) => (
                <div key={task.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-sm truncate max-w-[200px]">{task.title}</p>
                      <p className="text-xs text-muted-foreground">{task.assigneeName || 'Unassigned'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">{formatDecimalHours(task.timeAnalytics.totalTimeSpent)}</p>
                    <p className="text-xs text-muted-foreground">{task.timeAnalytics.totalSessions} sessions</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Most Efficient Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topEfficient.map((task, index) => (
                <div key={task.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-sm truncate max-w-[200px]">{task.title}</p>
                      <p className="text-xs text-muted-foreground">{task.assigneeName || 'Unassigned'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">{task.timeAnalytics.timeEfficiency?.toFixed(0)}%</p>
                    <p className="text-xs text-muted-foreground">efficiency</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TimeAnalytics;