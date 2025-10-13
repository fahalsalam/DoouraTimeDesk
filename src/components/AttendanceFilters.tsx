"use client"

import * as React from "react"
import { Search, X, Calendar as CalendarIcon } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface AttendanceFiltersProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  selectedDate: Date | undefined
  onDateChange: (date: Date | undefined) => void
  statusFilter: string
  onStatusChange: (value: string) => void
  className?: string
}

export function AttendanceFilters({
  searchTerm,
  onSearchChange,
  selectedDate,
  onDateChange,
  statusFilter,
  onStatusChange
}: AttendanceFiltersProps) {
  return (
    <div className="flex items-center gap-4 bg-muted/30 rounded-lg px-6 py-3 border w-full max-w-4xl">
      {/* Search Input with Clear Icon */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or role..."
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

      {/* Date Filter */}
      <div className="flex-shrink-0 w-48 relative">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal h-9 border-0 bg-background/50 focus:bg-background"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, 'PPP') : 'Select date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={onDateChange}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        {selectedDate && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDateChange(undefined)}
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
        <Select value={statusFilter} onValueChange={onStatusChange}>
          <SelectTrigger className="w-full h-9 border-0 bg-background/50 focus:bg-background pr-8">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="checked-in">Checked In</SelectItem>
            <SelectItem value="checked-out">Checked Out</SelectItem>
            <SelectItem value="on-break">On Break</SelectItem>
          </SelectContent>
        </Select>
        {statusFilter !== 'all' && (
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
