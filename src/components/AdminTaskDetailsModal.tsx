import React, { useState, useMemo } from 'react';
import { AdminTask } from '@/types/adminTask';
import { Button } from '@/components/ui/button';
import { 
  Calendar, Clock, User, FileText, Download, Upload, MoreVertical, Edit3, Trash2, Share2, 
  Flag, MessageSquare, Paperclip, X, TrendingUp, TrendingDown, Activity, Target, 
  Award, Zap, AlertTriangle, CheckCircle2, BarChart3, PieChart, Timer, Users, 
  ArrowUpRight, ArrowDownRight, Star, Eye, EyeOff, Play, Pause, RotateCcw
} from 'lucide-react';
import {
  Dialog,
  DialogClose,
  DialogContent,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatTaskTitle } from '@/lib/titleUtils';

interface AdminTaskDetailsModalProps {
  task: AdminTask;
  onClose: () => void;
  onEditTask: (task: AdminTask) => void;
}

// Demo data for comments and attachments
const demoComments = [
  {
    id: '1',
    author: 'John Doe',
    authorAvatar: '/avatars/john.jpg',
    content: 'Great progress on this task! The authentication flow looks solid.',
    timestamp: new Date('2024-01-14T10:30:00'),
    isAdmin: true
  },
  {
    id: '2',
    author: 'Jane Smith',
    authorAvatar: '/avatars/jane.jpg',
    content: 'I\'ve reviewed the code and everything looks good. Ready for testing.',
    timestamp: new Date('2024-01-14T11:15:00'),
    isAdmin: false
  }
];

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case 'pending': return 'secondary';
    case 'in-progress': return 'default';
    case 'completed': return 'default';
    case 'on-hold': return 'secondary';
    case 'cancelled': return 'destructive';
    default: return 'default';
  }
};

const getPriorityBadgeVariant = (priority: string) => {
  switch (priority) {
    case 'urgent': return 'destructive';
    case 'high': return 'destructive';
    case 'medium': return 'secondary';
    case 'low': return 'outline';
    default: return 'secondary';
  }
};

const formatDate = (date: Date | null) => {
  if (!date) return 'Not set';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
};

// Enhanced analytics calculations
const calculateTaskAnalytics = (task: AdminTask) => {
  const now = new Date();
  const createdDate = new Date(task.createdAt);
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  
  // Time calculations
  const daysSinceCreated = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
  const daysUntilDue = dueDate ? Math.floor((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null;
  const isOverdue = dueDate && dueDate < now && task.status !== 'completed';
  
  // Progress calculations
  const estimatedMinutes = task.estimatedHours ? task.estimatedHours * 60 : null;
  const actualMinutes = task.timeAnalytics.totalTimeSpent;
  const progressPercentage = estimatedMinutes ? Math.min(100, (actualMinutes / estimatedMinutes) * 100) : 0;
  
  // Efficiency calculations
  const efficiency = task.timeAnalytics.timeEfficiency;
  const isEfficient = efficiency !== null && efficiency >= 80;
  const isOverTime = efficiency !== null && efficiency < 60;
  
  // Velocity calculations
  const avgDailyProgress = daysSinceCreated > 0 ? (actualMinutes / 60) / daysSinceCreated : 0;
  const estimatedDailyGoal = estimatedMinutes ? (estimatedMinutes / 60) / (daysUntilDue || daysSinceCreated || 1) : 0;
  
  // Status indicators
  const statusColor = {
    'pending': 'text-yellow-600 bg-yellow-50',
    'in-progress': 'text-blue-600 bg-blue-50',
    'completed': 'text-green-600 bg-green-50',
    'on-hold': 'text-orange-600 bg-orange-50',
    'cancelled': 'text-red-600 bg-red-50'
  }[task.status] || 'text-gray-600 bg-gray-50';
  
  const priorityColor = {
    'low': 'text-green-600 bg-green-50',
    'medium': 'text-blue-600 bg-blue-50',
    'high': 'text-orange-600 bg-orange-50',
    'urgent': 'text-red-600 bg-red-50'
  }[task.priority] || 'text-gray-600 bg-gray-50';
  
  return {
    daysSinceCreated,
    daysUntilDue,
    isOverdue,
    progressPercentage,
    efficiency,
    isEfficient,
    isOverTime,
    avgDailyProgress,
    estimatedDailyGoal,
    statusColor,
    priorityColor,
    estimatedMinutes,
    actualMinutes
  };
};

// Mock data for enhanced analytics
const mockTaskHistory = [
  {
    id: '1',
    action: 'created',
    description: 'Task was created',
    user: 'Admin User',
    timestamp: new Date('2024-01-10T09:00:00'),
    metadata: { priority: 'high' }
  },
  {
    id: '2',
    action: 'assigned',
    description: 'Task assigned to John Doe',
    user: 'Admin User',
    timestamp: new Date('2024-01-10T09:15:00'),
    metadata: { assignee: 'John Doe' }
  },
  {
    id: '3',
    action: 'moved',
    description: 'Status changed from pending to in-progress',
    user: 'John Doe',
    timestamp: new Date('2024-01-11T10:00:00'),
    metadata: { from: 'pending', to: 'in-progress' }
  },
  {
    id: '4',
    action: 'timer-started',
    description: 'Time tracking started',
    user: 'John Doe',
    timestamp: new Date('2024-01-11T10:00:00'),
    metadata: {}
  },
  {
    id: '5',
    action: 'comment-added',
    description: 'Comment added: "Making good progress on authentication flow"',
    user: 'John Doe',
    timestamp: new Date('2024-01-11T14:30:00'),
    metadata: {}
  }
];

const mockTimeInsights = [
  {
    period: 'Today',
    timeSpent: 180, // 3 hours
    sessions: 2,
    efficiency: 85,
    trend: 'up'
  },
  {
    period: 'This Week',
    timeSpent: 960, // 16 hours
    sessions: 8,
    efficiency: 82,
    trend: 'up'
  },
  {
    period: 'This Month',
    timeSpent: 2880, // 48 hours
    sessions: 32,
    efficiency: 78,
    trend: 'down'
  }
];

const mockPerformanceMetrics = {
  completionRate: 85,
  averageSessionDuration: 120,
  productivityScore: 78,
  focusTime: 85,
  distractionTime: 15,
  peakHours: ['09:00', '10:00', '14:00', '15:00']
};

export const AdminTaskDetailsModal: React.FC<AdminTaskDetailsModalProps> = ({
  task,
  onClose,
  onEditTask
}) => {
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState(demoComments);
  const [activeTab, setActiveTab] = useState('overview');

  // Calculate enhanced analytics
  const analytics = useMemo(() => calculateTaskAnalytics(task), [task]);

  const handleAddComment = () => {
    if (newComment.trim()) {
      const comment = {
        id: Date.now().toString(),
        author: 'Admin User',
        authorAvatar: '/avatars/admin.jpg',
        content: newComment,
        timestamp: new Date(),
        isAdmin: true
      };
      setComments([comment, ...comments]);
      setNewComment('');
    }
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-hidden p-0">
        {/* Professional Header with Analytics */}
        <div className="sticky top-0 bg-gradient-to-r from-white to-gray-50 border-b border-gray-200 z-10">
          <div className="px-6 py-5">
            <div className="flex items-start justify-between gap-6">
              {/* Left Section - Task Info */}
              <div className="flex-1 min-w-0">
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl font-bold text-gray-900 truncate">{formatTaskTitle(task.title)}</h1>
                    <Badge variant={getStatusBadgeVariant(task.status)} className={`capitalize ${analytics.statusColor}`}>
                      {task.status.replace('-', ' ')}
                    </Badge>
                  </div>
                  {analytics.isOverdue && (
                    <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-1 rounded-full text-sm font-medium">
                      <AlertTriangle className="h-4 w-4" />
                      Overdue by {Math.abs(analytics.daysUntilDue || 0)} days
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-8 text-sm mb-4">
                  <div className="flex items-center gap-2">
                    <Flag className="h-4 w-4 text-gray-500" />
                    <Badge variant={getPriorityBadgeVariant(task.priority)} className={`capitalize ${analytics.priorityColor}`}>
                      {task.priority}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600">
                      {task.assigneeName || 'Unassigned'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600">
                      Due: {formatDate(task.dueDate)}
                      {analytics.daysUntilDue !== null && (
                        <span className={`ml-1 ${analytics.daysUntilDue < 0 ? 'text-red-600' : analytics.daysUntilDue < 3 ? 'text-orange-600' : 'text-gray-500'}`}>
                          ({analytics.daysUntilDue < 0 ? `${Math.abs(analytics.daysUntilDue)} days overdue` : 
                            analytics.daysUntilDue === 0 ? 'Today' : 
                            analytics.daysUntilDue === 1 ? 'Tomorrow' : 
                            `${analytics.daysUntilDue} days left`})
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Quick Analytics Bar */}
                <div className="grid grid-cols-4 gap-4 p-4 bg-white rounded-lg border border-gray-200">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{analytics.progressPercentage.toFixed(0)}%</div>
                    <div className="text-xs text-gray-500">Progress</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{formatDuration(analytics.actualMinutes)}</div>
                    <div className="text-xs text-gray-500">Time Spent</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{analytics.daysSinceCreated}</div>
                    <div className="text-xs text-gray-500">Days Active</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${analytics.isEfficient ? 'text-green-600' : analytics.isOverTime ? 'text-red-600' : 'text-orange-600'}`}>
                      {analytics.efficiency ? `${analytics.efficiency.toFixed(0)}%` : 'N/A'}
                    </div>
                    <div className="text-xs text-gray-500">Efficiency</div>
                  </div>
                </div>
              </div>

              {/* Right Section - Actions */}
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEditTask(task)}
                  className="flex items-center gap-2"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit Task
                </Button>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Share2 className="mr-2 h-4 w-4" />
                      Share Task
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Download className="mr-2 h-4 w-4" />
                      Export Details
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Task
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                <DialogClose asChild>
                  <Button variant="outline" size="sm">
                    <X className="h-4 w-4" />
                  </Button>
                </DialogClose>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full flex">
            {/* Left Panel - Task Details */}
            <div className="flex-1 overflow-y-auto p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
                <TabsList className="grid w-full grid-cols-6">
                  <TabsTrigger value="overview" className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="analytics" className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Analytics
                  </TabsTrigger>
                  <TabsTrigger value="time" className="flex items-center gap-2">
                    <Timer className="h-4 w-4" />
                    Time
                  </TabsTrigger>
                  <TabsTrigger value="history" className="flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    History
                  </TabsTrigger>
                  <TabsTrigger value="comments" className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Comments
                  </TabsTrigger>
                  <TabsTrigger value="attachments" className="flex items-center gap-2">
                    <Paperclip className="h-4 w-4" />
                    Files
                  </TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="mt-6 space-y-6">
                  {/* Description */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Description
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 leading-relaxed">{task.description}</p>
                    </CardContent>
                  </Card>

                  {/* Task Details */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Task Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Created By</label>
                          <p className="text-gray-900">{task.createdByName}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Created At</label>
                          <p className="text-gray-900">{formatDate(task.createdAt)}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Last Updated</label>
                          <p className="text-gray-900">{formatDate(task.updatedAt)}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Estimated Hours</label>
                          <p className="text-gray-900">{task.estimatedHours || 'Not set'}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>


                  {/* Notes */}
                  {task.notes && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Notes</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-700">{task.notes}</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Analytics Tab */}
                <TabsContent value="analytics" className="mt-6 space-y-6">
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <TrendingUp className="h-5 w-5 text-green-600" />
                          Performance Metrics
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="text-3xl font-bold text-green-600">{mockPerformanceMetrics.completionRate}%</div>
                            <div className="text-sm text-green-700">Completion Rate</div>
                          </div>
                          <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="text-3xl font-bold text-blue-600">{mockPerformanceMetrics.productivityScore}</div>
                            <div className="text-sm text-blue-700">Productivity Score</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-4 bg-purple-50 rounded-lg">
                            <div className="text-3xl font-bold text-purple-600">{formatDuration(mockPerformanceMetrics.averageSessionDuration)}</div>
                            <div className="text-sm text-purple-700">Avg Session</div>
                          </div>
                          <div className="text-center p-4 bg-orange-50 rounded-lg">
                            <div className="text-3xl font-bold text-orange-600">{mockPerformanceMetrics.focusTime}%</div>
                            <div className="text-sm text-orange-700">Focus Time</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-5 w-5 text-blue-600" />
                          Progress Tracking
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span>Overall Progress</span>
                            <span className="font-semibold">{analytics.progressPercentage.toFixed(1)}%</span>
                          </div>
                          <Progress value={analytics.progressPercentage} className="h-3" />
                        </div>
                        
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span>Time Efficiency</span>
                            <span className={`font-semibold ${analytics.isEfficient ? 'text-green-600' : analytics.isOverTime ? 'text-red-600' : 'text-orange-600'}`}>
                              {analytics.efficiency ? `${analytics.efficiency.toFixed(1)}%` : 'N/A'}
                            </span>
                          </div>
                          <Progress 
                            value={analytics.efficiency || 0} 
                            className={`h-3 ${analytics.isEfficient ? '[&>div]:bg-green-500' : analytics.isOverTime ? '[&>div]:bg-red-500' : '[&>div]:bg-orange-500'}`}
                          />
                        </div>

                        <div className="pt-4 border-t">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <div className="text-gray-500">Daily Goal</div>
                              <div className="font-semibold">{analytics.estimatedDailyGoal.toFixed(1)}h</div>
                            </div>
                            <div>
                              <div className="text-gray-500">Actual Daily</div>
                              <div className="font-semibold">{analytics.avgDailyProgress.toFixed(1)}h</div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Time Insights */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-purple-600" />
                        Time Insights
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {mockTimeInsights.map((insight, index) => (
                          <div key={index} className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold">{insight.period}</h4>
                              <div className={`flex items-center gap-1 ${insight.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                                {insight.trend === 'up' ? (
                                  <ArrowUpRight className="h-4 w-4" />
                                ) : (
                                  <ArrowDownRight className="h-4 w-4" />
                                )}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Time Spent:</span>
                                <span className="font-semibold">{formatDuration(insight.timeSpent)}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Sessions:</span>
                                <span className="font-semibold">{insight.sessions}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Efficiency:</span>
                                <span className="font-semibold text-green-600">{insight.efficiency}%</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Peak Performance Hours */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-yellow-600" />
                        Peak Performance Hours
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {mockPerformanceMetrics.peakHours.map((hour, index) => (
                          <div key={index} className="text-center p-3 bg-yellow-50 rounded-lg">
                            <div className="text-lg font-bold text-yellow-700">{hour}</div>
                            <div className="text-xs text-yellow-600">Peak Hour</div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* History Tab */}
                <TabsContent value="history" className="mt-6 space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5 text-blue-600" />
                        Task History & Audit Trail
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {mockTaskHistory.map((event, index) => (
                          <div key={event.id} className="flex gap-4 p-4 border rounded-lg">
                            <div className="flex-shrink-0">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <Activity className="h-4 w-4 text-blue-600" />
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-sm capitalize">{event.action.replace('-', ' ')}</span>
                                <Badge variant="outline" className="text-xs">{event.user}</Badge>
                                <span className="text-xs text-gray-500">{formatDate(event.timestamp)}</span>
                              </div>
                              <p className="text-sm text-gray-700">{event.description}</p>
                              {Object.keys(event.metadata).length > 0 && (
                                <div className="mt-2 text-xs text-gray-500">
                                  {Object.entries(event.metadata).map(([key, value]) => (
                                    <span key={key} className="mr-3">
                                      <strong>{key}:</strong> {String(value)}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Time Tracking Tab */}
                <TabsContent value="time" className="mt-6 space-y-6">
                  {/* Time Summary */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Time Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Total Time Spent</label>
                          <p className="text-2xl font-bold text-gray-900">
                            {formatDuration(task.timeAnalytics.totalTimeSpent)}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Estimated Time</label>
                          <p className="text-2xl font-bold text-gray-900">
                            {task.timeAnalytics.estimatedTime ? formatDuration(task.timeAnalytics.estimatedTime) : 'Not set'}
                          </p>
                        </div>
                      </div>
                      
                      {task.estimatedHours && (
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span>Progress</span>
                            <span>{Math.round(analytics.progressPercentage)}%</span>
                          </div>
                          <Progress value={analytics.progressPercentage} className="h-2" />
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Time Entries */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Time Entries</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {task.timeEntries.length > 0 ? (
                        <div className="space-y-3">
                          {task.timeEntries.map((entry) => (
                            <div key={entry.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div>
                                <p className="font-medium">{entry.description}</p>
                                <p className="text-sm text-gray-500">
                                  {formatDate(entry.startTime)} - {entry.endTime ? formatDate(entry.endTime) : 'In Progress'}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-medium">{formatDuration(entry.duration)}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-8">No time entries recorded</p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Comments Tab */}
                <TabsContent value="comments" className="mt-6 space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="h-5 w-5" />
                        Comments
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Add Comment */}
                      <div className="space-y-3">
                        <Textarea
                          placeholder="Add a comment..."
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          rows={3}
                        />
                        <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                          Add Comment
                        </Button>
                      </div>

                      <Separator />

                      {/* Comments List */}
                      <div className="space-y-4">
                        {comments.map((comment) => (
                          <div key={comment.id} className="flex gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={comment.authorAvatar} />
                              <AvatarFallback>{comment.author.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-sm">{comment.author}</span>
                                {comment.isAdmin && (
                                  <Badge variant="secondary" className="text-xs">Admin</Badge>
                                )}
                                <span className="text-xs text-gray-500">
                                  {formatDate(comment.timestamp)}
                                </span>
                              </div>
                              <p className="text-sm text-gray-700">{comment.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Attachments Tab */}
                <TabsContent value="attachments" className="mt-6 space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Paperclip className="h-5 w-5" />
                        Attachments
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {task.attachments.length > 0 ? (
                        <div className="space-y-3">
                          {task.attachments.map((attachment, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <FileText className="h-5 w-5 text-gray-500" />
                                <span className="font-medium">{attachment}</span>
                              </div>
                              <Button variant="outline" size="sm">
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Paperclip className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500">No attachments</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            {/* Right Panel - Assignee Info */}
            <div className="w-80 border-l border-gray-200 bg-gray-50 p-6">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Assignee</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {task.assigneeName ? (
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src="/avatars/user.jpg" />
                          <AvatarFallback>{task.assigneeName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{task.assigneeName}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <User className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500">Unassigned</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Time Analytics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Efficiency</label>
                      <p className="text-2xl font-bold text-gray-900">
                        {task.timeAnalytics.timeEfficiency ? `${Math.round(task.timeAnalytics.timeEfficiency)}%` : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Sessions</label>
                      <p className="text-lg font-semibold text-gray-900">{task.timeAnalytics.totalSessions}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Avg Session</label>
                      <p className="text-lg font-semibold text-gray-900">
                        {formatDuration(task.timeAnalytics.averageSessionDuration)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Status</label>
                      <Badge variant={task.timeAnalytics.isActive ? 'default' : 'secondary'} className="capitalize">
                        {task.timeAnalytics.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
