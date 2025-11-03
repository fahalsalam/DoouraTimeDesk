"use client"

import React, { createContext, useContext, useState, ReactNode } from 'react'

interface ProjectFilterContextType {
  searchTerm: string
  setSearchTerm: (value: string) => void
  filterStatus: 'active' | 'planning' | 'on-hold' | 'completed' | 'all'
  setFilterStatus: (value: 'active' | 'planning' | 'on-hold' | 'completed' | 'all') => void
}

interface ProjectFilterProviderProps {
  children: ReactNode
}

const ProjectFilterContext = createContext<ProjectFilterContextType | undefined>(undefined)

export function ProjectFilterProvider({ children }: ProjectFilterProviderProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'active' | 'planning' | 'on-hold' | 'completed' | 'all'>('all')

  return (
    <ProjectFilterContext.Provider
      value={{
        searchTerm,
        setSearchTerm,
        filterStatus,
        setFilterStatus,
      }}
    >
      {children}
    </ProjectFilterContext.Provider>
  )
}

export function useProjectFilters() {
  const context = useContext(ProjectFilterContext)
  if (context === undefined) {
    throw new Error('useProjectFilters must be used within a ProjectFilterProvider')
  }
  return context
}

