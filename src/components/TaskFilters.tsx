"use client"

import * as React from "react"
import { Search, X } from "lucide-react"
import { TaskStatus } from "@/types/task"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface TaskFiltersProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  filterStatus: TaskStatus | 'all'
  onStatusChange: (value: TaskStatus | 'all') => void
  className?: string
}

export function TaskFilters({
  searchTerm,
  onSearchChange,
  filterStatus,
  onStatusChange
}: TaskFiltersProps) {
  return (
    <div className="flex items-center gap-4 bg-muted/30 rounded-lg px-6 py-3 border w-full max-w-4xl">
      {/* Search Input with Clear Icon */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tasks by title or description..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-10 w-full h-9 border-0 bg-background/50 focus:bg-background"
        />
        {searchTerm && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSearchChange('')}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-background/80"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {/* Separator */}
      <div className="h-6 w-px bg-border flex-shrink-0" />

      {/* Status Filter with Clear Icon */}
      <div className="flex-shrink-0 w-48 relative">
        <Select value={filterStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="w-full h-9 border-0 bg-background/50 focus:bg-background pr-8">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="backlog">Backlog</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="review">Review</SelectItem>
            <SelectItem value="done">Done</SelectItem>
          </SelectContent>
        </Select>
        {filterStatus !== 'all' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onStatusChange('all')}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-background/80"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  )
}
