import { useNavigationStore } from '../stores/NavigationStore';
import { useAuth } from './useAuth';

export function useNavigation() {
  const { 
    currentPage, 
    selectedTask, 
    setCurrentPage, 
    setSelectedTask, 
    navigateToTask, 
    navigateBack 
  } = useNavigationStore();

  const { isAdmin } = useAuth();

  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard':
        return 'Dashboard';
      case 'admindashboard':
        return 'Admin Dashboard';
      case 'checkinout':
        return 'Check-in & Check-out Records';
      case 'tasks':
        return 'Tasks';
      case 'taskmanagement':
        return 'Task Management';
    case 'projectmanagement':
      return 'Project Management';
      case 'taskdetails':
        return selectedTask ? `Task: ${selectedTask.title}` : 'Task Details';
      case 'screenshot':
        return 'Screenshots';
      case 'history':
        return 'History';
      default:
        return isAdmin ? 'Admin Dashboard' : 'Dashboard';
    }
  };

  const canCreateTask = currentPage === 'taskmanagement';
  const canViewTaskDetails = currentPage === 'taskdetails' && selectedTask;
  const canGoBack = currentPage === 'taskdetails';

  const handlePageChange = (page: string) => {
    setCurrentPage(page);
  };

  const handleViewTask = (task: any) => {
    navigateToTask(task);
  };

  const handleEditTask = (_task: any) => {
    setSelectedTask(null);
    setCurrentPage('taskmanagement');
    // The TaskManagement component will handle opening the edit dialog
    setTimeout(() => {
      // This would be handled by the TaskManagement component
    }, 100);
  };

  const handleDeleteTask = (_taskId: string) => {
    // This would be handled by the TaskManagement component
    setSelectedTask(null);
    setCurrentPage('taskmanagement');
  };

  const handleBackFromTaskDetails = () => {
    navigateBack();
  };

  return {
    // State
    currentPage,
    selectedTask,
    
    // Computed
    pageTitle: getPageTitle(),
    canCreateTask,
    canViewTaskDetails,
    canGoBack,
    
    // Actions
    setCurrentPage: handlePageChange,
    viewTask: handleViewTask,
    editTask: handleEditTask,
    deleteTask: handleDeleteTask,
    goBack: handleBackFromTaskDetails
  };
}
