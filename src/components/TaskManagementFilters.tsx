"use client"

import { Search, X } from "lucide-react"
import { AdminTaskPriority, AdminTaskStatus } from "@/types/adminTask"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface User {
  id: number;
  name: string;
  email: string;
}

interface TaskManagementFiltersProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  filterStatus: AdminTaskStatus | 'all'
  onStatusChange: (value: AdminTaskStatus | 'all') => void
  filterPriority: AdminTaskPriority | 'all'
  onPriorityChange: (value: AdminTaskPriority | 'all') => void
  filterUser: number | 'all' | 'unassigned'
  onUserChange: (value: number | 'all' | 'unassigned') => void
  users: User[]
  loading?: boolean
  className?: string
}

export function TaskManagementFilters({
  searchTerm,
  onSearchChange,
  filterStatus,
  onStatusChange,
  filterPriority,
  onPriorityChange,
  filterUser,
  onUserChange,
  users,
  loading = false,
}: TaskManagementFiltersProps) {
  return (
    <div className="flex items-center gap-4 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-lg px-6 py-3 border border-blue-200/50 w-full max-w-4xl">
      {/* Search Input with Clear Icon */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-blue-600" />
        <Input
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-10 w-full h-9 border border-blue-200/60 bg-white/80 focus:bg-white focus:border-blue-400"
        />
        {searchTerm && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSearchChange('')}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-white/90"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {/* Separator */}
      <div className="h-6 w-px bg-blue-300/50 flex-shrink-0" />

      {/* Status Filter with Clear Icon */}
      <div className="flex-shrink-0 w-40 relative">
        <Select value={filterStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="w-full h-9 border border-green-200/60 bg-white/80 focus:bg-white focus:border-green-400 pr-8">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="review">Review</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="on-hold">On Hold</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        {filterStatus !== 'all' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onStatusChange('all')}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-white/90"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {/* Priority Filter with Clear Icon */}
      <div className="flex-shrink-0 w-40 relative">
        <Select value={filterPriority} onValueChange={onPriorityChange}>
          <SelectTrigger className="w-full h-9 border border-orange-200/60 bg-white/80 focus:bg-white focus:border-orange-400 pr-8">
            <SelectValue placeholder="All Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
          </SelectContent>
        </Select>
        {filterPriority !== 'all' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPriorityChange('all')}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-white/90"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {/* User Filter with Clear Icon */}
      <div className="flex-shrink-0 w-40 relative">
        <Select 
          value={filterUser?.toString() || 'all'} 
          onValueChange={(value) => onUserChange(value === 'all' ? 'all' : value === 'unassigned' ? 'unassigned' : parseInt(value))}
        >
          <SelectTrigger className="w-full h-9 border border-purple-200/60 bg-white/80 focus:bg-white focus:border-purple-400 pr-8">
            <SelectValue placeholder="All Users" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Users</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {loading ? (
              <SelectItem value="loading" disabled>Loading users...</SelectItem>
            ) : (
              users.map((user) => (
                <SelectItem key={user.id} value={user.id.toString()}>
                  {user.name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        {filterUser !== 'all' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onUserChange('all')}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-white/90"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  )
}
