import { useState, useEffect } from 'react';
import Login from '@/pages/Login';
import CheckIn from '@/pages/CheckIn';
import Layout from '@/components/Layout';
import { apiService } from '@/services/api';
import { sessionService } from '@/services/sessionService';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/contexts/ThemeContext';

type AppState = 'login' | 'checkin' | 'main';

function App() {
  const [currentState, setCurrentState] = useState<AppState>('login');
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication status on app load/refresh
  useEffect(() => {
    const checkAuthStatus = async () => {
      // Check if user is already authenticated
      if (apiService.isAuthenticated() && apiService.getUserData()) {
        // User is authenticated, go directly to main dashboard
        setCurrentState('main');
        
        // Restore check-in state if there's an active session
        const currentSession = sessionService.getCurrentSession();
        if (currentSession && window.electronAPI?.setCheckedIn) {
          await window.electronAPI.setCheckedIn();
          console.log('✅ [APP] Restored check-in state - Close button disabled');
        }
      } else {
        // User is not authenticated, show login
        setCurrentState('login');
      }
      // Set loading to false after determining the correct state
      setIsLoading(false);
    };

    checkAuthStatus();
  }, []);

  // Listen for upload attempts from main process
  useEffect(() => {
    const handleUploadAttempt = (_event: any, data: any) => {
      console.log('🌐 [RENDERER] Upload attempt received:', data);
      
      if (data.type === 'upload-start') {
        console.log('🌐 [RENDERER] ===========================================');
        console.log('🌐 [RENDERER] UPLOAD STARTED');
        console.log('🌐 [RENDERER] ===========================================');
        console.log('🌐 [RENDERER] API URL:', data.data.apiUrl);
        console.log('🌐 [RENDERER] Filename:', data.data.filename);
        console.log('🌐 [RENDERER] User ID:', data.data.userId);
        console.log('🌐 [RENDERER] Session ID:', data.data.sessionId);
        console.log('🌐 [RENDERER] Employee Name:', data.data.empName);
        console.log('🌐 [RENDERER] Timestamp:', data.timestamp);
        console.log('🌐 [RENDERER] ===========================================');
      } else if (data.type === 'upload-complete') {
        console.log('🌐 [RENDERER] ===========================================');
        console.log('🌐 [RENDERER] UPLOAD COMPLETED');
        console.log('🌐 [RENDERER] ===========================================');
        console.log('🌐 [RENDERER] Success:', data.result.success);
        console.log('🌐 [RENDERER] Message:', data.result.message);
        console.log('🌐 [RENDERER] Error:', data.result.error);
        console.log('🌐 [RENDERER] Status Code:', data.result.statusCode);
        console.log('🌐 [RENDERER] Timestamp:', data.timestamp);
        console.log('🌐 [RENDERER] ===========================================');
      } else if (data.type === 'upload-error') {
        console.log('🌐 [RENDERER] ===========================================');
        console.log('🌐 [RENDERER] UPLOAD ERROR');
        console.log('🌐 [RENDERER] ===========================================');
        console.log('🌐 [RENDERER] Error:', data.error);
        console.log('🌐 [RENDERER] Timestamp:', data.timestamp);
        console.log('🌐 [RENDERER] ===========================================');
      }
    };

    // Add event listener for upload attempts
    if (window.electronAPI && 'onUploadAttempt' in window.electronAPI) {
      (window.electronAPI as any).onUploadAttempt?.(handleUploadAttempt);
    }

    return () => {
      // Cleanup if needed
    };
  }, []);

  const handleLoginSuccess = () => {
    // Check if user is admin - bypass check-in page for admins
    if (sessionService.isAdmin()) {
      setCurrentState('main');
    } else {
      setCurrentState('checkin');
    }
  };

  const handleCheckIn = () => {
    setCurrentState('main');
  };

  const handleLogout = async () => {
    // Set checked-out state to enable close button
    if (window.electronAPI?.setCheckedOut) {
      await window.electronAPI.setCheckedOut();
      console.log('✅ [LOGOUT] Close button enabled - user logged out');
    }
    
    // Clear API token and user data
    apiService.logout();
    setCurrentState('login');
  };

  const handleCheckOut = () => {
    // Clear API token and user data after successful check-out
    apiService.logout();
    setCurrentState('login');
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
    <ThemeProvider>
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
    </ThemeProvider>
  );
}

export default App;
