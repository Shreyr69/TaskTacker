import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskDetailsModal } from '../components/tasks/TaskDetailsModal';
import { useApp } from '../context/AppContext';
import { TaskStatus, STATUS_LABELS, Task } from '../types';

const statusColumns: TaskStatus[] = ['new', 'in-progress', 'on-hold', 'testing', 'completed'];

const KanbanPage: React.FC = () => {
  const { tasks } = useApp();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter(task => task.status === status);
  };

  const getStatusColor = (status: TaskStatus) => {
    const colors: Record<TaskStatus, string> = {
      'new': 'bg-status-new',
      'in-progress': 'bg-status-progress',
      'on-hold': 'bg-status-hold',
      'testing': 'bg-status-testing',
      'completed': 'bg-status-completed'
    };
    return colors[status];
  };

  return (
    <>
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Kanban Board</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Visual task management across all stages - Track progress from initial request to completion
          </p>
        </div>

        <div className="max-w-2xl mx-auto space-y-4">
          {statusColumns.map((status, index) => {
            const statusTasks = getTasksByStatus(status);
            
            return (
              <Card key={status} className="relative overflow-hidden bg-gradient-card border-0 shadow-md">
                <div className={`absolute top-0 left-0 right-0 h-1 ${getStatusColor(status)}`} />
                
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                        {index + 1}
                      </div>
                      <span className="text-lg font-semibold">{STATUS_LABELS[status]}</span>
                    </div>
                    <Badge 
                      variant="outline"
                      className={`${getStatusColor(status)} text-white font-medium px-3 py-1 hover:opacity-90 transition-colors shadow-sm`}
                    >
                      {statusTasks.length} {statusTasks.length === 1 ? 'task' : 'tasks'}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="pt-0">
                  {statusTasks.length > 0 ? (
                    <div className="grid gap-3">
                      {statusTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onClick={() => handleTaskClick(task)}
                          className="shadow-sm"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted/50 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-muted-foreground/20" />
                      </div>
                      <p className="font-medium">No tasks in this stage</p>
                      <p className="text-sm mt-1">Tasks will appear here when they reach this status</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <TaskDetailsModal 
        task={selectedTask}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </>
  );
};

export default KanbanPage;