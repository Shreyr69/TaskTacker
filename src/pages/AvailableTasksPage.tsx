import React, { useState } from 'react';
import { UserPlus, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskDetailsModal } from '../components/tasks/TaskDetailsModal';
import { RemarksPopup } from '../components/tasks/RemarksPopup';
import { useApp } from '../context/AppContext';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { Task } from '../types';

const AvailableTasksPage: React.FC = () => {
  const { tasks, updateTask } = useApp();
  const { profile } = useAuth();
  const { toast } = useToast();
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showRemarksPopup, setShowRemarksPopup] = useState(false);
  const [pendingClaimTaskId, setPendingClaimTaskId] = useState<string | null>(null);

  const availableTasks = tasks.filter(task => 
    task.status === 'new' && 
    (!task.assigneeId) && 
    (task.assignedTo === profile?.user_id || !task.assignedTo)
  );

  const handleClaimTask = async (taskId: string) => {
    setPendingClaimTaskId(taskId);
    setShowRemarksPopup(true);
  };

  const handleClaimTaskSubmit = async (remarks: string, attachment: File | null) => {
    if (!profile?.user_id || !pendingClaimTaskId) return;
    
    setClaimingId(pendingClaimTaskId);
    setShowRemarksPopup(false);
    
    try {
      await updateTask(pendingClaimTaskId!, { 
        status: 'in-progress', 
        assigneeId: profile?.user_id 
      }, remarks, 'new', attachment);
      toast({
        title: 'Task claimed',
        description: 'Moved to In Progress and added to My Tasks.',
      });
    } catch (error) {
      toast({
        title: 'Failed to claim task',
        description: 'Please try again or refresh.',
        variant: 'destructive',
      });
    } finally {
      setClaimingId(null);
      setPendingClaimTaskId(null);
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Available Tasks</h1>
        <p className="text-muted-foreground">
          Claim new tasks to work on
        </p>
      </div>

      {profile?.role !== 'developer' && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Only users can claim tasks. Switch to user role to claim tasks.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {availableTasks.map((task) => (
          <div key={task.id} className="relative">
            <TaskCard
              task={task}
              showAssignee={false}
              onClick={() => handleTaskClick(task)}
            />
            
            {profile?.role === 'developer' && (
              <div className="mt-2">
                <Button
                  size="sm"
                  onClick={() => handleClaimTask(task.id)}
                  disabled={claimingId === task.id}
                  aria-busy={claimingId === task.id}
                  className="w-full bg-gradient-to-r from-primary to-primary-glow hover:shadow-lg transition-all duration-200"
                >
                  <UserPlus className="w-3 h-3 mr-1" />
                  {claimingId === task.id ? 'Claiming...' : 'Claim Task'}
                </Button>
              </div>
            )}
          </div>
        ))}
        
        {availableTasks.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground text-lg">No available tasks</p>
            <p className="text-muted-foreground text-sm">
              All tasks are currently assigned or completed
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
        onSubmit={handleClaimTaskSubmit}
        title="Claim Task"
        description="You are about to claim this task and move it to In Progress. Add any remarks about why you're claiming this task."
        submitButtonText="Claim Task"
        isLoading={claimingId !== null}
        newStatus="in-progress"
      />
    </div>
  );
};

export default AvailableTasksPage;