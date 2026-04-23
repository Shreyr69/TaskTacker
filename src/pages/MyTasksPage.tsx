import React, { useMemo, useState } from 'react';
import { Clock, CheckCircle2, Pause, Play, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskDetailsModal } from '../components/tasks/TaskDetailsModal';
import { RemarksPopup } from '../components/tasks/RemarksPopup';
import { StatsCard } from '../components/dashboard/StatsCard';
import { useApp } from '../context/AppContext';
import { useAuth } from '@/hooks/useAuth';
import { TaskStatus, Task, STATUS_LABELS, Priority } from '../types';

const MyTasksPage: React.FC = () => {
  const { tasks, users, updateTask } = useApp();
  const { profile } = useAuth();
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showRemarksPopup, setShowRemarksPopup] = useState(false);
  const [coordinatorFilter, setCoordinatorFilter] = useState<string | 'all'>('all');
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    taskId: string;
    newStatus: TaskStatus;
    action: string;
  } | null>(null);

  const myTasks = tasks.filter(task => 
    task.assigneeId === profile?.user_id
  );

  const coordinatorOptions = useMemo(() => users.filter(u => u.role === 'coordinator'), [users]);
  
  // Apply search and filters
  const filteredTasks = myTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesCoordinator = coordinatorFilter === 'all' || task.requesterId === coordinatorFilter;
    
    return matchesSearch && matchesStatus && matchesPriority && matchesCoordinator;
  });

  const inProgressTasks = myTasks.filter(task => task.status === 'in-progress').length;
  const onHoldTasks = myTasks.filter(task => task.status === 'on-hold').length;
  const testingTasks = myTasks.filter(task => task.status === 'testing').length;
  const completedTasks = myTasks.filter(task => task.status === 'completed').length;

  const handleStatusChange = (taskId: string, newStatus: TaskStatus, action: string) => {
    setPendingStatusChange({ taskId, newStatus, action });
    setShowRemarksPopup(true);
  };

  const handleStatusChangeSubmit = async (remarks: string, attachment: File | null) => {
    if (!pendingStatusChange) return;
    
    try {
      await updateTask(
        pendingStatusChange.taskId, 
        { status: pendingStatusChange.newStatus }, 
        remarks, 
        pendingStatusChange.currentStatus,
        attachment
      );
      
      setShowRemarksPopup(false);
      setPendingStatusChange(null);
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Tasks</h1>
        <p className="text-muted-foreground">
          Tasks assigned to you and your progress
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard
          title="In Progress"
          value={inProgressTasks}
          icon={Play}
          color="primary"
        />
        <StatsCard
          title="On Hold"
          value={onHoldTasks}
          icon={Pause}
          color="warning"
        />
        <StatsCard
          title="In Review"
          value={testingTasks}
          icon={Clock}
          color="success"
        />
        <StatsCard
          title="Completed"
          value={completedTasks}
          icon={CheckCircle2}
          color="success"
        />
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as TaskStatus | 'all')}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="on-hold">On Hold</SelectItem>
            <SelectItem value="testing">In Review</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priorityFilter} onValueChange={(value) => setPriorityFilter(value as Priority | 'all')}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="P1">Critical</SelectItem>
            <SelectItem value="P2">High</SelectItem>
            <SelectItem value="P3">Normal</SelectItem>
            <SelectItem value="P4">Low</SelectItem>
          </SelectContent>
        </Select>

        {/* Coordinator filter for users */}
        {profile?.role === 'developer' && (
          <Select value={coordinatorFilter} onValueChange={(value) => setCoordinatorFilter(value as string | 'all')}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue placeholder="Filter by coordinator" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Coordinators</SelectItem>
              {coordinatorOptions.map(coord => (
                <SelectItem key={coord.user_id} value={coord.user_id}>{coord.name || coord.user_id}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredTasks.map((task) => (
          <div key={task.id} className="relative">
            <TaskCard
              task={task}
              showAssignee={false}
              onClick={() => handleTaskClick(task)}
            />
            
            <div className="mt-2 flex gap-2">
              {task.status === 'new' && (
                <Button
                  size="sm"
                  onClick={() => handleStatusChange(task.id, 'in-progress', 'Start Work')}
                  className="flex-1"
                >
                  Start Work
                </Button>
              )}
              
              {task.status === 'in-progress' && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusChange(task.id, 'on-hold', 'Hold')}
                    className="flex-1"
                  >
                    <Pause className="w-3 h-3 mr-1" />
                    Hold
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleStatusChange(task.id, 'testing', 'Ready for Review')}
                    className="flex-1"
                  >
                    Ready for Review
                  </Button>
                </>
              )}
              
              {task.status === 'on-hold' && (
                <Button
                  size="sm"
                  onClick={() => handleStatusChange(task.id, 'in-progress', 'Resume')}
                  className="flex-1"
                >
                  <Play className="w-3 h-3 mr-1" />
                  Resume
                </Button>
              )}
            </div>
          </div>
        ))}
        
        {filteredTasks.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground text-lg">
              {myTasks.length === 0 ? 'No tasks assigned to you' : 'No tasks found'}
            </p>
            <p className="text-muted-foreground text-sm">
              {myTasks.length === 0 
                ? 'Check the Available Tasks page to claim new work'
                : 'Try adjusting your search or filter criteria'
              }
            </p>
          </div>
        )}
      </div>

      <TaskDetailsModal
        task={selectedTask}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />

      <RemarksPopup
        open={showRemarksPopup}
        onOpenChange={setShowRemarksPopup}
        onSubmit={handleStatusChangeSubmit}
        title={pendingStatusChange?.action || "Status Change"}
        description={`You are about to change the task status to ${pendingStatusChange?.newStatus ? STATUS_LABELS[pendingStatusChange.newStatus] : ''}. Add any remarks about this status change.`}
        submitButtonText="Update Status"
        isLoading={false}
        newStatus={pendingStatusChange?.newStatus}
      />
    </div>
  );
};

export default MyTasksPage;