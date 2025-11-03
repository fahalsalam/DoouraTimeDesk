"use client"

import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface ProjectFiltersProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  filterStatus: 'active' | 'planning' | 'on-hold' | 'completed' | 'all'
  onStatusChange: (value: 'active' | 'planning' | 'on-hold' | 'completed' | 'all') => void
  className?: string
}

export function ProjectFilters({
  searchTerm,
  onSearchChange,
  filterStatus,
  onStatusChange
}: ProjectFiltersProps) {
  return (
    <div className="flex items-center gap-4 bg-card rounded-lg px-6 py-3 border border-border w-full max-w-4xl">
      {/* Search Input with Clear Icon */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search projects..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-10 w-full h-9"
        />
        {searchTerm && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSearchChange('')}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {/* Separator */}
      <div className="h-6 w-px bg-border flex-shrink-0" />

      {/* Status Filter with Clear Icon */}
      <div className="flex-shrink-0 w-40 relative">
        <Select value={filterStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="w-full h-9 pr-8">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="planning">Planning</SelectItem>
            <SelectItem value="on-hold">On Hold</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        {filterStatus !== 'all' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onStatusChange('all')}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  )
}

