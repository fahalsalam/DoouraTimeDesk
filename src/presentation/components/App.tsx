import { useState, useEffect } from 'react';
import { Toaster } from '@/components/ui/toaster';
import { Login } from '@/pages/Login';
import { CheckIn } from '@/pages/CheckIn';
import Layout from './Layout';
import { useAuth } from '../hooks/useAuth';
import { useNotificationStore } from '../stores/NotificationStore';

type AppState = 'login' | 'checkin' | 'main';

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('login');
  const [isLoading, setIsLoading] = useState(true);
  
  const { isAuthenticated, loadUserFromStorage } = useAuth();
  const { addSuccess, addError } = useNotificationStore();

  useEffect(() => {
    // Load user from storage on app start
    loadUserFromStorage();
    setIsLoading(false);
  }, [loadUserFromStorage]);

  useEffect(() => {
    // Update app state based on authentication
    if (isAuthenticated) {
      setCurrentState('main');
    } else {
      setCurrentState('login');
    }
  }, [isAuthenticated]);

  const handleLoginSuccess = (userData: any) => {
    setCurrentState('main');
    addSuccess('Login Successful', `Welcome back, ${userData.name || 'User'}!`);
  };

  const handleCheckIn = () => {
    setCurrentState('main');
    addSuccess('Check-in Successful', 'You have successfully checked in!');
  };

  const handleLogout = () => {
    setCurrentState('login');
    addSuccess('Logout Successful', 'You have been logged out successfully.');
  };

  const handleCheckOut = () => {
    setCurrentState('login');
    addSuccess('Check-out Successful', 'You have successfully checked out!');
  };

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <div className="App">
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
        <Toaster />
      </div>
    );
  }

  return (
    <div className="App">
      {currentState === 'login' && (
        <Login onLoginSuccess={handleLoginSuccess} />
      )}
      
      {currentState === 'checkin' && (
        <CheckIn 
          onCheckIn={handleCheckIn} 
          onLogout={handleLogout}
        />
      )}
      
      {currentState === 'main' && (
        <Layout onLogout={handleLogout} onCheckOut={handleCheckOut} />
      )}
      
      {/* Toast notifications */}
      <Toaster />
    </div>
  );
}
