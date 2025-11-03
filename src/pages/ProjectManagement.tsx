import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, FolderPlus, Eye, Edit, Trash2, ChevronLeft, ChevronRight, Plus, Users, CheckCircle2, Clock, Pause } from 'lucide-react';
import { sessionService } from '@/services/sessionService';
import { useProjectFilters } from '@/contexts/ProjectFilterContext';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ProjectSummary {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'planning' | 'on-hold' | 'completed';
  owner: string;
  ownerId: number;
  teamSize: number;
  createdAt: Date;
  dueDate: Date | null;
  progress: number;
  totalTasks: number;
  completedTasks: number;
}

// Expanded dummy data similar to task list
const mockProjects: ProjectSummary[] = [
  {
    id: '1',
    name: 'Website Redesign',
    description: 'Updating the corporate website with new brand guidelines and improved user experience.',
    status: 'active',
    owner: 'Sarah Johnson',
    ownerId: 1,
    teamSize: 5,
    createdAt: new Date('2025-01-15'),
    dueDate: new Date('2025-03-30'),
    progress: 65,
    totalTasks: 20,
    completedTasks: 13,
  },
  {
    id: '2',
    name: 'Mobile App MVP',
    description: 'Building the first iteration of the mobile time tracking app with core features.',
    status: 'planning',
    owner: 'David Kim',
    ownerId: 2,
    teamSize: 3,
    createdAt: new Date('2025-02-01'),
    dueDate: new Date('2025-05-15'),
    progress: 15,
    totalTasks: 45,
    completedTasks: 7,
  },
  {
    id: '3',
    name: 'Infrastructure Upgrade',
    description: 'Migrating core services to the new infrastructure provider for better scalability.',
    status: 'on-hold',
    owner: 'Alex Martinez',
    ownerId: 3,
    teamSize: 4,
    createdAt: new Date('2025-01-10'),
    dueDate: new Date('2025-04-20'),
    progress: 30,
    totalTasks: 18,
    completedTasks: 5,
  },
  {
    id: '4',
    name: 'Customer Portal Enhancement',
    description: 'Improving customer self-service portal with new features and better navigation.',
    status: 'active',
    owner: 'Emily Chen',
    ownerId: 4,
    teamSize: 6,
    createdAt: new Date('2025-02-10'),
    dueDate: new Date('2025-06-01'),
    progress: 45,
    totalTasks: 32,
    completedTasks: 14,
  },
  {
    id: '5',
    name: 'API Integration Project',
    description: 'Integrating third-party APIs for payment processing and analytics.',
    status: 'active',
    owner: 'Michael Brown',
    ownerId: 5,
    teamSize: 4,
    createdAt: new Date('2025-01-20'),
    dueDate: new Date('2025-04-10'),
    progress: 70,
    totalTasks: 25,
    completedTasks: 18,
  },
  {
    id: '6',
    name: 'Data Migration Initiative',
    description: 'Migrating legacy data to new database system with improved performance.',
    status: 'planning',
    owner: 'Jessica Williams',
    ownerId: 6,
    teamSize: 5,
    createdAt: new Date('2025-02-15'),
    dueDate: new Date('2025-07-01'),
    progress: 5,
    totalTasks: 40,
    completedTasks: 2,
  },
  {
    id: '7',
    name: 'Security Audit & Compliance',
    description: 'Conducting comprehensive security audit and ensuring regulatory compliance.',
    status: 'active',
    owner: 'Robert Taylor',
    ownerId: 7,
    teamSize: 3,
    createdAt: new Date('2025-01-05'),
    dueDate: new Date('2025-03-15'),
    progress: 80,
    totalTasks: 15,
    completedTasks: 12,
  },
  {
    id: '8',
    name: 'E-commerce Platform Upgrade',
    description: 'Upgrading e-commerce platform with new payment methods and checkout flow.',
    status: 'completed',
    owner: 'Lisa Anderson',
    ownerId: 8,
    teamSize: 7,
    createdAt: new Date('2024-11-01'),
    dueDate: new Date('2025-01-31'),
    progress: 100,
    totalTasks: 50,
    completedTasks: 50,
  },
  {
    id: '9',
    name: 'Performance Optimization',
    description: 'Optimizing application performance and reducing load times.',
    status: 'active',
    owner: 'James Wilson',
    ownerId: 9,
    teamSize: 4,
    createdAt: new Date('2025-01-25'),
    dueDate: new Date('2025-04-05'),
    progress: 55,
    totalTasks: 22,
    completedTasks: 12,
  },
  {
    id: '10',
    name: 'Documentation Portal',
    description: 'Creating comprehensive documentation portal for developers and users.',
    status: 'planning',
    owner: 'Maria Garcia',
    ownerId: 10,
    teamSize: 2,
    createdAt: new Date('2025-02-20'),
    dueDate: new Date('2025-05-30'),
    progress: 10,
    totalTasks: 28,
    completedTasks: 3,
  },
  {
    id: '11',
    name: 'Backup & Recovery System',
    description: 'Implementing automated backup and disaster recovery system.',
    status: 'active',
    owner: 'Thomas Moore',
    ownerId: 11,
    teamSize: 3,
    createdAt: new Date('2025-01-30'),
    dueDate: new Date('2025-04-25'),
    progress: 40,
    totalTasks: 19,
    completedTasks: 8,
  },
  {
    id: '12',
    name: 'Mobile App Version 2.0',
    description: 'Major update to mobile app with new features and improved design.',
    status: 'planning',
    owner: 'Jennifer Lee',
    ownerId: 12,
    teamSize: 6,
    createdAt: new Date('2025-03-01'),
    dueDate: new Date('2025-08-15'),
    progress: 0,
    totalTasks: 60,
    completedTasks: 0,
  },
];

function getStatusIcon(status: ProjectSummary['status']) {
  switch (status) {
    case 'active':
      return <Clock className="h-4 w-4 text-blue-500" />;
    case 'planning':
      return <Pause className="h-4 w-4 text-yellow-500" />;
    case 'on-hold':
      return <AlertCircle className="h-4 w-4 text-orange-500" />;
    case 'completed':
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    default:
      return <Clock className="h-4 w-4 text-muted-foreground" />;
  }
}

function getStatusVariant(status: ProjectSummary['status']) {
  switch (status) {
    case 'active':
      return { label: 'Active', color: 'text-blue-600', bgColor: 'bg-blue-500' };
    case 'planning':
      return { label: 'Planning', color: 'text-yellow-600', bgColor: 'bg-yellow-500' };
    case 'on-hold':
      return { label: 'On Hold', color: 'text-orange-600', bgColor: 'bg-orange-500' };
    case 'completed':
      return { label: 'Completed', color: 'text-green-600', bgColor: 'bg-green-500' };
    default:
      return { label: 'Unknown', color: 'text-gray-600', bgColor: 'bg-gray-500' };
  }
}

const formatDate = (date: Date | null) => {
  if (!date) return '-';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
};

export default function ProjectManagement() {
  const [allProjects, setAllProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectSummary | null>(null);
  const isAdmin = sessionService.isAdmin();
  const { searchTerm, filterStatus } = useProjectFilters();

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setAllProjects(mockProjects);
      setLoading(false);
    }, 500);
  }, []);

  // Filter projects based on search term and status
  const filteredProjects = useMemo(() => {
    let filtered = [...allProjects];

    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(project =>
        project.name.toLowerCase().includes(searchLower) ||
        project.description.toLowerCase().includes(searchLower) ||
        project.owner.toLowerCase().includes(searchLower)
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(project => project.status === filterStatus);
    }

    return filtered;
  }, [allProjects, searchTerm, filterStatus]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProjects = filteredProjects.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleViewProject = (project: ProjectSummary) => {
    setSelectedProject(project);
    setViewDialogOpen(true);
  };

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="w-96">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
            <p className="text-muted-foreground">
              Project management tools are available to administrators. Contact your administrator if you need access.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6">
      {/* Summary Cards */}
      {allProjects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border border-border bg-card hover:shadow-lg transition-all duration-200 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Total Projects</p>
                  <p className="text-3xl font-bold text-foreground">{allProjects.length}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <FolderPlus className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border bg-card hover:shadow-lg transition-all duration-200 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Active</p>
                  <p className="text-3xl font-bold text-foreground">
                    {allProjects.filter(p => p.status === 'active').length}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <Clock className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border bg-card hover:shadow-lg transition-all duration-200 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Planning</p>
                  <p className="text-3xl font-bold text-foreground">
                    {allProjects.filter(p => p.status === 'planning').length}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <Pause className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border bg-card hover:shadow-lg transition-all duration-200 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Completed</p>
                  <p className="text-3xl font-bold text-foreground">
                    {allProjects.filter(p => p.status === 'completed').length}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Projects Table */}
      <Card className="border border-border bg-card shadow-lg mt-8">
        <CardContent className="p-0 py-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent mx-auto"></div>
              <p className="text-muted-foreground mt-4 font-medium">Loading projects...</p>
              <p className="text-sm text-muted-foreground mt-1">Please wait while we fetch your data</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <FolderPlus className="h-8 w-8 text-muted-foreground" />
              </div>
                <h3 className="text-lg font-semibold mb-2">No projects found</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  {searchTerm || filterStatus !== 'all'
                    ? 'Try adjusting your filters to see more projects.'
                    : 'Create your first project to get started with project management.'
                  }
                </p>
                {!searchTerm && filterStatus === 'all' && (
                  <Button className="mt-4" onClick={() => {}}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create First Project
                  </Button>
                )}
            </div>
          ) : (
            <div className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border bg-muted/50">
                    <TableHead className="font-semibold text-foreground">Project Details</TableHead>
                    <TableHead className="font-semibold text-foreground">Status</TableHead>
                    <TableHead className="font-semibold text-foreground">Progress</TableHead>
                    <TableHead className="font-semibold text-foreground">Owner</TableHead>
                    <TableHead className="font-semibold text-foreground">Team Size</TableHead>
                    <TableHead className="font-semibold text-foreground">Created</TableHead>
                    <TableHead className="font-semibold text-foreground">Due Date</TableHead>
                    <TableHead className="text-right font-semibold text-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedProjects.map((project) => {
                    const status = getStatusVariant(project.status);

                    return (
                      <TableRow key={project.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-semibold text-foreground">
                              {project.name}
                            </div>
                            {project.description && (
                              <div className="text-sm text-muted-foreground line-clamp-1">
                                {project.description}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium">
                            <div className={`h-2 w-2 rounded-full ${status.bgColor}`}></div>
                            {getStatusIcon(project.status)}
                            <span className={status.color}>
                              {status.label}
                            </span>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">{project.completedTasks}/{project.totalTasks} tasks</span>
                              <span className="font-medium text-foreground">{project.progress}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${status.bgColor}`}
                                style={{ width: `${project.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="font-medium">{project.owner}</div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>{project.teamSize}</span>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {formatDate(project.createdAt)}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {formatDate(project.dueDate)}
                          </div>
                        </TableCell>
                        
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewProject(project)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {}}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {}}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination Controls */}
          {filteredProjects.length > 0 && totalPages > 1 && (
            <div className="flex items-center justify-center px-8 py-6 border-t bg-gray-50/50">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {/* First page */}
                  {currentPage > 3 && (
                    <>
                      <Button
                        variant={currentPage === 1 ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(1)}
                        className="h-8 w-8 p-0"
                      >
                        1
                      </Button>
                      {currentPage > 4 && (
                        <span className="text-muted-foreground px-2">...</span>
                      )}
                    </>
                  )}

                  {/* Pages around current page */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                    if (pageNum > totalPages) return null;
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                        className="h-8 w-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    );
                  })}

                  {/* Last page */}
                  {currentPage < totalPages - 2 && (
                    <>
                      {currentPage < totalPages - 3 && (
                        <span className="text-muted-foreground px-2">...</span>
                      )}
                      <Button
                        variant={currentPage === totalPages ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(totalPages)}
                        className="h-8 w-8 p-0"
                      >
                        {totalPages}
                      </Button>
                    </>
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Project Dialog */}
      {viewDialogOpen && selectedProject && (
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{selectedProject.name}</DialogTitle>
              <DialogDescription>
                Project details and information
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Description</label>
                <p className="text-sm text-foreground mt-1">{selectedProject.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="flex items-center gap-2 mt-1">
                    {getStatusIcon(selectedProject.status)}
                    <span className="text-sm text-foreground">{getStatusVariant(selectedProject.status).label}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Progress</label>
                  <p className="text-sm text-foreground mt-1">{selectedProject.progress}%</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Owner</label>
                  <p className="text-sm text-foreground mt-1">{selectedProject.owner}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Team Size</label>
                  <p className="text-sm text-foreground mt-1">{selectedProject.teamSize}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created</label>
                  <p className="text-sm text-foreground mt-1">{formatDate(selectedProject.createdAt)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Due Date</label>
                  <p className="text-sm text-foreground mt-1">{formatDate(selectedProject.dueDate)}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Tasks</label>
                <p className="text-sm text-foreground mt-1">
                  {selectedProject.completedTasks} of {selectedProject.totalTasks} tasks completed
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
