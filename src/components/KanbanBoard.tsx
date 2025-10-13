import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, KanbanColumn } from '@/types/task';
import { TaskCard } from './TaskCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TaskDetailsModal } from './TaskDetailsModal';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface KanbanBoardProps {
  tasks: Task[];
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  currentUserId: string;
  currentUserName: string;
  isDialogOpen?: boolean;
}

const columns: KanbanColumn[] = [
  {
    id: 'backlog',
    title: 'Backlog',
    tasks: [],
    color: 'bg-gray-50 border-gray-200'
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    tasks: [],
    color: 'bg-blue-50 border-blue-200'
  },
  {
    id: 'review',
    title: 'Review',
    tasks: [],
    color: 'bg-yellow-50 border-yellow-200'
  },
  {
    id: 'done',
    title: 'Done',
    tasks: [],
    color: 'bg-green-50 border-green-200'
  }
];

// Sortable Task Card Component
interface SortableTaskCardProps {
  task: Task;
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  currentUserId: string;
  currentUserName: string;
}

const SortableTaskCard: React.FC<SortableTaskCardProps> = ({
  task,
  onTaskClick,
  onStatusChange,
  currentUserId,
  currentUserName
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard
        task={task}
        onTaskClick={onTaskClick}
        onStatusChange={onStatusChange}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
      />
    </div>
  );
};

// Droppable Column Component
interface DroppableColumnProps {
  column: KanbanColumn;
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  currentUserId: string;
  currentUserName: string;
}

const DroppableColumn: React.FC<DroppableColumnProps> = ({
  column,
  onTaskClick,
  onStatusChange,
  currentUserId,
  currentUserName
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div key={column.id} className="flex-shrink-0 w-80">
      <Card className={`h-full ${column.color} ${isOver ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-700">
              {column.title}
            </CardTitle>
            <Badge variant="secondary" className="text-xs">
              {column.tasks.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <SortableContext
            items={column.tasks.map(task => task.id)}
            strategy={verticalListSortingStrategy}
          >
            <div ref={setNodeRef} className="space-y-3 min-h-96">
              {column.tasks.map((task) => (
                <SortableTaskCard
                  key={task.id}
                  task={task}
                  onTaskClick={onTaskClick}
                  onStatusChange={onStatusChange}
                  currentUserId={currentUserId}
                  currentUserName={currentUserName}
                />
              ))}
            </div>
          </SortableContext>
        </CardContent>
      </Card>
    </div>
  );
};

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onTaskUpdate,
  currentUserId,
  currentUserName,
  isDialogOpen = false
}) => {
  const [kanbanColumns, setKanbanColumns] = useState<KanbanColumn[]>(columns);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [timerUpdate, setTimerUpdate] = useState(0);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // Configure sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
      disabled: isDialogOpen, // Disable drag & drop when dialog is open
    })
  );

  // Update columns when tasks change
  useEffect(() => {
    const updatedColumns = columns.map(column => ({
      ...column,
      tasks: tasks.filter(task => task.status === column.id)
    }));
    setKanbanColumns(updatedColumns);
  }, [tasks]);

  // Timer state listener to force re-renders when timer changes
  useEffect(() => {
    const interval = setInterval(() => {
      // Force update every second to ensure real-time timer display
      setTimerUpdate(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Drag and drop handlers
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find(t => t.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Find the active task
    const activeTask = tasks.find(task => task.id === activeId);
    if (!activeTask) return;

    // Find the column we're hovering over
    const overColumn = columns.find(column => column.id === overId);
    if (!overColumn) return;

    // If we're dragging over a different column, update the task status
    if (activeTask.status !== overColumn.id) {
      onTaskUpdate(activeId as string, { status: overColumn.id as TaskStatus });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Find the active task
    const activeTask = tasks.find(task => task.id === activeId);
    if (!activeTask) return;

    // Find the column we dropped on
    const overColumn = columns.find(column => column.id === overId);
    if (!overColumn) return;

    // Update task status if it changed
    if (activeTask.status !== overColumn.id) {
      onTaskUpdate(activeId as string, { status: overColumn.id as TaskStatus });
    }
  };

  const handleTaskClick = (task: Task) => {
    console.log('Task clicked:', task.title, 'ID:', task.id);
    console.log('Current tasks in board:', tasks.map(t => ({ id: t.id, title: t.title })));
    setSelectedTask(task);
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    onTaskUpdate(taskId, { status: newStatus });
  };

  const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    onTaskUpdate(taskId, updates);
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask({ ...selectedTask, ...updates });
    }
  };

  return (
    <div className="h-full overflow-hidden">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex h-full space-x-6 p-6 overflow-x-auto">
          {kanbanColumns.map((column) => (
            <DroppableColumn
              key={column.id}
              column={column}
              onTaskClick={handleTaskClick}
              onStatusChange={handleStatusChange}
              currentUserId={currentUserId}
              currentUserName={currentUserName}
            />
          ))}
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeTask ? (
            <div className="rotate-3 opacity-90">
              <TaskCard
                task={activeTask}
                onTaskClick={() => {}}
                onStatusChange={() => {}}
                currentUserId={currentUserId}
                currentUserName={currentUserName}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Task Details Modal */}
      {selectedTask && (
        <TaskDetailsModal
          task={selectedTask}
          onClose={() => {
            console.log('Modal closing for task:', selectedTask.title);
            setSelectedTask(null);
          }}
          onTaskUpdate={handleTaskUpdate}
          currentUserId={currentUserId}
          currentUserName={currentUserName}
          onTimerChange={() => {
            console.log('Timer changed in modal, updating KanbanBoard');
            setTimerUpdate(prev => prev + 1);
          }}
        />
      )}
    </div>
  );
};
