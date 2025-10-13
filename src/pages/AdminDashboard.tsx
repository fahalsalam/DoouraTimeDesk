import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Activity,
  AlertCircle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

interface AdminDashboardProps {}

interface DashboardMetrics {
  totalEmployees: number;
  activeSessions: number;
  completedTasks: number;
  productivityScore: number;
  averageWorkHours: number;
  onTimeRate: number;
}

interface EmployeePerformance {
  id: string;
  name: string;
  role: string;
  productivity: number;
  tasksCompleted: number;
  workHours: number;
  status: 'active' | 'break' | 'offline';
}

interface CheckInOutInfo {
  totalCheckIns: number;
  totalCheckOuts: number;
  lateArrivals: number;
  earlyDepartures: number;
  averageWorkHours: number;
  onTimeRate: number;
}

interface EmployeeCheckInOut {
  id: string;
  name: string;
  role: string;
  checkInTime: string;
  checkOutTime: string | null;
  status: 'checked-in' | 'checked-out' | 'on-break';
  workDuration: string;
  isLate: boolean;
  isEarly: boolean;
}

export default function AdminDashboard({}: AdminDashboardProps) {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalEmployees: 0,
    activeSessions: 0,
    completedTasks: 0,
    productivityScore: 0,
    averageWorkHours: 0,
    onTimeRate: 0
  });

  const [employees, setEmployees] = useState<EmployeePerformance[]>([]);
  const [checkInOutInfo, setCheckInOutInfo] = useState<CheckInOutInfo>({
    totalCheckIns: 0,
    totalCheckOuts: 0,
    lateArrivals: 0,
    earlyDepartures: 0,
    averageWorkHours: 0,
    onTimeRate: 0
  });
  const [checkInOutData, setCheckInOutData] = useState<EmployeeCheckInOut[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  // Mock data for demonstration
  useEffect(() => {
    const loadDashboardData = async () => {
      setIsLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMetrics({
        totalEmployees: 24,
        activeSessions: 18,
        completedTasks: 156,
        productivityScore: 87,
        averageWorkHours: 7.8,
        onTimeRate: 94
      });

      setEmployees([
        { id: '1', name: 'John Smith', role: 'Developer', productivity: 92, tasksCompleted: 12, workHours: 8.2, status: 'active' },
        { id: '2', name: 'Sarah Johnson', role: 'Designer', productivity: 88, tasksCompleted: 8, workHours: 7.5, status: 'break' },
        { id: '3', name: 'Mike Chen', role: 'Manager', productivity: 85, tasksCompleted: 6, workHours: 8.0, status: 'active' },
        { id: '4', name: 'Emily Davis', role: 'Analyst', productivity: 90, tasksCompleted: 10, workHours: 7.8, status: 'offline' }
      ]);

      setCheckInOutInfo({
        totalCheckIns: 24,
        totalCheckOuts: 6,
        lateArrivals: 3,
        earlyDepartures: 2,
        averageWorkHours: 7.8,
        onTimeRate: 87
      });

      setCheckInOutData([
        { id: '1', name: 'John Smith', role: 'Developer', checkInTime: '08:45 AM', checkOutTime: null, status: 'checked-in', workDuration: '7h 15m', isLate: true, isEarly: false },
        { id: '2', name: 'Sarah Johnson', role: 'Designer', checkInTime: '09:00 AM', checkOutTime: null, status: 'on-break', workDuration: '6h 30m', isLate: false, isEarly: false },
        { id: '3', name: 'Mike Chen', role: 'Manager', checkInTime: '08:30 AM', checkOutTime: '17:30 PM', status: 'checked-out', workDuration: '8h 00m', isLate: false, isEarly: false },
        { id: '4', name: 'Emily Davis', role: 'Analyst', checkInTime: '09:15 AM', checkOutTime: '16:45 PM', status: 'checked-out', workDuration: '7h 30m', isLate: true, isEarly: true },
        { id: '5', name: 'David Wilson', role: 'Developer', checkInTime: '08:00 AM', checkOutTime: null, status: 'checked-in', workDuration: '8h 45m', isLate: false, isEarly: false },
        { id: '6', name: 'Lisa Brown', role: 'Designer', checkInTime: '08:45 AM', checkOutTime: '17:15 PM', status: 'checked-out', workDuration: '8h 30m', isLate: true, isEarly: false },
        { id: '7', name: 'Alex Garcia', role: 'Developer', checkInTime: '09:00 AM', checkOutTime: null, status: 'checked-in', workDuration: '7h 00m', isLate: false, isEarly: false },
        { id: '8', name: 'Maria Rodriguez', role: 'Analyst', checkInTime: '08:30 AM', checkOutTime: '16:30 PM', status: 'checked-out', workDuration: '8h 00m', isLate: false, isEarly: true }
      ]);

      setIsLoading(false);
    };

    loadDashboardData();
  }, []);

  // Performance data for charts
  const performanceData = [
    { day: 'Mon', productivity: 85, tasks: 12 },
    { day: 'Tue', productivity: 88, tasks: 15 },
    { day: 'Wed', productivity: 82, tasks: 10 },
    { day: 'Thu', productivity: 90, tasks: 18 },
    { day: 'Fri', productivity: 87, tasks: 14 },
    { day: 'Sat', productivity: 45, tasks: 3 },
    { day: 'Sun', productivity: 30, tasks: 1 }
  ];

  const workHoursData = [
    { hour: '9', employees: 18 },
    { hour: '10', employees: 22 },
    { hour: '11', employees: 24 },
    { hour: '12', employees: 8 },
    { hour: '13', employees: 6 },
    { hour: '14', employees: 20 },
    { hour: '15', employees: 23 },
    { hour: '16', employees: 21 },
    { hour: '17', employees: 19 }
  ];

  // Chart configurations for shadcn
  const performanceChartConfig = {
    productivity: {
      label: "Productivity",
      color: "#3b82f6",
    },
    tasks: {
      label: "Tasks",
      color: "#10b981",
    },
  };

  const workHoursChartConfig = {
    employees: {
      label: "Active Employees",
      color: "#10b981",
    },
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-muted text-muted-foreground border-border';
      case 'break': return 'bg-muted text-muted-foreground border-border';
      case 'offline': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Activity className="h-3 w-3" />;
      case 'break': return <Clock className="h-3 w-3" />;
      case 'offline': return <AlertCircle className="h-3 w-3" />;
      default: return <AlertCircle className="h-3 w-3" />;
    }
  };

  const getCheckInOutStatusColor = (status: string) => {
    switch (status) {
      case 'checked-in': return 'bg-muted text-muted-foreground border-border';
      case 'checked-out': return 'bg-muted text-muted-foreground border-border';
      case 'on-break': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getCheckInOutStatusIcon = (status: string) => {
    switch (status) {
      case 'checked-in': return <Activity className="h-3 w-3" />;
      case 'checked-out': return <CheckCircle2 className="h-3 w-3" />;
      case 'on-break': return <Clock className="h-3 w-3" />;
      default: return <AlertCircle className="h-3 w-3" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header Skeleton */}
        <div className="bg-background border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <Skeleton className="h-8 w-48" />
            </div>
            <div className="flex items-center space-x-4">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Metrics Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                    <Skeleton className="h-12 w-12 rounded-xl" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="border shadow-sm">
                <CardHeader className="pb-6">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-72 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Employee Performance Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 border shadow-sm">
              <CardHeader className="pb-6">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-56" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-5 bg-muted/50 rounded-xl">
                      <div className="flex items-center space-x-4">
                        <Skeleton className="h-12 w-12 rounded-xl" />
                        <div className="space-y-2">
                          <Skeleton className="h-5 w-24" />
                          <Skeleton className="h-4 w-16" />
                        </div>
                      </div>
                      <div className="flex items-center space-x-6">
                        <Skeleton className="h-6 w-12" />
                        <Skeleton className="h-6 w-12" />
                        <Skeleton className="h-6 w-16" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border shadow-sm">
              <CardHeader className="pb-6">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-background border-b border-border px-6 py-4">
        <div className="flex items-center">
          <h1 className="text-2xl font-semibold text-foreground">Admin Dashboard</h1>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Employees</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{metrics.totalEmployees}</p>
                </div>
                <div className="p-4 bg-muted rounded-xl shadow-sm">
                  <Users className="h-7 w-7 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Sessions</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{metrics.activeSessions}</p>
                </div>
                <div className="p-4 bg-muted rounded-xl shadow-sm">
                  <Activity className="h-7 w-7 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Tasks Completed</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{metrics.completedTasks}</p>
                </div>
                <div className="p-4 bg-muted rounded-xl shadow-sm">
                  <CheckCircle2 className="h-7 w-7 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Productivity Score</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{metrics.productivityScore}%</p>
                </div>
                <div className="p-4 bg-muted rounded-xl shadow-sm">
                  <TrendingUp className="h-7 w-7 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Performance Trend */}
          <Card className="border shadow-sm hover:shadow-md transition-all duration-300">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-bold text-foreground">Weekly Performance</CardTitle>
              <CardDescription className="text-muted-foreground">Productivity and task completion trends</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={performanceChartConfig}
                className="mx-auto max-h-[300px] w-full"
              >
                <LineChart accessibilityLayer data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    cursor={false}
                  />
                  <Line
                    dataKey="productivity"
                    type="monotone"
                    stroke="var(--color-productivity)"
                    strokeWidth={2}
                    dot={{
                      fill: "var(--color-productivity)",
                    }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Work Hours Distribution */}
          <Card className="border shadow-sm hover:shadow-md transition-all duration-300">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-bold text-foreground">Work Hours Distribution</CardTitle>
              <CardDescription className="text-muted-foreground">Employee activity throughout the day</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={workHoursChartConfig}
                className="mx-auto max-h-[300px] w-full"
              >
                <BarChart accessibilityLayer data={workHoursData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="hour"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    cursor={false}
                  />
                  <Bar
                    dataKey="employees"
                    fill="var(--color-employees)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Employee Performance & System Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Employee Performance */}
          <Card className="lg:col-span-2 border shadow-sm hover:shadow-md transition-all duration-300">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-bold text-foreground">Employee Performance</CardTitle>
              <CardDescription className="text-muted-foreground">Current team productivity overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {employees.map((employee) => (
                  <div key={employee.id} className="flex items-center justify-between p-5 bg-muted/50 rounded-xl hover:bg-muted transition-all duration-300">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center shadow-sm">
                        <span className="text-sm font-bold text-muted-foreground">
                          {employee.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-lg">{employee.name}</p>
                        <p className="text-sm text-muted-foreground font-medium">{employee.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      <div className="text-center">
                        <p className="text-lg font-bold text-foreground">{employee.productivity}%</p>
                        <p className="text-xs text-muted-foreground font-medium">Productivity</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-foreground">{employee.tasksCompleted}</p>
                        <p className="text-xs text-muted-foreground font-medium">Tasks</p>
                      </div>
                      <Badge className={`${getStatusColor(employee.status)} px-4 py-2 text-sm font-semibold`}>
                        {getStatusIcon(employee.status)}
                        <span className="ml-2 capitalize">{employee.status}</span>
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Check-in & Check-out Info */}
          <Card className="border shadow-sm hover:shadow-md transition-all duration-300">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-bold text-foreground">Check-in & Check-out</CardTitle>
              <CardDescription className="text-muted-foreground">Employee attendance and work hours tracking</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-foreground">Total Check-ins</span>
                    <p className="text-xs text-muted-foreground">Today's attendance</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-foreground">{checkInOutInfo.totalCheckIns}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <Activity className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-foreground">Total Check-outs</span>
                    <p className="text-xs text-muted-foreground">Completed sessions</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-foreground">{checkInOutInfo.totalCheckOuts}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <AlertCircle className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-foreground">Late Arrivals</span>
                    <p className="text-xs text-muted-foreground">Need attention</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-foreground">{checkInOutInfo.lateArrivals}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <TrendingUp className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-foreground">Early Departures</span>
                    <p className="text-xs text-muted-foreground">Monitor closely</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-foreground">{checkInOutInfo.earlyDepartures}</span>
              </div>

              <Separator className="my-4" />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">Average Work Hours</span>
                  <span className="text-lg font-bold text-foreground">{checkInOutInfo.averageWorkHours}h</span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">On-time Rate</span>
                    <span className="text-sm font-bold text-foreground">{checkInOutInfo.onTimeRate}%</span>
                  </div>
                  <Progress value={checkInOutInfo.onTimeRate} className="h-3" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Check-in/Check-out Summary Table */}
        <Card className="border shadow-sm hover:shadow-md transition-all duration-300">
          <CardHeader className="pb-6">
            <CardTitle className="text-xl font-bold text-foreground">Today's Check-in/Check-out Summary</CardTitle>
            <CardDescription className="text-muted-foreground">Current day attendance and work hours tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {checkInOutData.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                          <span className="text-xs font-bold text-muted-foreground">
                            {employee.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{employee.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{employee.role}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-foreground">{employee.checkInTime}</span>
                        {employee.isLate && (
                          <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-xs">
                            Late
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-foreground">
                          {employee.checkOutTime || 'Still working'}
                        </span>
                        {employee.checkOutTime && employee.isEarly && (
                          <Badge className="bg-muted text-muted-foreground border-border text-xs">
                            Early
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium text-foreground">{employee.workDuration}</span>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getCheckInOutStatusColor(employee.status)} px-3 py-1 text-xs font-semibold`}>
                        {getCheckInOutStatusIcon(employee.status)}
                        <span className="ml-1 capitalize">{employee.status.replace('-', ' ')}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        {employee.isLate && (
                          <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-xs">
                            Late arrival
                          </Badge>
                        )}
                        {employee.isEarly && (
                          <Badge className="bg-muted text-muted-foreground border-border text-xs">
                            Early departure
                          </Badge>
                        )}
                        {!employee.isLate && !employee.isEarly && (
                          <span className="text-xs text-muted-foreground font-medium">On time</span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
