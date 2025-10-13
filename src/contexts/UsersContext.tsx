"use client"

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react'
import { apiService } from '@/services/api'

interface User {
  id: number;
  name: string;
  email: string;
}

interface UsersContextType {
  users: User[];
  setUsers: (users: User[]) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  loadUsers: () => Promise<void>;
}

const UsersContext = createContext<UsersContextType | undefined>(undefined)

interface UsersProviderProps {
  children: ReactNode
}

export function UsersProvider({ children }: UsersProviderProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiService.authenticatedRequest<any>('/getAllusers');
      
      if (data.success && data.data) {
        const mappedUsers = data.data
          .filter((user: any) => user.isActive)
          .map((user: any) => ({
            id: user.userId,
            name: user.userName,
            email: user.email
          }));
        setUsers(mappedUsers);
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <UsersContext.Provider
      value={{
        users,
        setUsers,
        loading,
        setLoading,
        loadUsers
      }}
    >
      {children}
    </UsersContext.Provider>
  )
}

export function useUsers() {
  const context = useContext(UsersContext)
  if (context === undefined) {
    throw new Error('useUsers must be used within a UsersProvider')
  }
  return context
}
