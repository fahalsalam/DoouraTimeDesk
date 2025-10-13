"use client"

// Updated to use AdminTaskStatus and AdminTaskPriority types

import React, { createContext, useContext, useState, ReactNode } from 'react'
import { AdminTaskStatus, AdminTaskPriority } from '@/types/adminTask'

interface TaskManagementFilterContextType {
  searchTerm: string
  setSearchTerm: (value: string) => void
  filterStatus: AdminTaskStatus | 'all'
  setFilterStatus: (value: AdminTaskStatus | 'all') => void
  filterPriority: AdminTaskPriority | 'all'
  setFilterPriority: (value: AdminTaskPriority | 'all') => void
  filterUser: number | 'all' | 'unassigned'
  setFilterUser: (value: number | 'all' | 'unassigned') => void
}

const TaskManagementFilterContext = createContext<TaskManagementFilterContextType | undefined>(undefined)

interface TaskManagementFilterProviderProps {
  children: ReactNode
}

export function TaskManagementFilterProvider({ children }: TaskManagementFilterProviderProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<AdminTaskStatus | 'all'>('all')
  const [filterPriority, setFilterPriority] = useState<AdminTaskPriority | 'all'>('all')
  const [filterUser, setFilterUser] = useState<number | 'all' | 'unassigned'>('all')

  return (
    <TaskManagementFilterContext.Provider
      value={{
        searchTerm,
        setSearchTerm,
        filterStatus,
        setFilterStatus,
        filterPriority,
        setFilterPriority,
        filterUser,
        setFilterUser,
      }}
    >
      {children}
    </TaskManagementFilterContext.Provider>
  )
}

export function useTaskManagementFilters() {
  const context = useContext(TaskManagementFilterContext)
  if (context === undefined) {
    throw new Error('useTaskManagementFilters must be used within a TaskManagementFilterProvider')
  }
  return context
}
