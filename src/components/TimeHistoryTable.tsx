"use client"

import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, Clock, Coffee, UtensilsCrossed, Calendar, Filter } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

// Sample time tracking data
const timeData: TimeEntry[] = [
  {
    id: "1",
    date: "2024-01-15",
    checkIn: "09:00 AM",
    checkOut: "06:00 PM",
    workingTime: "8h 00m",
    breakTime: "1h 30m",
    lunchTime: "1h 00m",
    status: "completed",
    totalHours: 8.5,
  },
  {
    id: "2",
    date: "2024-01-14",
    checkIn: "09:15 AM",
    checkOut: "05:45 PM",
    workingTime: "7h 45m",
    breakTime: "1h 15m",
    lunchTime: "1h 00m",
    status: "completed",
    totalHours: 7.75,
  },
  {
    id: "3",
    date: "2024-01-13",
    checkIn: "09:30 AM",
    checkOut: "06:30 PM",
    workingTime: "8h 15m",
    breakTime: "1h 45m",
    lunchTime: "1h 00m",
    status: "completed",
    totalHours: 8.25,
  },
  {
    id: "4",
    date: "2024-01-12",
    checkIn: "09:00 AM",
    checkOut: "04:00 PM",
    workingTime: "6h 00m",
    breakTime: "1h 00m",
    lunchTime: "1h 00m",
    status: "partial",
    totalHours: 6,
  },
  {
    id: "5",
    date: "2024-01-11",
    checkIn: "08:45 AM",
    checkOut: "05:15 PM",
    workingTime: "7h 30m",
    breakTime: "1h 30m",
    lunchTime: "1h 00m",
    status: "completed",
    totalHours: 7.5,
  },
]

export type TimeEntry = {
  id: string
  date: string
  checkIn: string
  checkOut: string
  workingTime: string
  breakTime: string
  lunchTime: string
  status: "completed" | "partial" | "in-progress"
  totalHours: number
}

export const timeColumns: ColumnDef<TimeEntry>[] = [
  {
    accessorKey: "date",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2 lg:px-3"
        >
          <Calendar className="mr-2 h-4 w-4" />
          Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue("date"))
      return (
        <div className="font-medium">
          {date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
          })}
        </div>
      )
    },
  },
  {
    accessorKey: "checkIn",
    header: "Check In",
    cell: ({ row }) => (
      <div className="flex items-center space-x-2">
        <Clock className="h-4 w-4 text-green-600" />
        <span>{row.getValue("checkIn")}</span>
      </div>
    ),
  },
  {
    accessorKey: "checkOut",
    header: "Check Out",
    cell: ({ row }) => (
      <div className="flex items-center space-x-2">
        <Clock className="h-4 w-4 text-red-600" />
        <span>{row.getValue("checkOut")}</span>
      </div>
    ),
  },
  {
    accessorKey: "workingTime",
    header: "Working Time",
    cell: ({ row }) => (
      <Badge variant="info" className="font-mono">
        {row.getValue("workingTime")}
      </Badge>
    ),
  },
  {
    accessorKey: "breakTime",
    header: "Break Time",
    cell: ({ row }) => (
      <div className="flex items-center space-x-2">
        <Coffee className="h-4 w-4 text-orange-600" />
        <Badge variant="warning" className="font-mono">
          {row.getValue("breakTime")}
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: "lunchTime",
    header: "Lunch Time",
    cell: ({ row }) => (
      <div className="flex items-center space-x-2">
        <UtensilsCrossed className="h-4 w-4 text-purple-600" />
        <Badge variant="secondary" className="font-mono">
          {row.getValue("lunchTime")}
        </Badge>
      </div>
    ),
  },
]

export function TimeHistoryTable() {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  )
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({})
  const [dateFilter, setDateFilter] = React.useState<string>("")

  // Filter data based on date
  const filteredData = React.useMemo(() => {
    if (!dateFilter) return timeData;
    return timeData.filter(entry => 
      entry.date.includes(dateFilter)
    );
  }, [dateFilter]);

  const table = useReactTable({
    data: filteredData,
    columns: timeColumns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
    },
  })

  // Calculate summary statistics based on filtered data
  const totalWorkingHours = filteredData.reduce((sum, entry) => sum + entry.totalHours, 0)
  const completedDays = filteredData.filter(entry => entry.status === 'completed').length
  const averageHours = filteredData.length > 0 ? totalWorkingHours / filteredData.length : 0

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Working Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWorkingHours.toFixed(1)}h</div>
            <p className="text-xs text-muted-foreground">
              {completedDays} completed days
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Daily Hours</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageHours.toFixed(1)}h</div>
            <p className="text-xs text-muted-foreground">
              Last {timeData.length} days
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <Coffee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round((completedDays / timeData.length) * 100)}%</div>
            <p className="text-xs text-muted-foreground">
              Full day completion
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Time Tracking History</CardTitle>
          <CardDescription>
            View and manage your daily time tracking records
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full">
            <div className="flex items-center gap-4 py-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Input
                  type="date"
                  placeholder="Filter by date..."
                  value={dateFilter}
                  onChange={(event) => setDateFilter(event.target.value)}
                  className="max-w-xs"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDateFilter("")}
                disabled={!dateFilter}
              >
                Clear Filter
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="ml-auto">
                    Columns <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {table
                    .getAllColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => {
                      return (
                        <DropdownMenuCheckboxItem
                          key={column.id}
                          className="capitalize"
                          checked={column.getIsVisible()}
                          onCheckedChange={(value) =>
                            column.toggleVisibility(!!value)
                          }
                        >
                          {column.id}
                        </DropdownMenuCheckboxItem>
                      )
                    })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                        return (
                          <TableHead key={header.id}>
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </TableHead>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && "selected"}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={timeColumns.length}
                        className="h-24 text-center"
                      >
                        No results.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="flex items-center justify-between space-x-2 py-4">
              <div className="text-muted-foreground text-sm">
                Showing {filteredData.length} of {timeData.length} entries
              </div>
              <div className="space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
