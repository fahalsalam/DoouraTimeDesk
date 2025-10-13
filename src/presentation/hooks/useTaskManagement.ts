import { useTaskStore } from '../stores/TaskStore';
import { useUserStore } from '../stores/UserStore';
import { useNotificationStore } from '../stores/NotificationStore';
import { TaskService } from '../../core/services/TaskService';

export function useTaskManagement() {
  const { 
    tasks, 
    selectedTask, 
    isLoading, 
    error, 
    filters,
    loadTasks, 
    getTask, 
    createTask, 
    updateTask, 
    deleteTask, 
    setSelectedTask, 
    setFilters, 
    clearError 
  } = useTaskStore();

  const { user } = useUserStore();
  const { addSuccess, addError } = useNotificationStore();

  const canCreateTask = user && TaskService.canCreateTask(user);
  const canEditTask = (task: any) => user && TaskService.canEditTask(user, task);
  const canDeleteTask = (task: any) => user && TaskService.canDeleteTask(user, task);

  const handleLoadTasks = async () => {
    try {
      await loadTasks();
    } catch (error) {
      addError('Load Tasks Failed', error instanceof Error ? error.message : 'Failed to load tasks');
    }
  };

  const handleGetTask = async (id: string) => {
    try {
      await getTask(id);
    } catch (error) {
      addError('Get Task Failed', error instanceof Error ? error.message : 'Failed to get task');
    }
  };

  const handleCreateTask = async (taskData: any) => {
    try {
      await createTask(taskData);
      addSuccess('Task Created', 'Task has been created successfully!');
    } catch (error) {
      addError('Create Task Failed', error instanceof Error ? error.message : 'Failed to create task');
    }
  };

  const handleUpdateTask = async (id: string, updates: any) => {
    try {
      await updateTask(id, updates);
      addSuccess('Task Updated', 'Task has been updated successfully!');
    } catch (error) {
      addError('Update Task Failed', error instanceof Error ? error.message : 'Failed to update task');
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id);
      addSuccess('Task Deleted', 'Task has been deleted successfully!');
    } catch (error) {
      addError('Delete Task Failed', error instanceof Error ? error.message : 'Failed to delete task');
    }
  };

  const handleSetFilters = (newFilters: Partial<typeof filters>) => {
    setFilters(newFilters);
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = !filters.searchTerm || 
      task.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      task.description?.toLowerCase().includes(filters.searchTerm.toLowerCase());
    
    const matchesStatus = filters.status === 'all' || task.status === filters.status;
    const matchesPriority = filters.priority === 'all' || task.priority === filters.priority;
    const matchesAssignee = filters.assignee === 'all' || 
      (filters.assignee === 'unassigned' && !task.assigneeId) ||
      task.assigneeId?.toString() === filters.assignee;

    return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
  });

  const getTaskStatusColor = (task: any) => TaskService.getTaskStatusColor(task);
  const getTaskPriorityColor = (task: any) => TaskService.getTaskPriorityColor(task);
  const isTaskOverdue = (task: any) => TaskService.isTaskOverdue(task);
  const getTaskProgress = (task: any) => TaskService.getTaskProgress(task);
  const getTaskStatusText = (task: any) => TaskService.getTaskStatusText(task);

  return {
    // State
    tasks: filteredTasks,
    selectedTask,
    isLoading,
    error,
    filters,
    user,
    
    // Computed
    canCreateTask,
    canEditTask,
    canDeleteTask,
    
    // Actions
    loadTasks: handleLoadTasks,
    getTask: handleGetTask,
    createTask: handleCreateTask,
    updateTask: handleUpdateTask,
    deleteTask: handleDeleteTask,
    setSelectedTask,
    setFilters: handleSetFilters,
    clearError,
    
    // Utilities
    getTaskStatusColor,
    getTaskPriorityColor,
    isTaskOverdue,
    getTaskProgress,
    getTaskStatusText
  };
}
