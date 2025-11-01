import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, FolderPlus, Kanban, Users } from 'lucide-react';
import { sessionService } from '@/services/sessionService';

interface ProjectSummary {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'planning' | 'on-hold';
  owner: string;
  teamSize: number;
}

const mockProjects: ProjectSummary[] = [
  {
    id: '1',
    name: 'Website Redesign',
    description: 'Updating the corporate website with new brand guidelines.',
    status: 'active',
    owner: 'Sarah Johnson',
    teamSize: 5,
  },
  {
    id: '2',
    name: 'Mobile App MVP',
    description: 'Building the first iteration of the mobile time tracking app.',
    status: 'planning',
    owner: 'David Kim',
    teamSize: 3,
  },
  {
    id: '3',
    name: 'Infrastructure Upgrade',
    description: 'Migrating core services to the new infrastructure provider.',
    status: 'on-hold',
    owner: 'Alex Martinez',
    teamSize: 4,
  },
];

function getStatusVariant(status: ProjectSummary['status']) {
  switch (status) {
    case 'active':
      return { label: 'Active', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' };
    case 'planning':
      return { label: 'Planning', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' };
    case 'on-hold':
      return { label: 'On Hold', className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' };
    default:
      return { label: 'Unknown', className: 'bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300' };
  }
}

export default function ProjectManagement() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const isAdmin = sessionService.isAdmin();

  useEffect(() => {
    setProjects(mockProjects);
  }, []);

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="w-96">
          <CardHeader className="flex items-center justify-center pb-2">
            <AlertCircle className="h-10 w-10 text-red-500" />
          </CardHeader>
          <CardContent className="text-center space-y-3">
            <CardTitle className="text-lg">Access Restricted</CardTitle>
            <p className="text-sm text-muted-foreground">
              Project management tools are available to administrators. Contact your administrator if you need access.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Project Management</h1>
          <p className="text-sm text-muted-foreground">
            Track active initiatives, assign owners, and align teams around company goals.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <Kanban className="h-4 w-4" />
            View Portfolio
          </Button>
          <Button className="gap-2">
            <FolderPlus className="h-4 w-4" />
            New Project
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {projects.map((project) => {
          const status = getStatusVariant(project.status);

          return (
            <Card key={project.id} className="border-border/60 bg-card/80 backdrop-blur-sm">
              <CardHeader className="space-y-2 pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg font-semibold text-foreground leading-tight">
                    {project.name}
                  </CardTitle>
                  <Badge className={status.className}>{status.label}</Badge>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
              </CardHeader>
              <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>{project.teamSize} team members</span>
                </div>
                <span className="font-medium text-foreground">Owner: {project.owner}</span>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

