import React, { useState } from 'react';
import { Calendar, Clock, User, Paperclip, MessageSquare, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Task } from '../../types';
import { PriorityBadge } from '../common/PriorityBadge';
import { StatusBadge } from '../common/StatusBadge';
import { RemarksPopup } from './RemarksPopup';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useApp } from '../../context/AppContext';
import { useToast } from '@/components/ui/use-toast';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  className?: string;
  showAssignee?: boolean;
  showCoordinatorControls?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
  onClick, 
  className,
  showAssignee = true,
  showCoordinatorControls = true
}) => {
  const { profile } = useAuth();
  const { updateTask } = useApp();
  const { toast } = useToast();
  const [showRemarksPopup, setShowRemarksPopup] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    action: 'approve' | 'reject';
    taskId: string;
  } | null>(null);
  const isOverdue = task.dueDate && new Date() > task.dueDate && task.status !== 'completed';
  const totalTimeSpent = task.timeLogs.reduce((total, log) => total + log.timeSpent, 0);
  
  const handleApproveTask = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPendingAction({ action: 'approve', taskId: task.id });
    setShowRemarksPopup(true);
  };

  const handleRejectTask = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPendingAction({ action: 'reject', taskId: task.id });
    setShowRemarksPopup(true);
  };

  const handleCoordinatorActionSubmit = async (remarks: string, attachment: File | null) => {
    try {
      if (pendingAction?.action === 'approve') {
        await updateTask(task.id, { status: 'completed' }, remarks, task.status, attachment);
      } else if (pendingAction?.action === 'reject') {
        await updateTask(task.id, { status: 'in-progress' }, remarks, task.status, attachment);
      }
      
      setShowRemarksPopup(false);
      setPendingAction(null);
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  return (
    <Card 
      className={cn(
        // Increased separation from parent background
        "group cursor-pointer transition-all duration-300 hover:-translate-y-[2px] rounded-xl bg-card border border-border/60 shadow-lg hover:shadow-lg ring-1 ring-transparent hover:ring-primary/15 overflow-hidden",
        isOverdue && "ring-1 ring-destructive/20 bg-destructive/5",
        className
      )}
      onClick={onClick}
    >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-primary opacity-0 group-hover:opacity-100 transition-opacity" />

      
      <CardHeader className="pb-3 relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm line-clamp-2 mb-2 group-hover:text-primary transition-colors">
              {task.title}
            </h3>
            <p className="text-muted-foreground text-xs line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          </div>
          <div className="flex flex-col gap-1 flex-shrink-0">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-4">
        {/* Requester and Due Date */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-muted-foreground/40" />
            <span className="text-xs text-muted-foreground font-medium">{task.requester.name}</span>
          </div>
          {task.dueDate && (
            <div className={cn(
              "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
              isOverdue 
                ? "bg-destructive/10 text-destructive" 
                : "bg-muted text-muted-foreground"
            )}>
              <Calendar className="w-3 h-3" />
              <span>
                {isOverdue ? 'Overdue' : formatDistanceToNow(task.dueDate, { addSuffix: true })}
              </span>
            </div>
          )}
        </div>

        {/* Assignee */}
        {showAssignee && task.assignee && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/30">
            <Avatar className="w-7 h-7 ring-2 ring-primary/20">
              <AvatarImage src={task.assignee.avatar_url} />
              <AvatarFallback className="text-xs font-medium">
                {task.assignee.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <span className="text-xs font-medium text-foreground">
                {task.assignee.name}
              </span>
              <p className="text-xs text-muted-foreground">Assignee</p>
            </div>
          </div>
        )}

        {/* Stats and Meta */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-4">
            {task.attachments.length > 0 && (
              <div className="flex items-center gap-1 text-muted-foreground group/stat hover:text-primary transition-colors">
                <Paperclip className="w-3 h-3" />
                <span className="text-xs font-medium">{task.attachments.length}</span>
              </div>
            )}
            
            {task.activityLog.length > 0 && (
              <div className="flex items-center gap-1 text-muted-foreground group/stat hover:text-primary transition-colors">
                <MessageSquare className="w-3 h-3" />
                <span className="text-xs font-medium">{task.activityLog.length}</span>
              </div>
            )}

            {totalTimeSpent > 0 && (
              <div className="flex items-center gap-1 text-success group/stat hover:text-success/80 transition-colors">
                <Clock className="w-3 h-3" />
                <span className="text-xs font-medium">{Math.round(totalTimeSpent / 60)}h</span>
              </div>
            )}
          </div>

          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(task.createdAt, { addSuffix: true })}
          </span>
        </div>

        {/* Coordinator controls for testing tasks */}
        {showCoordinatorControls && 
         profile?.role === 'coordinator' && 
         task.status === 'testing' && (
          <div className="flex gap-2 pt-3 mt-3 border-t border-border/50">
            <Button
              size="sm"
              onClick={handleApproveTask}
              className="flex-1 bg-success hover:bg-success/90 text-success-foreground shadow-md hover:shadow-lg transition-all"
            >
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={handleRejectTask}
              className="flex-1 shadow-md hover:shadow-lg transition-all"
            >
              <XCircle className="w-3 h-3 mr-1" />
              Reject
            </Button>
          </div>
        )}
      </CardContent>

      <RemarksPopup
        open={showRemarksPopup}
        onOpenChange={setShowRemarksPopup}
        onSubmit={handleCoordinatorActionSubmit}
        title={pendingAction?.action === 'approve' ? 'Approve Task' : 'Reject Task'}
        description={pendingAction?.action === 'approve' 
          ? 'You are about to approve and complete this task. Add any remarks about the approval.'
          : 'You are about to reject this task and send it back to In Progress. Add any remarks about why it was rejected.'
        }
        submitButtonText={pendingAction?.action === 'approve' ? 'Approve Task' : 'Reject Task'}
        isLoading={false}
        newStatus={pendingAction?.action === 'approve' ? 'completed' : 'in-progress'}
      />
    </Card>
  );
};