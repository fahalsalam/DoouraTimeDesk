"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Building,
  UserCheck,
  UserX,
  MoreHorizontal,
  Users,
  Activity,
  Clock,
  TrendingUp
} from 'lucide-react'
import { toast } from 'sonner'
import { useEmployeeFilters } from '@/contexts/EmployeeFilterContext'

interface Employee {
  id: number
  name: string
  email: string
  phone: string
  position: string
  department: string
  status: 'active' | 'inactive' | 'on-leave'
  hireDate: string
  avatar?: string
  address?: string
  manager?: string
}

const departments = [
  'Engineering',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Operations',
  'Support'
]

const positions = [
  'Software Engineer',
  'Senior Software Engineer',
  'Team Lead',
  'Product Manager',
  'Marketing Manager',
  'Sales Representative',
  'HR Manager',
  'Finance Manager',
  'Operations Manager',
  'Support Specialist'
]

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([])
  const { searchTerm, statusFilter, departmentFilter } = useEmployeeFilters()
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [deleteEmployeeId, setDeleteEmployeeId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCardVisible, setIsCardVisible] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    status: 'active' as 'active' | 'inactive' | 'on-leave',
    hireDate: '',
    address: '',
    manager: ''
  })

  // Listen for custom event from Layout header button
  useEffect(() => {
    const handleOpenCreateDialog = () => {
      setIsCreateDialogOpen(true);
    };

    window.addEventListener('openCreateEmployeeDialog', handleOpenCreateDialog);
    return () => {
      window.removeEventListener('openCreateEmployeeDialog', handleOpenCreateDialog);
    };
  }, []);

  // Mock data with loading simulation
  useEffect(() => {
    // Simulate loading delay for better UX
    const loadingTimer = setTimeout(() => {
      setIsLoading(false)
      setIsCardVisible(true)
    }, 800)

    const mockEmployees: Employee[] = [
      {
        id: 1,
        name: 'John Smith',
        email: 'john.smith@company.com',
        phone: '+1 (555) 123-4567',
        position: 'Senior Software Engineer',
        department: 'Engineering',
        status: 'active',
        hireDate: '2022-01-15',
        address: '123 Main St, New York, NY',
        manager: 'Sarah Johnson'
      },
      {
        id: 2,
        name: 'Sarah Johnson',
        email: 'sarah.johnson@company.com',
        phone: '+1 (555) 234-5678',
        position: 'Engineering Manager',
        department: 'Engineering',
        status: 'active',
        hireDate: '2020-03-10',
        address: '456 Oak Ave, New York, NY'
      },
      {
        id: 3,
        name: 'Mike Wilson',
        email: 'mike.wilson@company.com',
        phone: '+1 (555) 345-6789',
        position: 'Product Manager',
        department: 'Engineering',
        status: 'active',
        hireDate: '2021-06-20',
        address: '789 Pine St, New York, NY',
        manager: 'Sarah Johnson'
      },
      {
        id: 4,
        name: 'Emily Davis',
        email: 'emily.davis@company.com',
        phone: '+1 (555) 456-7890',
        position: 'Marketing Manager',
        department: 'Marketing',
        status: 'active',
        hireDate: '2021-09-05',
        address: '321 Elm St, New York, NY'
      },
      {
        id: 5,
        name: 'David Brown',
        email: 'david.brown@company.com',
        phone: '+1 (555) 567-8901',
        position: 'Sales Representative',
        department: 'Sales',
        status: 'on-leave',
        hireDate: '2022-02-14',
        address: '654 Maple Dr, New York, NY',
        manager: 'Emily Davis'
      },
      {
        id: 6,
        name: 'Lisa Anderson',
        email: 'lisa.anderson@company.com',
        phone: '+1 (555) 678-9012',
        position: 'HR Manager',
        department: 'HR',
        status: 'active',
        hireDate: '2020-11-30',
        address: '987 Cedar Ln, New York, NY'
      },
      {
        id: 7,
        name: 'Tom Garcia',
        email: 'tom.garcia@company.com',
        phone: '+1 (555) 789-0123',
        position: 'Finance Manager',
        department: 'Finance',
        status: 'inactive',
        hireDate: '2019-08-12',
        address: '147 Birch St, New York, NY'
      },
      {
        id: 8,
        name: 'Anna Martinez',
        email: 'anna.martinez@company.com',
        phone: '+1 (555) 890-1234',
        position: 'Operations Manager',
        department: 'Operations',
        status: 'active',
        hireDate: '2021-04-18',
        address: '258 Spruce Ave, New York, NY'
      }
    ]
    setEmployees(mockEmployees)
    setFilteredEmployees(mockEmployees)

    return () => clearTimeout(loadingTimer)
  }, [])

  // Filter employees
  useEffect(() => {
    let filtered = employees

    if (searchTerm) {
      filtered = filtered.filter(employee =>
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.department.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(employee => employee.status === statusFilter)
    }

    if (departmentFilter !== 'all') {
      filtered = filtered.filter(employee => employee.department === departmentFilter)
    }

    setFilteredEmployees(filtered)
  }, [employees, searchTerm, statusFilter, departmentFilter])

  const handleCreateEmployee = () => {
    if (!formData.name || !formData.email || !formData.position || !formData.department) {
      toast.error('Please fill in all required fields')
      return
    }

    const newEmployee: Employee = {
      id: Math.max(...employees.map(e => e.id)) + 1,
      ...formData,
      hireDate: formData.hireDate || new Date().toISOString().split('T')[0]
    }

    setEmployees([...employees, newEmployee])
    setIsCreateDialogOpen(false)
    resetForm()
    toast.success('Employee created successfully')
  }

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee)
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      position: employee.position,
      department: employee.department,
      status: employee.status,
      hireDate: employee.hireDate,
      address: employee.address || '',
      manager: employee.manager || ''
    })
    setIsEditDialogOpen(true)
  }

  const handleUpdateEmployee = () => {
    if (!editingEmployee) return

    const updatedEmployees = employees.map(emp =>
      emp.id === editingEmployee.id
        ? { ...emp, ...formData }
        : emp
    )

    setEmployees(updatedEmployees)
    setIsEditDialogOpen(false)
    setEditingEmployee(null)
    resetForm()
    toast.success('Employee updated successfully')
  }

  const handleDeleteEmployee = (id: number) => {
    setDeleteEmployeeId(id)
  }

  const confirmDeleteEmployee = () => {
    if (deleteEmployeeId) {
      setEmployees(employees.filter(emp => emp.id !== deleteEmployeeId))
      setDeleteEmployeeId(null)
      toast.success('Employee deleted successfully')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      position: '',
      department: '',
      status: 'active',
      hireDate: '',
      address: '',
      manager: ''
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'inactive':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'on-leave':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <UserCheck className="h-3 w-3 mr-1" />
      case 'inactive':
        return <UserX className="h-3 w-3 mr-1" />
      case 'on-leave':
        return <Calendar className="h-3 w-3 mr-1" />
      default:
        return <User className="h-3 w-3 mr-1" />
    }
  }

  // Calculate summary statistics
  const totalEmployees = employees.length
  const activeEmployees = employees.filter(emp => emp.status === 'active').length
  const onLeaveEmployees = employees.filter(emp => emp.status === 'on-leave').length
  const inactiveEmployees = employees.filter(emp => emp.status === 'inactive').length
  
  // Calculate department distribution
  const departmentStats = departments.reduce((acc, dept) => {
    acc[dept] = employees.filter(emp => emp.department === dept).length
    return acc
  }, {} as Record<string, number>)
  
  const topDepartment = Object.entries(departmentStats).reduce((a, b) => 
    departmentStats[a[0]] > departmentStats[b[0]] ? a : b, 
    ['', 0] as [string, number]
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Loading Skeleton for Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-10 w-10 rounded-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {/* Loading Skeleton for Table */}
        <Card>
          <CardContent className="p-0">
            <div className="space-y-4 p-6">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-8 w-8" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
      {/* Employee Summary Cards with Minimalistic Design */}
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 transition-all duration-700 ${isCardVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <Card className="border shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 group cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 group-hover:text-foreground transition-colors">Total Employees</p>
                <p className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">{totalEmployees}</p>
                <p className="text-xs text-muted-foreground mt-1 group-hover:text-foreground transition-colors">
                  {filteredEmployees.length} shown
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center shadow-sm group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                <Users className="h-5 w-5 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 group cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 group-hover:text-foreground transition-colors">Active</p>
                <p className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">{activeEmployees}</p>
                <p className="text-xs text-muted-foreground mt-1 group-hover:text-foreground transition-colors">
                  {totalEmployees > 0 ? Math.round((activeEmployees / totalEmployees) * 100) : 0}% of total
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center shadow-sm group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                <UserCheck className="h-5 w-5 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 group cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 group-hover:text-foreground transition-colors">On Leave</p>
                <p className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">{onLeaveEmployees}</p>
                <p className="text-xs text-muted-foreground mt-1 group-hover:text-foreground transition-colors">
                  {totalEmployees > 0 ? Math.round((onLeaveEmployees / totalEmployees) * 100) : 0}% of total
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center shadow-sm group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                <Calendar className="h-5 w-5 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 group cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 group-hover:text-foreground transition-colors">Top Department</p>
                <p className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{topDepartment[0]}</p>
                <p className="text-xs text-muted-foreground mt-1 group-hover:text-foreground transition-colors">
                  {topDepartment[1]} employees
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center shadow-sm group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                <Building className="h-5 w-5 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Create Employee Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-md animate-in fade-in-0 zoom-in-95 duration-200">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">Add New Employee</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Create a new employee record with their information.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@company.com"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div>
                  <Label htmlFor="hireDate">Hire Date</Label>
                  <Input
                    id="hireDate"
                    type="date"
                    value={formData.hireDate}
                    onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="position">Position *</Label>
                  <Select value={formData.position} onValueChange={(value) => setFormData({ ...formData, position: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select position" />
                    </SelectTrigger>
                    <SelectContent>
                      {positions.map((position) => (
                        <SelectItem key={position} value={position}>
                          {position}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="department">Department *</Label>
                  <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((department) => (
                        <SelectItem key={department} value={department}>
                          {department}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="on-leave">On Leave</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street address"
                />
              </div>
              <div>
                <Label htmlFor="manager">Manager</Label>
                <Input
                  id="manager"
                  value={formData.manager}
                  onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                  placeholder="Manager name"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsCreateDialogOpen(false)}
                className="hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleCreateEmployee}
                className="transition-all duration-200 hover:scale-105 shadow-sm hover:shadow-md"
              >
                Create Employee
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>


      {/* Enhanced Employees Table with Animations */}
      <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-muted/50 transition-colors">
                <TableHead className="font-semibold">Employee</TableHead>
                <TableHead className="font-semibold">Position</TableHead>
                <TableHead className="font-semibold">Department</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">Hire Date</TableHead>
                <TableHead className="font-semibold">Manager</TableHead>
                <TableHead className="text-right font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((employee, index) => (
                <TableRow 
                  key={employee.id}
                  className="hover:bg-muted/50 transition-all duration-200 hover:shadow-sm"
                  style={{
                    animationDelay: `${index * 50}ms`,
                      
                  }}
                >
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-10 w-10 ring-2 ring-background hover:ring-primary/20 transition-all duration-300">
                        <AvatarImage src={employee.avatar} />
                        <AvatarFallback className="bg-muted text-muted-foreground font-semibold">
                          {employee.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-foreground hover:text-primary transition-colors cursor-pointer">
                          {employee.name}
                        </div>
                        <div className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                          {employee.email}
                        </div>
                        <div className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                          {employee.phone}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium hover:text-primary transition-colors cursor-pointer">
                      {employee.position}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className="hover:bg-muted hover:border-primary/20 hover:text-primary transition-all duration-200 cursor-pointer"
                    >
                      {employee.department}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={`${getStatusColor(employee.status)} px-3 py-1 text-xs font-semibold hover:scale-105 transition-transform duration-200 cursor-pointer`}>
                      {getStatusIcon(employee.status)}
                      <span className="ml-1 capitalize">{employee.status.replace('-', ' ')}</span>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {new Date(employee.hireDate).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {employee.manager || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditEmployee(employee)}
                        className="hover:bg-muted hover:text-primary transition-all duration-200 hover:scale-105"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200 hover:scale-105"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="animate-in fade-in-0 zoom-in-95 duration-200">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Employee</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete {employee.name}? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="hover:bg-gray-50 transition-colors">Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteEmployee(employee.id)}
                              className="bg-destructive hover:bg-destructive/90 transition-all duration-200 hover:scale-105"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Enhanced Edit Employee Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md animate-in fade-in-0 zoom-in-95 duration-200">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Edit Employee</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Update employee information.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-name">Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Full name"
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="email@company.com"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <Label htmlFor="edit-hireDate">Hire Date</Label>
                <Input
                  id="edit-hireDate"
                  type="date"
                  value={formData.hireDate}
                  onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-position">Position *</Label>
                <Select value={formData.position} onValueChange={(value) => setFormData({ ...formData, position: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select position" />
                  </SelectTrigger>
                  <SelectContent>
                    {positions.map((position) => (
                      <SelectItem key={position} value={position}>
                        {position}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-department">Department *</Label>
                <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((department) => (
                      <SelectItem key={department} value={department}>
                        {department}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="edit-status">Status</Label>
              <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="on-leave">On Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="edit-address">Address</Label>
              <Input
                id="edit-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Street address"
              />
            </div>
            <div>
              <Label htmlFor="edit-manager">Manager</Label>
              <Input
                id="edit-manager"
                value={formData.manager}
                onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                placeholder="Manager name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsEditDialogOpen(false)}
              className="hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateEmployee}
              className="transition-all duration-200 hover:scale-105 shadow-sm hover:shadow-md"
            >
              Update Employee
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enhanced Delete Confirmation */}
      <AlertDialog open={!!deleteEmployeeId} onOpenChange={() => setDeleteEmployeeId(null)}>
        <AlertDialogContent className="animate-in fade-in-0 zoom-in-95 duration-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-semibold">Delete Employee</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this employee? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              onClick={() => setDeleteEmployeeId(null)}
              className="hover:bg-muted transition-colors duration-200"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteEmployee}
              className="bg-destructive hover:bg-destructive/90 transition-all duration-200 hover:scale-105"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
