import React from 'react';
import { sessionService } from '@/services/sessionService';

interface RoleGuardProps {
  allowedRoles: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * RoleGuard component - Controls access to UI elements based on user roles
 * 
 * Usage examples:
 * <RoleGuard allowedRoles={['admin']}>
 *   <AdminPanel />
 * </RoleGuard>
 * 
 * <RoleGuard allowedRoles={['admin', 'manager']}>
 *   <ManagerTools />
 * </RoleGuard>
 */
export const RoleGuard: React.FC<RoleGuardProps> = ({ 
  allowedRoles, 
  children, 
  fallback = null 
}) => {
  const userProfile = sessionService.getUserProfile();
  const userRole = userProfile?.role?.toLowerCase() || '';
  
  // Check if user has any of the allowed roles
  const hasAccess = allowedRoles.some(role => 
    role.toLowerCase() === userRole
  );
  
  return hasAccess ? <>{children}</> : <>{fallback}</>;
};

/**
 * Hook to check user roles in components
 */
export const useUserRole = () => {
  const userProfile = sessionService.getUserProfile();
  
  return {
    role: userProfile?.role || 'Employee',
    isAdmin: sessionService.isAdmin(),
    isManager: sessionService.isManager(),
    hasRole: (role: string) => sessionService.hasRole(role),
    userProfile
  };
};