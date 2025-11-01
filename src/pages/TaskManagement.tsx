import React, { useState, useEffect, useMemo, useCallback, useImperativeHandle, forwardRef } from 'react';  
import { Edit, Trash2, Eye, AlertCircle, CheckCircle2, Clock, Pause, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RoleGuard, useUserRole } from '@/components/RoleGuard';
import { AdminTask, AdminTaskStatus, AdminTaskPriority, CreateAdminTaskRequest, AdminTaskFilters, AdminTaskStats } from '@/types/adminTask';
import { AdminTaskDetailsModal } from '@/components/AdminTaskDetailsModal';
import { useTaskManagementFilters } from '@/contexts/TaskManagementFilterContext';
import { useUsers } from '@/contexts/UsersContext';
import { formatTaskTitle, validateTaskTitle } from '@/lib/titleUtils';
import { taskManagementApi, ApiTask, CreateTaskRequest, UpdateTaskRequest, ToastService, showToast } from '@/services';

// Helper functions for mapping API data to AdminTask format
const mapApiStatusToAdminStatus = (apiStatus: string): AdminTaskStatus => {
  switch (apiStatus?.toLowerCase()) {
    case 'pending':
      return 'pending';
    case 'in-progress':
    case 'inprogress':
      return 'in-progress';
    case 'completed':
      return 'completed';
    case 'cancelled':
      return 'cancelled';
    case 'on-hold':
    case 'onhold':
      return 'on-hold';
    default:
      return 'pending';
  }
};

const mapApiPriorityToAdminPriority = (apiPriority: string): AdminTaskPriority => {
  switch (apiPriority?.toLowerCase()) {
    case 'low':
      return 'low';
    case 'medium':
      return 'medium';
    case 'high':
      return 'high';
    case 'urgent':
      return 'urgent';
    default:
      return 'medium';
  }
};
const mapApiTaskToAdminTask = (apiTask: ApiTask): AdminTask => ({
  id: apiTask.taskID.toString(),
  title: apiTask.tasktitle || '',
  description: apiTask.taskDescription || '',
  status: mapApiStatusToAdminStatus(apiTask.taskstatus),
  priority: mapApiPriorityToAdminPriority(apiTask.taskPriority),
  assigneeId: apiTask.taskAssigneID || null,
  assigneeName: apiTask.assigneeName || null,
  assigneeEmail: null, // Not provided by API
  createdBy: 1, // Default admin user
  createdByName: 'Admin User',
  createdAt: new Date(apiTask.created_at),
  updatedAt: new Date(apiTask.created_at), // Use created_at as fallback
  dueDate: apiTask.due_date ? new Date(apiTask.due_date) : null,
  estimatedHours: apiTask.estimated_hours || null,
  actualHours: null, // Not provided by API
  tags: [], // Not provided by API
  notes: apiTask.notes || '',
  attachments: [], // Not provided by API
  timeEntries: [], // Not provided by API
  timeAnalytics: {
    taskId: apiTask.taskID.toString(),
    totalTimeSpent: 0,
    estimatedTime: apiTask.estimated_hours ? apiTask.estimated_hours * 60 : null,
    timeEfficiency: null,
    averageSessionDuration: 0,
    totalSessions: 0,
    timeThisWeek: 0,
    timeToday: 0,
    lastActivity: null,
    isActive: apiTask.isActive || false
  }
});

// API service for task management using centralized API
const AdminTaskService = {
  async getTasks(): Promise<AdminTask[]> {
    try {
      const response = await taskManagementApi.getTasks();
      
      if (response.success && response.data) {
        return response.data.map(mapApiTaskToAdminTask);
      } else {
        throw new Error(response.message || 'Failed to fetch tasks');
      }
    } catch (error) {
      console.error('Failed to fetch tasks from API:', error);
      // Return empty array on error to prevent UI breaking
      return [];
    }
  },

  // Helper method to map API status to AdminTask status
  mapApiStatusToAdminStatus(apiStatus: string): AdminTaskStatus {
    return mapApiStatusToAdminStatus(apiStatus);
  },

  // Helper method to map API priority to AdminTask priority
  mapApiPriorityToAdminPriority(apiPriority: string): AdminTaskPriority {
    return mapApiPriorityToAdminPriority(apiPriority);
  },


  async getFilteredTasks(filters?: AdminTaskFilters): Promise<AdminTask[]> {
    const allTasks = await this.getTasks();
    let filteredTasks = [...allTasks];
    
    // Apply client-side filtering since API doesn't support filtering
    if (filters?.status && filters.status !== 'all') {
      filteredTasks = filteredTasks.filter(task => task.status === filters.status);
    }
    
    if (filters?.priority && filters.priority !== 'all') {
      filteredTasks = filteredTasks.filter(task => task.priority === filters.priority);
    }
    
    if (filters?.assigneeId && filters.assigneeId !== 'all') {
      if (filters.assigneeId === 'unassigned') {
        filteredTasks = filteredTasks.filter(task => task.assigneeId === null);
      } else {
        filteredTasks = filteredTasks.filter(task => task.assigneeId === filters.assigneeId);
      }
    }
    
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      filteredTasks = filteredTasks.filter(task =>
        task.title.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower) ||
        task.assigneeName?.toLowerCase().includes(searchLower)
      );
    }
    
    return filteredTasks;
  },

  async getTaskStats(): Promise<AdminTaskStats> {
    const tasks = await this.getTasks();
    const now = new Date();
    
    const stats: AdminTaskStats = {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      overdue: tasks.filter(t => t.dueDate && t.dueDate < now && t.status !== 'completed').length,
      highPriority: tasks.filter(t => t.priority === 'high' || t.priority === 'urgent').length,
      totalTimeSpent: tasks.reduce((sum, task) => sum + task.timeAnalytics.totalTimeSpent, 0),
      averageCompletionTime: tasks.filter(t => t.status === 'completed').reduce((sum, task, _, arr) => 
        arr.length > 0 ? sum + (task.timeAnalytics.totalTimeSpent / 60 / arr.length) : 0, 0),
      timeEfficiency: tasks.filter(t => t.timeAnalytics.timeEfficiency !== null).reduce((sum, task, _, arr) => 
        arr.length > 0 ? sum + ((task.timeAnalytics.timeEfficiency || 0) / arr.length) : 0, 0),
      activeTimeTracking: tasks.filter(t => t.timeAnalytics.isActive).length
    };
    
    return stats;
  },

  async createTask(request: CreateAdminTaskRequest): Promise<AdminTask> {
    try {
      // Prepare API request body
      const apiRequestBody: CreateTaskRequest = {
        tasktitle: request.title,
        taskDescription: request.description,
        taskstatus: 'pending', // Default status for new tasks
        taskPriority: request.priority,
        taskAssigneID: request.assigneeId || 0,
        due_date: request.dueDate ? new Date(request.dueDate).toISOString() : null,
        estimated_hours: request.estimatedHours || 0,
        actual_hours: 0,
        notes: request.notes || '',
        created_by: 1 // Current admin user ID
      };

      // Call the centralized API
      const response = await taskManagementApi.createTask(apiRequestBody);

      if (response.success && response.data) {
        const apiTask = response.data;
        
        // For now, we'll set assignee name as a placeholder
        // In a real implementation, you would fetch this from your users API
        const assigneeName = request.assigneeId ? `User ${request.assigneeId}` : null;
        
        // Map API response to AdminTask format
        const newTask: AdminTask = {
          id: apiTask.taskID.toString(),
          title: apiTask.tasktitle,
          description: apiTask.taskDescription,
          status: mapApiStatusToAdminStatus(apiTask.taskstatus),
          priority: mapApiPriorityToAdminPriority(apiTask.taskPriority),
          assigneeId: apiTask.taskAssigneID || null,
          assigneeName: assigneeName,
          assigneeEmail: null,
          createdBy: apiTask.created_by || 1,
          createdByName: 'Admin User',
          createdAt: new Date(apiTask.created_at),
          updatedAt: new Date(apiTask.created_at), // Use created_at as fallback
          dueDate: apiTask.due_date ? new Date(apiTask.due_date) : null,
          estimatedHours: apiTask.estimated_hours,
          actualHours: apiTask.actual_hours || null,
          tags: request.tags || [],
          notes: apiTask.notes || '',
          attachments: [],
          timeEntries: [],
          timeAnalytics: {
            taskId: apiTask.taskID.toString(),
            totalTimeSpent: 0,
            estimatedTime: apiTask.estimated_hours ? apiTask.estimated_hours * 60 : null,
            timeEfficiency: null,
            averageSessionDuration: 0,
            totalSessions: 0,
            timeThisWeek: 0,
            timeToday: 0,
            lastActivity: null,
            isActive: apiTask.isActive || false
          }
        };
        
        return newTask;
      } else {
        throw new Error(response.message || 'Failed to create task');
      }
    } catch (error) {
      console.error('Failed to create task via API:', error);
      throw error;
    }
  }
};

// Create service instance
const AdminTaskServiceInstance = AdminTaskService;

const getStatusIcon = (status: AdminTaskStatus) => {
  switch (status) {
    case 'pending':
      return <Clock className="h-4 w-4 text-muted-foreground" />;
    case 'in-progress':
      return <AlertCircle className="h-4 w-4 text-primary" />;
    case 'completed':
      return <CheckCircle2 className="h-4 w-4 text-muted-foreground" />;
    case 'on-hold':
      return <Pause className="h-4 w-4 text-muted-foreground" />;
    case 'cancelled':
      return <AlertCircle className="h-4 w-4 text-destructive" />;
    default:
      return <Clock className="h-4 w-4 text-muted-foreground" />;
  }
};


const formatDate = (date: Date | null) => {
  if (!date) return '-';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
};

const EditTaskDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskUpdated: () => void;
  users: Array<{ id: number; name: string; email: string }>;
  task: AdminTask | null;
}> = ({ open, onOpenChange, onTaskUpdated, users, task }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<CreateAdminTaskRequest & { status?: string }>({
    title: '',
    description: '',
    priority: 'medium',
    assigneeId: null,
    dueDate: null,
    estimatedHours: null,
    tags: [],
    notes: '',
    status: ''
  });

  // Populate form when task changes
  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description,
        priority: task.priority,
        assigneeId: task.assigneeId,
        dueDate: task.dueDate ? task.dueDate.toISOString().split('T')[0] : null,
        estimatedHours: task.estimatedHours,
        tags: task.tags,
        notes: task.notes,
        status: task.status
      });
    }
  }, [task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;
    
    setIsLoading(true);
    
    try {
      // Prepare API payload according to the API specification
      const apiPayload: UpdateTaskRequest = {
        tasktitle: formData.title,
        taskDescription: formData.description,
        taskstatus: formData.status || task.status, // Use form status if available, otherwise keep current
        taskPriority: formData.priority.toUpperCase(),
        taskAssigneID: formData.assigneeId || 0,
        due_date: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        estimated_hours: formData.estimatedHours || null,
        actual_hours: task.actualHours || null, // Keep existing actual hours
        notes: formData.notes || ''
      };

      // Call the centralized API
      const response = await taskManagementApi.updateTask(task.id, apiPayload);

      if (!response.success) {
        throw new Error(response.message || 'Failed to update task');
      }

      console.log('Task updated successfully via API:', response.statusCode);
      
      // Show professional success toast
      showToast.taskUpdated(formData.title);
      
      // Refresh the task list
      onTaskUpdated();
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to update task via API:', error);
      
      // Show professional error toast
      ToastService.error({
        title: "Failed to Update Task",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
        action: {
          label: "Retry",
          onClick: () => handleSubmit(e)
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>
            Update task details and assignment.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="edit-title">Task Title</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter task title"
                required
              />
            </div>
            
            <div className="col-span-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the task details..."
                rows={3}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="edit-priority">Priority</Label>
              <Select 
                value={formData.priority} 
                onValueChange={(value: AdminTaskPriority) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="edit-status">Status</Label>
              <Select 
                value={formData.status || 'pending'} 
                onValueChange={(value: string) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="on-hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="edit-assignee">Assignee</Label>
              <Select 
                value={formData.assigneeId?.toString() || 'unassigned'} 
                onValueChange={(value) => setFormData({ ...formData, assigneeId: value === 'unassigned' ? null : parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select assignee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="edit-dueDate">Due Date</Label>
              <Input
                id="edit-dueDate"
                type="date"
                value={formData.dueDate || ''}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value || null })}
              />
            </div>
            
            <div>
              <Label htmlFor="edit-estimatedHours">Estimated Hours</Label>
              <Input
                id="edit-estimatedHours"
                type="number"
                min="0"
                step="0.5"
                value={formData.estimatedHours || ''}
                onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value ? parseFloat(e.target.value) : null })}
                placeholder="e.g. 8"
              />
            </div>
            
            <div className="col-span-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes or requirements..."
                rows={2}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const CreateTaskDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskCreated: () => void;
  users: Array<{ id: number; name: string; email: string }>;
}> = ({ open, onOpenChange, onTaskCreated, users }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateAdminTaskRequest>({
    title: '',
    description: '',
    priority: 'medium',
    assigneeId: null,
    dueDate: null,
    estimatedHours: null,
    tags: [],
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      // Only validate for actual embedded tag patterns, not normal descriptive words
      const hasEmbeddedTags = /\[([^\]]+)\]|\(([^)]+)\)|#([a-zA-Z0-9_-]+)|^([a-zA-Z0-9_-]+):\s*/.test(formData.title);
      
      let cleanedTitle = formData.title;
      let extractedTags: string[] = [];
      
      if (hasEmbeddedTags) {
        // Only clean if there are actual embedded tag patterns
        const titleValidation = validateTaskTitle(formData.title);
        cleanedTitle = titleValidation.cleanedTitle;
        extractedTags = titleValidation.extractedTags;
        
        // Show helpful toast only for actual embedded tags
        if (extractedTags.length > 0) {
          ToastService.info({
            title: "Tags Extracted",
            description: `Found embedded tags: ${extractedTags.join(', ')}. These have been moved to the tags field.`,
          });
        }
      }
      
      // Use cleaned title if tags were found, otherwise use original
      const cleanedFormData = {
        ...formData,
        title: hasEmbeddedTags ? cleanedTitle : formData.title
      };
      
      await AdminTaskServiceInstance.createTask(cleanedFormData);
      
      // Show professional success toast
      showToast.taskCreated(cleanedFormData.title);
      
      onTaskCreated();
      onOpenChange(false);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        assigneeId: null,
        dueDate: null,
        estimatedHours: null,
        tags: [],
        notes: ''
      });
    } catch (error) {
      console.error('Failed to create task:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create task. Please try again.';
      setError(errorMessage);
      
      // Show professional error toast
      ToastService.error({
        title: "Failed to Create Task",
        description: errorMessage,
        action: {
          label: "Retry",
          onClick: () => {
            setError(null);
            handleSubmit(e);
          }
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
          <DialogDescription>
            Create a new task and assign it to team members.
          </DialogDescription>
        </DialogHeader>
        
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
            <div className="flex">
              <AlertCircle className="h-4 w-4 text-red-400 mt-0.5 mr-2" />
              <div className="text-sm text-red-700">{error}</div>
            </div>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="title">Task Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                }}
                placeholder="Enter task title"
                required
              />
            </div>
            
            <div className="col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the task details..."
                rows={3}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select 
                value={formData.priority} 
                onValueChange={(value: AdminTaskPriority) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="assignee">Assignee</Label>
              <Select 
                value={formData.assigneeId?.toString() || 'unassigned'} 
                onValueChange={(value) => setFormData({ ...formData, assigneeId: value === 'unassigned' ? null : parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select assignee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate || ''}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value || null })}
              />
            </div>
            
            <div>
              <Label htmlFor="estimatedHours">Estimated Hours</Label>
              <Input
                id="estimatedHours"
                type="number"
                min="0"
                step="0.5"
                value={formData.estimatedHours || ''}
                onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value ? parseFloat(e.target.value) : null })}
                placeholder="e.g. 8"
              />
            </div>
            
            <div className="col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes or requirements..."
                rows={2}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Creating Task...' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

interface TaskManagementProps {
  onCreateTask?: () => void;
  onViewTask?: (task: AdminTask) => void;
}

export interface TaskManagementRef {
  openCreateDialog: () => void;
  openEditDialog: (task: AdminTask) => void;
  deleteTask: (taskId: string) => void;
}

const TaskManagement = forwardRef<TaskManagementRef, TaskManagementProps>(({ onViewTask }, ref) => {
  const { isAdmin } = useUserRole();
  const taskManagementFilters = useTaskManagementFilters();
  const { users, loadUsers } = useUsers();
  const [tasks, setTasks] = useState<AdminTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // Expose dialog function to parent component
  useImperativeHandle(ref, () => ({
    openCreateDialog: () => setCreateDialogOpen(true),
    openEditDialog: (task: AdminTask) => {
      setSelectedTask(task);
      setEditDialogOpen(true);
    },
    deleteTask: (taskId: string) => {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        setSelectedTask(task);
        setDeleteDialogOpen(true);
      }
    }
  }), [tasks]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<AdminTask | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Convert context filters to the format expected by the service
  const filters: AdminTaskFilters = useMemo(() => ({
    status: taskManagementFilters.filterStatus,
    priority: taskManagementFilters.filterPriority,
    assigneeId: taskManagementFilters.filterUser,
    search: taskManagementFilters.searchTerm
  }), [
    taskManagementFilters.filterStatus,
    taskManagementFilters.filterPriority,
    taskManagementFilters.filterUser,
    taskManagementFilters.searchTerm
  ]);


  // Redirect if not admin
  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="w-96">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
            <p className="text-muted-foreground">
              You need administrator privileges to access Task Management.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const tasksData = await AdminTaskServiceInstance.getFilteredTasks(filters);
      setTasks(tasksData);
      // Reset to first page when filters change
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Pagination calculations
  const totalPages = Math.ceil(tasks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedTasks = tasks.slice(startIndex, endIndex);

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };


  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleTaskCreated = () => {
    loadTasks();
  };

  const handleTaskUpdated = () => {
    loadTasks();
  };

  const handleEditTask = (task: AdminTask) => {
    setSelectedTask(task);
    setEditDialogOpen(true);
  };

  const handleDeleteTask = (task: AdminTask) => {
    setSelectedTask(task);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteTask = async () => {
    if (!selectedTask) return;
    
    try {
      // Here you would call the delete API
      console.log('Deleting task:', selectedTask.id);
      
      // Remove task from local state
      setTasks(prevTasks => prevTasks.filter(task => task.id !== selectedTask.id));
      
      setDeleteDialogOpen(false);
      setSelectedTask(null);
      
      // Show professional success toast
      if (selectedTask) {
        showToast.taskDeleted(selectedTask.title);
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
      
      // Show professional error toast
      ToastService.error({
        title: "Failed to Delete Task",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
        action: {
          label: "Retry",
          onClick: () => confirmDeleteTask()
        }
      });
    }
  };

  const handleViewTask = (task: AdminTask) => {
    if (onViewTask) {
      onViewTask(task);
    } else {
      setSelectedTask(task);
      setViewDialogOpen(true);
    }
  };


  return (
    <RoleGuard allowedRoles={['admin']}>
      <div className="space-y-8 p-6">

        {/* Enhanced Task Summary Cards */}
        {tasks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="border border-border bg-card hover:shadow-lg transition-all duration-200 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Total Tasks</p>
                    <p className="text-3xl font-bold text-foreground">{tasks.length}</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border bg-card hover:shadow-lg transition-all duration-200 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">In Progress</p>
                    <p className="text-3xl font-bold text-foreground">
                      {tasks.filter(t => t.status === 'in-progress').length}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <Clock className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border bg-card hover:shadow-lg transition-all duration-200 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Pending</p>
                    <p className="text-3xl font-bold text-foreground">
                      {tasks.filter(t => t.status === 'pending').length}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <Pause className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border bg-card hover:shadow-lg transition-all duration-200 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Completed</p>
                    <p className="text-3xl font-bold text-foreground">
                      {tasks.filter(t => t.status === 'completed').length}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}




        {/* Professional Tasks Table */}
        <Card className="border border-border bg-card shadow-lg mt-8">
          <CardContent className="p-0 py-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent mx-auto"></div>
                <p className="text-muted-foreground mt-4 font-medium">Loading tasks...</p>
                <p className="text-sm text-muted-foreground mt-1">Please wait while we fetch your data</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  No tasks found
                </h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  {filters.search || filters.status !== 'all' || filters.priority !== 'all'
                    ? 'Try adjusting your filters to see more tasks.'
                    : 'Create your first task to get started with task management.'
                  }
                </p>
                {!filters.search && filters.status === 'all' && filters.priority === 'all' && (
                  <Button className="mt-4" onClick={() => setCreateDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create First Task
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-border bg-muted/50">
                      <TableHead className="font-semibold text-foreground">Task Details</TableHead>
                      <TableHead className="font-semibold text-foreground">Status</TableHead>
                      <TableHead className="font-semibold text-foreground">Priority</TableHead>
                      <TableHead className="font-semibold text-foreground">Assignee</TableHead>
                      <TableHead className="font-semibold text-foreground">Created</TableHead>
                      <TableHead className="font-semibold text-foreground">Due Date</TableHead>
                      <TableHead className="text-right font-semibold text-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedTasks.map((task) => (
                      <TableRow key={task.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-semibold text-foreground">
                              {formatTaskTitle(task.title)}
                            </div>
                            {task.description && (
                              <div className="text-sm text-muted-foreground">
                                {task.description}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium">
                            <div className={`h-2 w-2 rounded-full ${
                              task.status === 'completed' ? 'bg-green-500' :
                              task.status === 'in-progress' ? 'bg-blue-500' :
                              task.status === 'pending' ? 'bg-yellow-500' :
                              task.status === 'on-hold' ? 'bg-orange-500' :
                              'bg-gray-400'
                            }`}></div>
                            {getStatusIcon(task.status)}
                            <span>
                              {task.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex items-center gap-2 px-2.5 py-1 text-xs font-semibold">
                            <div className={`h-2 w-2 rounded-full ${
                              task.priority === 'urgent' ? 'bg-red-500' :
                              task.priority === 'high' ? 'bg-orange-500' :
                              task.priority === 'medium' ? 'bg-yellow-500' :
                              'bg-green-500'
                            }`}></div>
                            <span className={`${
                              task.priority === 'urgent' ? 'text-red-600' :
                              task.priority === 'high' ? 'text-orange-600' :
                              task.priority === 'medium' ? 'text-yellow-600' :
                              'text-green-600'
                            }`}>
                              {task.priority === 'urgent' ? 'URGENT' : 
                               task.priority === 'high' ? 'HIGH' :
                               task.priority === 'medium' ? 'MED' : 'LOW'}
                            </span>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          {task.assigneeName ? (
                            <div className="font-medium">{task.assigneeName}</div>
                          ) : (
                            <div className="text-sm text-muted-foreground">Unassigned</div>
                          )}
                        </TableCell>
                        
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {formatDate(task.createdAt)}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {formatDate(task.dueDate)}
                          </div>
                        </TableCell>
                        
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewTask(task)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditTask(task)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteTask(task)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pagination Controls */}
        {tasks.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-center px-8 py-6 border-t bg-gray-50/50">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-1">
                    {/* First page */}
                    {currentPage > 3 && (
                      <>
                        <Button
                          variant={currentPage === 1 ? "default" : "outline"}
                          size="sm"
                          onClick={() => handlePageChange(1)}
                          className="h-8 w-8 p-0"
                        >
                          1
                        </Button>
                        {currentPage > 4 && (
                          <span className="text-muted-foreground px-2">...</span>
                        )}
                      </>
                    )}

                    {/* Pages around current page */}
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                      if (pageNum > totalPages) return null;
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          onClick={() => handlePageChange(pageNum)}
                          className="h-8 w-8 p-0"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}

                    {/* Last page */}
                    {currentPage < totalPages - 2 && (
                      <>
                        {currentPage < totalPages - 3 && (
                          <span className="text-muted-foreground px-2">...</span>
                        )}
                        <Button
                          variant={currentPage === totalPages ? "default" : "outline"}
                          size="sm"
                          onClick={() => handlePageChange(totalPages)}
                          className="h-8 w-8 p-0"
                        >
                          {totalPages}
                        </Button>
                      </>
                    )}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create Task Dialog */}
        <CreateTaskDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onTaskCreated={handleTaskCreated}
          users={users}
        />

        {/* Edit Task Dialog */}
        <EditTaskDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          onTaskUpdated={handleTaskUpdated}
          users={users}
          task={selectedTask}
        />

        {/* View Task Details Modal */}
        {viewDialogOpen && selectedTask && (
          <AdminTaskDetailsModal
            task={selectedTask}
            onClose={() => {
              setViewDialogOpen(false);
              setSelectedTask(null);
            }}
            onEditTask={(task) => {
              setViewDialogOpen(false);
              setSelectedTask(task);
              setEditDialogOpen(true);
            }}
          />
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Delete Task</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{selectedTask?.title}"? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteDialogOpen(false);
                  setSelectedTask(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDeleteTask}
              >
                Delete Task
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </RoleGuard>
  );
});

TaskManagement.displayName = 'TaskManagement';

export default TaskManagement;