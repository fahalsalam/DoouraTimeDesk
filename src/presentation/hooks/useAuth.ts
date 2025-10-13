import { useUserStore } from '../stores/UserStore';
import { useNotificationStore } from '../stores/NotificationStore';
import { UserEntity } from '../../core/entities/User';

export function useAuth() {
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    error, 
    setUser, 
    clearUser, 
    setLoading, 
    setError, 
    loadUserFromStorage 
  } = useUserStore();

  const { addSuccess, addError } = useNotificationStore();

  const userEntity = user ? new UserEntity(user) : null;

  const handleLogin = (userData: any) => {
    try {
      setUser(userData);
      addSuccess('Login Successful', `Welcome back, ${userData.name || 'User'}!`);
    } catch (error) {
      addError('Login Failed', error instanceof Error ? error.message : 'Failed to login');
    }
  };

  const handleLogout = () => {
    try {
      clearUser();
      addSuccess('Logout Successful', 'You have been logged out successfully.');
    } catch (error) {
      addError('Logout Failed', error instanceof Error ? error.message : 'Failed to logout');
    }
  };

  const handleSetLoading = (loading: boolean) => {
    setLoading(loading);
  };

  const handleSetError = (error: string | null) => {
    setError(error);
  };

  const handleLoadUserFromStorage = () => {
    try {
      loadUserFromStorage();
    } catch (error) {
      addError('Load User Failed', error instanceof Error ? error.message : 'Failed to load user from storage');
    }
  };

  return {
    // State
    user,
    isAuthenticated,
    isLoading,
    error,
    userEntity,
    
    // Computed
    isAdmin: userEntity?.isAdmin() || false,
    canManageTasks: userEntity?.canManageTasks() || false,
    canViewAdminDashboard: userEntity?.canViewAdminDashboard() || false,
    displayName: userEntity?.getDisplayName() || 'User',
    userRole: userEntity?.getRole() || 'user',
    
    // Actions
    login: handleLogin,
    logout: handleLogout,
    setLoading: handleSetLoading,
    setError: handleSetError,
    loadUserFromStorage: handleLoadUserFromStorage
  };
}
