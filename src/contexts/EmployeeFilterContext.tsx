"use client"

import { createContext, useContext, useState, ReactNode } from 'react'

interface EmployeeFilterContextType {
  searchTerm: string
  setSearchTerm: (value: string) => void
  statusFilter: string
  setStatusFilter: (value: string) => void
  departmentFilter: string
  setDepartmentFilter: (value: string) => void
}

const EmployeeFilterContext = createContext<EmployeeFilterContextType | undefined>(undefined)

export function EmployeeFilterProvider({ children }: { children: ReactNode }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')

  return (
    <EmployeeFilterContext.Provider
      value={{
        searchTerm,
        setSearchTerm,
        statusFilter,
        setStatusFilter,
        departmentFilter,
        setDepartmentFilter,
      }}
    >
      {children}
    </EmployeeFilterContext.Provider>
  )
}

export function useEmployeeFilters() {
  const context = useContext(EmployeeFilterContext)
  if (context === undefined) {
    throw new Error('useEmployeeFilters must be used within an EmployeeFilterProvider')
  }
  return context
}
