import { useState, useEffect } from 'react';
import { Plus, Clock, Timer, Play, Pause, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AdminTask, AdminTaskStats } from '@/types/adminTask';
import { RoleGuard } from '@/components/RoleGuard';
import TimeAnalytics from '@/components/TimeAnalytics';
import { formatTaskTitle } from '@/lib/titleUtils';

// Mock service with time analytics data
const AdminTaskService = {
  async getTasks(): Promise<AdminTask[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockTasks: AdminTask[] = [
      {
        id: 'task-1',
        title: 'Implement User Authentication',
        description: 'Add login, registration, and password reset functionality',
        status: 'in-progress',
        priority: 'high',
        assigneeId: 1,
        assigneeName: 'John Doe',
        assigneeEmail: 'john.doe@company.com',
        createdBy: 1,
        createdByName: 'Admin User',
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-14'),
        dueDate: new Date('2024-01-20'),
        estimatedHours: 20,
        actualHours: 15,
        tags: ['auth', 'security', 'backend'],
        notes: 'Integration with OAuth providers needed',
        attachments: [],
        timeEntries: [
          {
            id: 'entry-1',
            taskId: 'task-1',
            userId: 1,
            startTime: new Date('2024-01-10T09:00:00'),
            endTime: new Date('2024-01-10T12:30:00'),
            duration: 210,
            description: 'Initial setup and OAuth integration',
            createdAt: new Date('2024-01-10T09:00:00')
          },
          {
            id: 'entry-2',
            taskId: 'task-1',
            userId: 1,
            startTime: new Date('2024-01-11T14:00:00'),
            endTime: new Date('2024-01-11T17:45:00'),
            duration: 225,
            description: 'Password reset functionality',
            createdAt: new Date('2024-01-11T14:00:00')
          }
        ],
        timeAnalytics: {
          taskId: 'task-1',
          totalTimeSpent: 900, // 15 hours in minutes
          estimatedTime: 1200, // 20 hours in minutes
          timeEfficiency: 75,
          averageSessionDuration: 145,
          totalSessions: 3,
          timeThisWeek: 420,
          timeToday: 180,
          lastActivity: new Date('2024-01-14T10:00:00'),
          isActive: true
        }
      },
      {
        id: 'task-2',
        title: 'Database Schema Design',
        description: 'Design and implement the main database schema',
        status: 'completed',
        priority: 'medium',
        assigneeId: 2,
        assigneeName: 'Jane Smith',
        assigneeEmail: 'jane.smith@company.com',
        createdBy: 1,
        createdByName: 'Admin User',
        createdAt: new Date('2024-01-05'),
        updatedAt: new Date('2024-01-08'),
        dueDate: new Date('2024-01-15'),
        estimatedHours: 15,
        actualHours: 18,
        tags: ['database', 'design'],
        notes: 'Completed with optimizations',
        attachments: [],
        timeEntries: [
          {
            id: 'entry-3',
            taskId: 'task-2',
            userId: 2,
            startTime: new Date('2024-01-05T09:00:00'),
            endTime: new Date('2024-01-05T17:00:00'),
            duration: 480,
            description: 'Schema design and research',
            createdAt: new Date('2024-01-05T09:00:00')
          }
        ],
        timeAnalytics: {
          taskId: 'task-2',
          totalTimeSpent: 1080, // 18 hours in minutes
          estimatedTime: 900, // 15 hours in minutes
          timeEfficiency: 83,
          averageSessionDuration: 360,
          totalSessions: 3,
          timeThisWeek: 0,
          timeToday: 0,
          lastActivity: new Date('2024-01-07T18:00:00'),
          isActive: false
        }
      },
      {
        id: 'task-3',
        title: 'Mobile App Testing',
        description: 'Comprehensive testing of mobile application',
        status: 'pending',
        priority: 'urgent',
        assigneeId: null,
        assigneeName: null,
        assigneeEmail: null,
        createdBy: 1,
        createdByName: 'Admin User',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15'),
        dueDate: new Date('2024-01-18'),
        estimatedHours: 25,
        actualHours: null,
        tags: ['testing', 'mobile'],
        notes: 'Urgent - client demo coming up',
        attachments: [],
        timeEntries: [],
        timeAnalytics: {
          taskId: 'task-3',
          totalTimeSpent: 0,
          estimatedTime: 1500, // 25 hours in minutes
          timeEfficiency: null,
          averageSessionDuration: 0,
          totalSessions: 0,
          timeThisWeek: 0,
          timeToday: 0,
          lastActivity: null,
          isActive: false
        }
      }
    ];
    return mockTasks;
  },

  async getUsers(): Promise<Array<{ id: number; name: string; email: string }>> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return [
      { id: 1, name: 'John Doe', email: 'john.doe@company.com' },
      { id: 2, name: 'Jane Smith', email: 'jane.smith@company.com' },
      { id: 3, name: 'Mike Johnson', email: 'mike.johnson@company.com' },
    ];
  },

  async getTaskStats(): Promise<AdminTaskStats> {
    const tasks = await this.getTasks();
    const now = new Date();
    
    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      overdue: tasks.filter(t => t.dueDate && t.dueDate < now && t.status !== 'completed').length,
      highPriority: tasks.filter(t => t.priority === 'high' || t.priority === 'urgent').length,
      totalTimeSpent: tasks.reduce((sum, task) => sum + task.timeAnalytics.totalTimeSpent, 0),
      averageCompletionTime: 16.5,
      timeEfficiency: 79,
      activeTimeTracking: tasks.filter(t => t.timeAnalytics.isActive).length
    };
  }
};

const formatTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
};

export default function TaskManagement() {
  const [tasks, setTasks] = useState<AdminTask[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<AdminTask[]>([]);
  const [stats, setStats] = useState<AdminTaskStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<AdminTask | null>(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    // Apply filters
    let filtered = [...tasks];
    
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search) ||
        task.assigneeName?.toLowerCase().includes(search)
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter);
    }
    
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(task => task.priority === priorityFilter);
    }
    
    if (assigneeFilter !== 'all') {
      if (assigneeFilter === 'unassigned') {
        filtered = filtered.filter(task => task.assigneeId === null);
      } else {
        filtered = filtered.filter(task => task.assigneeId === parseInt(assigneeFilter));
      }
    }
    
    setFilteredTasks(filtered);
  }, [tasks, searchTerm, statusFilter, priorityFilter, assigneeFilter]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const [tasksData, statsData] = await Promise.all([
        AdminTaskService.getTasks(),
        AdminTaskService.getTaskStats()
      ]);
      setTasks(tasksData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartTimer = (taskId: string) => {
    // In a real app, this would start a timer for the task
    console.log('Starting timer for task:', taskId);
  };

  const handleStopTimer = (taskId: string) => {
    // In a real app, this would stop the timer for the task
    console.log('Stopping timer for task:', taskId);
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in-progress': return 'secondary';
      case 'pending': return 'outline';
      case 'cancelled': return 'destructive';
      default: return 'outline';
    }
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <RoleGuard allowedRoles={['admin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Task Management</h1>
            <p className="text-muted-foreground">
              Manage tasks and track time analytics across your team
            </p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create Task
          </Button>
        </div>

        {/* Minimalistic Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Tasks</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="text-xl font-bold text-foreground">{stats.total}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.completed} completed
                </p>
              </CardContent>
            </Card>
            
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Time Logged</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="text-xl font-bold text-foreground">{formatTime(stats.totalTimeSpent)}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.activeTimeTracking} currently tracking
                </p>
              </CardContent>
            </Card>

            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
                <CardTitle className="text-sm font-medium text-muted-foreground">Avg Efficiency</CardTitle>
                <Timer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="text-xl font-bold text-foreground">{stats.timeEfficiency}%</div>
                <p className="text-xs text-muted-foreground">
                  Estimate vs actual time
                </p>
              </CardContent>
            </Card>

            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
                <CardTitle className="text-sm font-medium text-muted-foreground">High Priority</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="text-xl font-bold text-foreground">{stats.highPriority}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.overdue} overdue
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="tasks" className="space-y-4">
          <TabsList>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="analytics">Time Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="tasks" className="space-y-4">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Input
                      placeholder="Search tasks..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by assignee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      <SelectItem value="1">John Doe</SelectItem>
                      <SelectItem value="2">Jane Smith</SelectItem>
                      <SelectItem value="3">Mike Johnson</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Tasks Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tasks ({filteredTasks.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading tasks...</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Task</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Assignee</TableHead>
                        <TableHead>Time Spent</TableHead>
                        <TableHead>Estimated</TableHead>
                        <TableHead>Efficiency</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTasks.map((task) => (
                        <TableRow key={task.id}>
                          <TableCell className="font-medium">
                            <div>
                              <p className="font-semibold">{formatTaskTitle(task.title)}</p>
                              <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                                {task.description}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(task.status)}>
                              {task.status.replace('-', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getPriorityBadgeVariant(task.priority)}>
                              {task.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {task.assigneeName ? (
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                                  {task.assigneeName[0]}
                                </div>
                                {task.assigneeName}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">Unassigned</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              <span className="font-medium">
                                {formatTime(task.timeAnalytics.totalTimeSpent)}
                              </span>
                              {task.timeAnalytics.isActive && (
                                <Badge variant="secondary" className="text-xs">
                                  Active
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {task.estimatedHours ? (
                              `${task.estimatedHours}h`
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {task.timeAnalytics.timeEfficiency ? (
                              <Badge 
                                variant={task.timeAnalytics.timeEfficiency >= 90 ? 'default' : 
                                        task.timeAnalytics.timeEfficiency >= 70 ? 'secondary' : 'outline'}
                              >
                                {task.timeAnalytics.timeEfficiency}%
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {task.timeAnalytics.isActive ? (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleStopTimer(task.id)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Pause className="h-4 w-4" />
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleStartTimer(task.id)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Play className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedTask(task)}
                                className="h-8 w-8 p-0"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <TimeAnalytics 
              tasks={tasks}
              selectedTask={selectedTask || undefined}
              onStartTimer={handleStartTimer}
              onStopTimer={handleStopTimer}
            />
            {selectedTask && (
              <Button 
                variant="outline" 
                onClick={() => setSelectedTask(null)}
                className="mt-4"
              >
                Back to Overview
              </Button>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </RoleGuard>
  );
}