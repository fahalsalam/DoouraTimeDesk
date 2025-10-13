import React, { useState, useEffect } from 'react';
import { Task } from '@/types/task';
import { KanbanBoard } from '@/components/KanbanBoard';
import { useTaskFilters } from '@/contexts/TaskFilterContext';
import { DialogProvider, useDialogContext } from '@/contexts/DialogContext';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

// Demo data
const demoTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Merge Start/End TimeEntry into single SP',
    description: 'Consolidate the separate start and end time entry stored procedures into a single, more efficient procedure that handles both operations.',
    status: 'in-progress',
    assignee: {
      id: '1',
      name: 'John Doe',
      avatar: '',
      email: 'john@example.com'
    },
    priority: 'high',
    createdDate: new Date('2025-09-13T09:00:00'),
    dueDate: new Date('2025-09-15T17:00:00'),
    totalTimeSpent: 0,
    isTimerRunning: false,
    tags: ['backend', 'database', 'stored-procedures']
  },
  {
    id: 'task-2',
    title: 'Implement user authentication',
    description: 'Add JWT-based authentication system with login, logout, and token refresh functionality.',
    status: 'backlog',
    assignee: {
      id: '2',
      name: 'Jane Smith',
      avatar: '',
      email: 'jane@example.com'
    },
    priority: 'medium',
    createdDate: new Date('2025-09-12T14:30:00'),
    dueDate: new Date('2025-09-20T17:00:00'),
    totalTimeSpent: 0,
    isTimerRunning: false,
    tags: ['frontend', 'authentication', 'security']
  },
  {
    id: 'task-3',
    title: 'Design responsive dashboard layout',
    description: 'Create a mobile-friendly dashboard layout that works well on all screen sizes.',
    status: 'review',
    assignee: {
      id: '3',
      name: 'Mike Johnson',
      avatar: '',
      email: 'mike@example.com'
    },
    priority: 'low',
    createdDate: new Date('2025-09-11T10:15:00'),
    dueDate: new Date('2025-09-18T17:00:00'),
    totalTimeSpent: 0,
    isTimerRunning: false,
    tags: ['frontend', 'ui', 'responsive']
  },
  {
    id: 'task-4',
    title: 'Write unit tests for API endpoints',
    description: 'Create comprehensive unit tests for all REST API endpoints to ensure reliability.',
    status: 'done',
    assignee: {
      id: '4',
      name: 'Sarah Wilson',
      avatar: '',
      email: 'sarah@example.com'
    },
    priority: 'medium',
    createdDate: new Date('2025-09-10T08:45:00'),
    dueDate: new Date('2025-09-16T17:00:00'),
    totalTimeSpent: 0,
    isTimerRunning: false,
    tags: ['testing', 'backend', 'api']
  },
  {
    id: 'task-5',
    title: 'Optimize database queries',
    description: 'Review and optimize slow database queries to improve application performance.',
    status: 'in-progress',
    assignee: {
      id: '1',
      name: 'John Doe',
      avatar: '',
      email: 'john@example.com'
    },
    priority: 'urgent',
    createdDate: new Date('2025-09-13T11:20:00'),
    dueDate: new Date('2025-09-14T17:00:00'),
    totalTimeSpent: 0,
    isTimerRunning: false,
    tags: ['database', 'performance', 'optimization']
  }
];

// Inner component that uses the dialog context
const TasksContent: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(demoTasks);
  const [currentUserId] = useState('1'); // Mock current user
  const [currentUserName] = useState('Current User'); // Mock current user name
  
  // Use filter context instead of local state
  const { searchTerm, filterStatus } = useTaskFilters();
  const { isAnyDialogOpen } = useDialogContext();

  // Load tasks from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('kanbanTasks');
    if (savedTasks) {
      try {
        const parsed = JSON.parse(savedTasks);
        const fixedTasks = parsed.map((task: any) => {
          // Fix invalid statuses
          if (!['backlog', 'in-progress', 'review', 'done'].includes(task.status)) {
            console.log('Fixing invalid status for task:', task.id, 'from', task.status, 'to backlog');
            task.status = 'backlog';
          }
          return {
            ...task,
            createdDate: new Date(task.createdDate),
            dueDate: task.dueDate ? new Date(task.dueDate) : undefined
          };
        });
        setTasks(fixedTasks);
      } catch (error) {
        console.error('Failed to load saved tasks:', error);
      }
    }
  }, []);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem('kanbanTasks', JSON.stringify(tasks));
  }, [tasks]);

    const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    console.log('Updating task:', taskId, 'with updates:', updates);
    
    // Validate status updates
    if (updates.status && !['backlog', 'in-progress', 'review', 'done'].includes(updates.status)) {
      console.log('Invalid status detected, ignoring update:', updates.status);
      return;
    }
    
    setTasks(prevTasks => {
      const updatedTasks = prevTasks.map(task =>
        task.id === taskId ? { ...task, ...updates } : task
      );
      console.log('Updated tasks:', updatedTasks);
      return updatedTasks;
    });
  };

  // Filter tasks based on search and status
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
    const result = matchesSearch && matchesStatus;
    if (!result) {
      console.log('Task filtered out:', task.title, 'matchesSearch:', matchesSearch, 'matchesStatus:', matchesStatus);
    }
    return result;
  });

  console.log('Total tasks:', tasks.length, 'Filtered tasks:', filteredTasks.length);

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="bg-background border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.history.back()}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        <KanbanBoard
          tasks={filteredTasks}
          onTaskUpdate={handleTaskUpdate}
          currentUserId={currentUserId}
          currentUserName={currentUserName}
          isDialogOpen={isAnyDialogOpen}
        />
      </div>
    </div>
  );
};

// Main component with DialogProvider
const Tasks: React.FC = () => {
  return (
    <DialogProvider>
      <TasksContent />
    </DialogProvider>
  );
};

export default Tasks;
