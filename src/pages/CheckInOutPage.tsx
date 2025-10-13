import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { useAttendanceFilters } from '@/contexts/AttendanceFilterContext';
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  Activity,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';

interface CheckInOutRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  checkInTime: string;
  checkOutTime: string | null;
  workDuration: string;
  status: 'checked-in' | 'checked-out' | 'on-break';
  isLate: boolean;
  isEarly: boolean;
  date: string;
  notes?: string;
}


export default function CheckInOutPage() {
  const [records, setRecords] = useState<CheckInOutRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<CheckInOutRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Get filters from context
  const { selectedDate, searchTerm, statusFilter } = useAttendanceFilters();

  // Mock data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      

      const mockRecords: CheckInOutRecord[] = [
        // Today's records (2024-01-15)
        { id: '1', employeeId: '1', employeeName: 'John Smith', role: 'Developer', checkInTime: '08:45 AM', checkOutTime: null, workDuration: '7h 15m', status: 'checked-in', isLate: true, isEarly: false, date: '2024-01-15', notes: 'Late due to traffic' },
        { id: '2', employeeId: '2', employeeName: 'Sarah Johnson', role: 'Designer', checkInTime: '09:00 AM', checkOutTime: null, workDuration: '6h 30m', status: 'on-break', isLate: false, isEarly: false, date: '2024-01-15' },
        { id: '3', employeeId: '3', employeeName: 'Mike Chen', role: 'Manager', checkInTime: '08:30 AM', checkOutTime: '17:30 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-15' },
        { id: '4', employeeId: '4', employeeName: 'Emily Davis', role: 'Analyst', checkInTime: '09:15 AM', checkOutTime: '16:45 PM', workDuration: '7h 30m', status: 'checked-out', isLate: true, isEarly: true, date: '2024-01-15', notes: 'Early departure for appointment' },
        { id: '5', employeeId: '5', employeeName: 'David Wilson', role: 'Developer', checkInTime: '08:00 AM', checkOutTime: null, workDuration: '8h 45m', status: 'checked-in', isLate: false, isEarly: false, date: '2024-01-15' },
        { id: '6', employeeId: '6', employeeName: 'Lisa Brown', role: 'Designer', checkInTime: '08:45 AM', checkOutTime: '17:15 PM', workDuration: '8h 30m', status: 'checked-out', isLate: true, isEarly: false, date: '2024-01-15' },
        { id: '7', employeeId: '7', employeeName: 'Alex Garcia', role: 'Developer', checkInTime: '09:00 AM', checkOutTime: null, workDuration: '7h 00m', status: 'checked-in', isLate: false, isEarly: false, date: '2024-01-15' },
        { id: '8', employeeId: '8', employeeName: 'Maria Rodriguez', role: 'Analyst', checkInTime: '08:30 AM', checkOutTime: '16:30 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: true, date: '2024-01-15' },
        { id: '9', employeeId: '9', employeeName: 'James Wilson', role: 'QA Engineer', checkInTime: '08:15 AM', checkOutTime: '17:45 PM', workDuration: '8h 30m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-15' },
        { id: '10', employeeId: '10', employeeName: 'Anna Thompson', role: 'Product Manager', checkInTime: '09:30 AM', checkOutTime: null, workDuration: '6h 45m', status: 'on-break', isLate: true, isEarly: false, date: '2024-01-15', notes: 'Late due to client meeting' },
        
        // Previous day records (2024-01-14)
        { id: '11', employeeId: '1', employeeName: 'John Smith', role: 'Developer', checkInTime: '08:00 AM', checkOutTime: '17:00 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-14' },
        { id: '12', employeeId: '2', employeeName: 'Sarah Johnson', role: 'Designer', checkInTime: '08:30 AM', checkOutTime: '17:30 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-14' },
        { id: '13', employeeId: '3', employeeName: 'Mike Chen', role: 'Manager', checkInTime: '07:45 AM', checkOutTime: '18:15 PM', workDuration: '9h 30m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-14', notes: 'Overtime for project deadline' },
        { id: '14', employeeId: '4', employeeName: 'Emily Davis', role: 'Analyst', checkInTime: '08:15 AM', checkOutTime: '16:45 PM', workDuration: '8h 30m', status: 'checked-out', isLate: false, isEarly: true, date: '2024-01-14' },
        { id: '15', employeeId: '5', employeeName: 'David Wilson', role: 'Developer', checkInTime: '08:00 AM', checkOutTime: '17:00 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-14' },
        { id: '16', employeeId: '6', employeeName: 'Lisa Brown', role: 'Designer', checkInTime: '08:30 AM', checkOutTime: '17:30 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-14' },
        { id: '17', employeeId: '7', employeeName: 'Alex Garcia', role: 'Developer', checkInTime: '08:45 AM', checkOutTime: '17:15 PM', workDuration: '7h 30m', status: 'checked-out', isLate: true, isEarly: false, date: '2024-01-14', notes: 'Late due to car trouble' },
        { id: '18', employeeId: '8', employeeName: 'Maria Rodriguez', role: 'Analyst', checkInTime: '08:00 AM', checkOutTime: '16:30 PM', workDuration: '8h 30m', status: 'checked-out', isLate: false, isEarly: true, date: '2024-01-14' },
        { id: '19', employeeId: '9', employeeName: 'James Wilson', role: 'QA Engineer', checkInTime: '08:15 AM', checkOutTime: '17:45 PM', workDuration: '8h 30m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-14' },
        { id: '20', employeeId: '10', employeeName: 'Anna Thompson', role: 'Product Manager', checkInTime: '08:30 AM', checkOutTime: '17:00 PM', workDuration: '7h 30m', status: 'checked-out', isLate: false, isEarly: true, date: '2024-01-14' },
        
        // Day before (2024-01-13)
        { id: '21', employeeId: '1', employeeName: 'John Smith', role: 'Developer', checkInTime: '08:00 AM', checkOutTime: '17:00 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-13' },
        { id: '22', employeeId: '2', employeeName: 'Sarah Johnson', role: 'Designer', checkInTime: '08:30 AM', checkOutTime: '17:30 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-13' },
        { id: '23', employeeId: '3', employeeName: 'Mike Chen', role: 'Manager', checkInTime: '08:00 AM', checkOutTime: '18:00 PM', workDuration: '9h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-13' },
        { id: '24', employeeId: '4', employeeName: 'Emily Davis', role: 'Analyst', checkInTime: '08:15 AM', checkOutTime: '17:15 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-13' },
        { id: '25', employeeId: '5', employeeName: 'David Wilson', role: 'Developer', checkInTime: '08:00 AM', checkOutTime: '17:00 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-13' },
        { id: '26', employeeId: '6', employeeName: 'Lisa Brown', role: 'Designer', checkInTime: '08:30 AM', checkOutTime: '17:30 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-13' },
        { id: '27', employeeId: '7', employeeName: 'Alex Garcia', role: 'Developer', checkInTime: '08:00 AM', checkOutTime: '17:00 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-13' },
        { id: '28', employeeId: '8', employeeName: 'Maria Rodriguez', role: 'Analyst', checkInTime: '08:15 AM', checkOutTime: '17:15 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-13' },
        { id: '29', employeeId: '9', employeeName: 'James Wilson', role: 'QA Engineer', checkInTime: '08:00 AM', checkOutTime: '17:30 PM', workDuration: '8h 30m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-13' },
        { id: '30', employeeId: '10', employeeName: 'Anna Thompson', role: 'Product Manager', checkInTime: '08:30 AM', checkOutTime: '17:00 PM', workDuration: '7h 30m', status: 'checked-out', isLate: false, isEarly: true, date: '2024-01-13' },
        
        // Additional employees for more variety
        { id: '31', employeeId: '11', employeeName: 'Robert Kim', role: 'DevOps Engineer', checkInTime: '08:00 AM', checkOutTime: '17:00 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-15' },
        { id: '32', employeeId: '12', employeeName: 'Jennifer Lee', role: 'UX Designer', checkInTime: '08:30 AM', checkOutTime: '17:30 PM', workDuration: '8h 00m', status: 'checked-out', isLate: false, isEarly: false, date: '2024-01-15' },
        { id: '33', employeeId: '13', employeeName: 'Michael Brown', role: 'Backend Developer', checkInTime: '08:15 AM', checkOutTime: null, workDuration: '7h 45m', status: 'checked-in', isLate: false, isEarly: false, date: '2024-01-15' },
        { id: '34', employeeId: '14', employeeName: 'Sarah Miller', role: 'Frontend Developer', checkInTime: '09:00 AM', checkOutTime: null, workDuration: '7h 00m', status: 'on-break', isLate: false, isEarly: false, date: '2024-01-15' },
        { id: '35', employeeId: '15', employeeName: 'Daniel Taylor', role: 'Data Scientist', checkInTime: '08:45 AM', checkOutTime: '17:15 PM', workDuration: '7h 30m', status: 'checked-out', isLate: true, isEarly: false, date: '2024-01-15', notes: 'Late due to doctor appointment' }
      ];

      setRecords(mockRecords);
      setFilteredRecords(mockRecords);
      setIsLoading(false);
    };

    loadData();
  }, []);

  // Filter records based on current filters
  useEffect(() => {
    let filtered = records;

    // Date filter
    if (selectedDate) {
      const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
      filtered = filtered.filter(record => record.date === selectedDateStr);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(record => 
        record.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.role.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(record => record.status === statusFilter);
    }

    setFilteredRecords(filtered);
  }, [records, selectedDate, searchTerm, statusFilter]);


  const getStatusIcon = (status: string) => {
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
        <div className="p-6 space-y-6">
          {/* Loading Skeleton for Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, index) => (
              <Card key={index} className="border shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                    <Skeleton className="h-12 w-12 rounded-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Loading Skeleton for Table */}
          <Card className="border shadow-sm">
            <CardContent className="pt-6">
              <div className="space-y-4">
                {/* Table Header Skeleton */}
                <div className="flex items-center space-x-4 border-b pb-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                </div>
                
                {/* Table Rows Skeleton */}
                {[...Array(8)].map((_, index) => (
                  <div key={index} className="flex items-center space-x-4 py-3">
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-6 w-20 rounded-md" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6 space-y-6">

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Records</p>
                  <p className="text-2xl font-bold text-foreground">{filteredRecords.length}</p>
                </div>
                <div className="p-3 bg-muted rounded-full">
                  <Users className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Currently Working</p>
                  <p className="text-2xl font-bold text-foreground">
                    {filteredRecords.filter(r => r.status === 'checked-in').length}
                  </p>
                </div>
                <div className="p-3 bg-muted rounded-full">
                  <Activity className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold text-foreground">
                    {filteredRecords.filter(r => r.status === 'checked-out').length}
                  </p>
                </div>
                <div className="p-3 bg-muted rounded-full">
                  <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">On Break</p>
                  <p className="text-2xl font-bold text-foreground">
                    {filteredRecords.filter(r => r.status === 'on-break').length}
                  </p>
                </div>
                <div className="p-3 bg-muted rounded-full">
                  <Clock className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Records Table */}
        <Card className="border shadow-sm hover:shadow-md transition-all duration-200">
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-semibold text-foreground">{record.employeeName}</div>
                        <div className="text-sm text-muted-foreground">{record.role}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-foreground">{record.checkInTime}</div>
                        {record.isLate && (
                          <div className="text-xs text-destructive">Late</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-foreground">
                          {record.checkOutTime || 'Still working'}
                        </div>
                        {record.checkOutTime && record.isEarly && (
                          <div className="text-xs text-muted-foreground">Early</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium text-foreground">{record.workDuration}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-muted/50 rounded-md">
                        <div className={`h-2 w-2 rounded-full ${
                          record.status === 'checked-in' ? 'bg-primary' :
                          record.status === 'checked-out' ? 'bg-muted-foreground' :
                          'bg-muted-foreground'
                        }`}></div>
                        {getStatusIcon(record.status)}
                        <span className="capitalize text-muted-foreground">{record.status.replace('-', ' ')}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {record.isLate && (
                          <div className="text-xs text-destructive">Late arrival</div>
                        )}
                        {record.isEarly && (
                          <div className="text-xs text-muted-foreground">Early departure</div>
                        )}
                        {record.notes && (
                          <div className="text-xs text-muted-foreground" title={record.notes}>
                            {record.notes.length > 20 ? `${record.notes.substring(0, 20)}...` : record.notes}
                          </div>
                        )}
                        {!record.isLate && !record.isEarly && !record.notes && (
                          <div className="text-xs text-muted-foreground font-medium">On time</div>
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
