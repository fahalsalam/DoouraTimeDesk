"use client"

import * as React from "react"
import { TaskStatus } from "@/types/task"

interface TaskFilterContextType {
  searchTerm: string
  setSearchTerm: (value: string) => void
  filterStatus: TaskStatus | 'all'
  setFilterStatus: (value: TaskStatus | 'all') => void
  clearFilters: () => void
}

const TaskFilterContext = React.createContext<TaskFilterContextType | undefined>(undefined)

export function TaskFilterProvider({ children }: { children: React.ReactNode }) {
  const [searchTerm, setSearchTerm] = React.useState('')
  const [filterStatus, setFilterStatus] = React.useState<TaskStatus | 'all'>('all')

  const clearFilters = React.useCallback(() => {
    setSearchTerm('')
    setFilterStatus('all')
  }, [])

  const value = React.useMemo(() => ({
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    clearFilters
  }), [searchTerm, filterStatus, clearFilters])

  return (
    <TaskFilterContext.Provider value={value}>
      {children}
    </TaskFilterContext.Provider>
  )
}

export function useTaskFilters() {
  const context = React.useContext(TaskFilterContext)
  if (context === undefined) {
    throw new Error('useTaskFilters must be used within a TaskFilterProvider')
  }
  return context
}
