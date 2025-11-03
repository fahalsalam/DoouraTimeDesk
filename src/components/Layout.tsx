import { useState, useEffect, useRef } from 'react';
import { Plus, Menu, Settings, LogOut, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AppSidebar } from '@/components/app-sidebar';
import { TaskFilters } from '@/components/TaskFilters';
import { TaskManagementFilters } from '@/components/TaskManagementFilters';
import { AttendanceFilters } from '@/components/AttendanceFilters';
import { ProjectFilters } from '@/components/ProjectFilters';
import { TaskFilterProvider, useTaskFilters } from '@/contexts/TaskFilterContext';
import { TaskManagementFilterProvider, useTaskManagementFilters } from '@/contexts/TaskManagementFilterContext';
import { AttendanceFilterProvider, useAttendanceFilters } from '@/contexts/AttendanceFilterContext';
import { EmployeeFilterProvider, useEmployeeFilters } from '@/contexts/EmployeeFilterContext';
import { ProjectFilterProvider, useProjectFilters } from '@/contexts/ProjectFilterContext';
import { EmployeeFilters } from '@/components/EmployeeFilters';
import { UsersProvider, useUsers } from '@/contexts/UsersContext';
import { AdminTaskStatus, AdminTaskPriority } from '@/types/adminTask';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import Dashboard from '@/pages/Dashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import CheckInOutPage from '@/pages/CheckInOutPage';
import EmployeesPage from '@/pages/EmployeesPage';
import Tasks from '@/pages/Tasks';
import TaskManagement, { TaskManagementRef } from '@/pages/TaskManagement';
import ProjectManagement from '@/pages/ProjectManagement';
import CreateProject from '@/pages/CreateProject';
import TaskDetailsPage from '@/pages/TaskDetailsPage';
import Screenshot from '@/pages/Screenshot';
import History from '@/pages/History';
import { AdminTask } from '@/types/adminTask';

import { sessionService } from '@/services/sessionService';
import { notificationService } from '@/services/notificationService';
import { apiService } from '@/services/api';
import { tokenService } from '@/services/tokenService';



interface LayoutProps {
  onLogout: () => void;
  onCheckOut?: () => void;
  onCreateTask?: () => void;
}

// Header component that can access task filters context
function HeaderContent({ 
  currentPage, 
  getPageTitle, 
  onCreateTask, 
  selectedTask, 
  onBack,
  onToggleSidebar,
  onLogout,
  employeeName,
  onPageChange
}: {
  currentPage: string;
  getPageTitle: () => string;
  onCreateTask?: () => void;
  selectedTask?: AdminTask | null;
  onBack?: () => void;
  onToggleSidebar: () => void;
  onLogout: () => void;
  employeeName: string;
  onPageChange: (page: string) => void;
}) {
  const { users, loading } = useUsers();
  const taskFilters = useTaskFilters();
  const taskManagementFilters = useTaskManagementFilters();
  const attendanceFilters = useAttendanceFilters();
  const employeeFilters = useEmployeeFilters();
  const projectFilters = useProjectFilters();
  const userProfile = sessionService.getUserProfile();
  const userRole = userProfile?.role || 'Employee';
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogout = () => {
    setShowLogoutDialog(true);
  };

  const confirmLogout = () => {
    setShowLogoutDialog(false);
    onLogout();
  };

  return (
    <header className="bg-card border-b">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left Section */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </Button>
            {/* Back Button */}
            {currentPage === 'taskdetails' && onBack && (
              <Button
                variant="outline"
                size="sm"
                onClick={onBack}
                className="flex items-center gap-2 border-gray-300 hover:bg-gray-50"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back</span>
              </Button>
            )}

            {/* Page Title - Desktop */}
            <div className="hidden md:block">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-primary rounded-full"></div>
                <h1 className="text-xl font-bold text-foreground tracking-tight">
                  {getPageTitle()}
                </h1>
                {currentPage === 'taskdetails' && selectedTask && (
                  <span className="text-sm text-muted-foreground">
                    • {selectedTask.title}
                  </span>
                )}
              </div>
            </div>

            {/* Page Title - Mobile */}
            <div className="md:hidden">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 bg-primary rounded-full"></div>
                <h1 className="text-lg font-bold text-foreground">
                  {getPageTitle()}
                </h1>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {/* Filters Section */}
            {currentPage === 'tasks' && (
              <>
                <div className="hidden md:flex items-center space-x-2">
                  <TaskFilters
                    searchTerm={taskFilters.searchTerm}
                    onSearchChange={taskFilters.setSearchTerm}
                    filterStatus={taskFilters.filterStatus}
                    onStatusChange={taskFilters.setFilterStatus}
                  />
                </div>
                <Separator orientation="vertical" className="h-6 hidden md:block" />
              </>
            )}

            {currentPage === 'taskmanagement' && (
              <>
                <div className="hidden md:flex items-center space-x-2">
                  <TaskManagementFilters
                    searchTerm={taskManagementFilters.searchTerm}
                    onSearchChange={taskManagementFilters.setSearchTerm}
                    filterStatus={taskManagementFilters.filterStatus as AdminTaskStatus | 'all'}
                    onStatusChange={taskManagementFilters.setFilterStatus as (value: AdminTaskStatus | 'all') => void}
                    filterPriority={taskManagementFilters.filterPriority as AdminTaskPriority | 'all'}
                    onPriorityChange={taskManagementFilters.setFilterPriority as (value: AdminTaskPriority | 'all') => void}
                    filterUser={taskManagementFilters.filterUser as number | 'all' | 'unassigned'}
                    onUserChange={taskManagementFilters.setFilterUser as (value: number | 'all' | 'unassigned') => void}
                    users={users}
                    loading={loading}
                  />
                </div>
                <Separator orientation="vertical" className="h-6 hidden md:block" />
              </>
            )}

            {currentPage === 'checkinout' && (
              <>
                <div className="hidden md:flex items-center space-x-2">
                  <AttendanceFilters
                    searchTerm={attendanceFilters.searchTerm}
                    onSearchChange={attendanceFilters.setSearchTerm}
                    selectedDate={attendanceFilters.selectedDate}
                    onDateChange={attendanceFilters.setSelectedDate}
                    statusFilter={attendanceFilters.statusFilter}
                    onStatusChange={attendanceFilters.setStatusFilter}
                  />
                </div>
                <Separator orientation="vertical" className="h-6 hidden md:block" />
              </>
            )}

            {currentPage === 'employees' && (
              <>
                <div className="hidden md:flex items-center space-x-2">
                  <EmployeeFilters
                    searchTerm={employeeFilters.searchTerm}
                    onSearchChange={employeeFilters.setSearchTerm}
                    statusFilter={employeeFilters.statusFilter}
                    onStatusChange={employeeFilters.setStatusFilter}
                    departmentFilter={employeeFilters.departmentFilter}
                    onDepartmentChange={employeeFilters.setDepartmentFilter}
                  />
                </div>
                <Separator orientation="vertical" className="h-6 hidden md:block" />
              </>
            )}

            {currentPage === 'projectmanagement' && (
              <>
                <div className="hidden md:flex items-center space-x-2">
                  <ProjectFilters
                    searchTerm={projectFilters.searchTerm}
                    onSearchChange={projectFilters.setSearchTerm}
                    filterStatus={projectFilters.filterStatus}
                    onStatusChange={projectFilters.setFilterStatus}
                  />
                </div>
                <Separator orientation="vertical" className="h-6 hidden md:block" />
              </>
            )}

            {/* Action Buttons */}
            {currentPage === 'taskmanagement' && onCreateTask && (
              <>
                <Button 
                  onClick={onCreateTask} 
                  className="hidden md:flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-2 shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Task</span>
                </Button>
                <Separator orientation="vertical" className="h-6 hidden md:block" />
              </>
            )}

            {currentPage === 'employees' && (
              <>
                <Button 
                  onClick={() => {
                    const event = new CustomEvent('openCreateEmployeeDialog');
                    window.dispatchEvent(event);
                  }}
                  className="hidden md:flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-2 shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Employee</span>
                </Button>
                <Separator orientation="vertical" className="h-6 hidden md:block" />
              </>
            )}

            {currentPage === 'projectmanagement' && (
              <>
                <Button 
                  onClick={() => {
                    onPageChange('createproject');
                  }}
                  className="hidden md:flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-2 shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Project</span>
                </Button>
                <Separator orientation="vertical" className="h-6 hidden md:block" />
              </>
            )}

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-primary">
                      {employeeName?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-medium">{employeeName || 'User'}</div>
                    <div className="text-xs text-muted-foreground">{userRole}</div>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to logout? You will need to sign in again to access the application.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmLogout} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Yes, Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}

export default function Layout({ onLogout, onCheckOut }: LayoutProps) {
  // Start with different page based on user role
  const [currentPage, setCurrentPage] = useState(() => {
    return sessionService.isAdmin() ? 'admindashboard' : 'dashboard';
  });
  const [employeeName, setEmployeeName] = useState('');
  const [selectedTask, setSelectedTask] = useState<AdminTask | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const taskManagementRef = useRef<TaskManagementRef>(null);

  // Setup token validation and logout callback
  useEffect(() => {
    // Set up the logout callback for token expiration
    apiService.setLogoutCallback(() => {
      console.log('🔄 [TOKEN] Logout callback triggered due to token expiration');
      onLogout();
    });

    // Start periodic token validation
    tokenService.startTokenValidation();

    // Validate token on component mount
    const token = localStorage.getItem('auth_token');
    if (token && !tokenService.validateToken(token)) {
      console.log('🔄 [TOKEN] Token is invalid on mount, logging out');
      onLogout();
    }

    // Cleanup on unmount
    return () => {
      tokenService.stopTokenValidation();
    };
  }, [onLogout]);

  const handlePageChange = (page: string) => {
    setCurrentPage(page);
  };

  useEffect(() => {
    // Get employee name from sessionService (which uses API user data)
    setEmployeeName(sessionService.getEmployeeName());
    
    // Add some demo notifications for testing
    setTimeout(() => {
      const isAdmin = sessionService.isAdmin();
      notificationService.addSuccess(
        'Welcome to Dooura TimeDesk!',
        isAdmin 
          ? 'Admin dashboard loaded successfully. You can monitor team performance and manage tasks.'
          : 'Your time tracking session has started successfully.',
        {
          label: isAdmin ? 'View Admin Dashboard' : 'View Dashboard',
          onClick: () => handlePageChange(isAdmin ? 'admindashboard' : 'dashboard')
        }
      );
    }, 1000);

    setTimeout(() => {
      notificationService.addInfo(
        'New Feature Available',
        'Screenshot monitoring is now available in the Screenshots tab.',
        {
          label: 'Check it out',
          onClick: () => handlePageChange('screenshot')
        }
      );
    }, 3000);

    // Only show break reminder for non-admin users
    if (!sessionService.isAdmin()) {
      setTimeout(() => {
        notificationService.addWarning(
          'Break Reminder',
          'You\'ve been working for 2 hours. Consider taking a break.',
          {
            label: 'Take Break',
            onClick: () => {
              // This would trigger a break in the dashboard
              handlePageChange('dashboard');
            }
          }
        );
      }, 5000);
    }

    // Optionally, listen for session/user changes if needed
  }, []);

  const handleCreateTask = () => {
    taskManagementRef.current?.openCreateDialog();
  };

  const handleViewTask = (task: AdminTask) => {
    setSelectedTask(task);
    setCurrentPage('taskdetails');
  };

  const handleEditTask = (task: AdminTask) => {
    setSelectedTask(null);
    setCurrentPage('taskmanagement');
    // The TaskManagement component will handle opening the edit dialog
    setTimeout(() => {
      taskManagementRef.current?.openEditDialog(task);
    }, 100);
  };

  const handleDeleteTask = (taskId: string) => {
    // The TaskManagement component will handle the deletion
    taskManagementRef.current?.deleteTask(taskId);
    setSelectedTask(null);
    setCurrentPage('taskmanagement');
  };

  const handleBackFromTaskDetails = () => {
    setSelectedTask(null);
    setCurrentPage('taskmanagement');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onLogout={onLogout} onCheckOut={onCheckOut} />;
      case 'admindashboard':
        return <AdminDashboard />;
      case 'attendance':
      case 'checkinout':
        return <CheckInOutPage />;
      case 'employees':
        return <EmployeesPage />;
      case 'tasks':
        return <Tasks />;
      case 'taskmanagement':
        return <TaskManagement ref={taskManagementRef} onViewTask={handleViewTask} />;
      case 'projectmanagement':
        return <ProjectManagement />;
      case 'createproject':
        return <CreateProject onBack={() => setCurrentPage('projectmanagement')} />;
      case 'taskdetails':
        return selectedTask ? (
          <TaskDetailsPage 
            task={selectedTask} 
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onBack={handleBackFromTaskDetails}
          />
        ) : (
          <TaskManagement ref={taskManagementRef} onViewTask={handleViewTask} />
        );
      case 'screenshot':
        return <Screenshot />;
      case 'history':
        return <History onLogout={onLogout} />;
      default:
        return sessionService.isAdmin() ? <AdminDashboard /> : <Dashboard onLogout={onLogout} onCheckOut={onCheckOut} />;
    }
  };

  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard':
        return 'Dashboard';
      case 'admindashboard':
        return 'Admin Dashboard';
      case 'attendance':
      case 'checkinout':
        return 'Check-in & Check-out Records';
      case 'employees':
        return 'Employees';
      case 'tasks':
        return 'Tasks';
      case 'taskmanagement':
        return 'Task Management';
      case 'projectmanagement':
        return 'Project Management';
      case 'createproject':
        return 'Create New Project';
      case 'taskdetails':
        return selectedTask ? `Task: ${selectedTask.title}` : 'Task Details';
      case 'screenshot':
        return 'Screenshots';
      case 'history':
        return 'History';
      default:
        return sessionService.isAdmin() ? 'Admin Dashboard' : 'Dashboard';
    }
  };

  return (
    <TaskFilterProvider>
      <TaskManagementFilterProvider>
        <AttendanceFilterProvider>
          <EmployeeFilterProvider>
            <ProjectFilterProvider>
              <UsersProvider>
              <div className="flex h-screen overflow-hidden">
                <AppSidebar 
                  currentPage={currentPage}
                  onPageChange={handlePageChange}
                  employeeName={employeeName}
                  sidebarOpen={sidebarOpen}
                  onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
                />
                <div className="flex flex-1 flex-col overflow-hidden">
                  <HeaderContent 
                    currentPage={currentPage}
                    getPageTitle={getPageTitle}
                    onCreateTask={handleCreateTask}
                    selectedTask={selectedTask}
                    onBack={currentPage === 'taskdetails' ? handleBackFromTaskDetails : undefined}
                    onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
                    onLogout={onLogout}
                    employeeName={employeeName}
                    onPageChange={handlePageChange}
                  />
                  <div className="flex-1 overflow-auto p-4">
                    <div className="flex flex-col gap-4">
                      {renderPage()}
                    </div>
                  </div>
                </div>
              </div>
              </UsersProvider>
            </ProjectFilterProvider>
          </EmployeeFilterProvider>
        </AttendanceFilterProvider>
      </TaskManagementFilterProvider>
    </TaskFilterProvider>
  );
}