import React from 'react';
import { X, Calendar, Clock, User, Paperclip, MessageSquare, Download, FileText } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Task } from '../../types';
import { PriorityBadge } from '../common/PriorityBadge';
import { StatusBadge } from '../common/StatusBadge';
import { DailyLogForm } from './DailyLogForm';
import { useApp } from '../../context/AppContext';
import { formatDistanceToNow, format } from 'date-fns';
import { cn } from '@/lib/utils';

interface TaskDetailsModalProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TaskDetailsModal: React.FC<TaskDetailsModalProps> = ({
  task,
  open,
  onOpenChange,
}) => {
  const { tasks, refreshTasks } = useApp();
  
  if (!task) return null;
  
  // Get the latest task data from context to ensure we have the most up-to-date information
  const currentTask = tasks.find(t => t.id === task.id) || task;

  const isOverdue = currentTask.dueDate && new Date() > currentTask.dueDate && currentTask.status !== 'completed';
  const totalTimeSpent = currentTask.timeLogs.reduce((total, log) => total + log.timeSpent, 0);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const isImageFile = (filename: string) => {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
    return imageExtensions.some(ext => filename.toLowerCase().endsWith(ext));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] p-0 gap-0 bg-gradient-card z-50 flex flex-col">
        <DialogHeader className="p-6 pb-4 border-b bg-card/50 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                <DialogTitle className="text-xl font-semibold mb-2 leading-tight">
                  {currentTask.title}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Task details for {currentTask.title}
                </DialogDescription>
                <div className="flex items-center gap-2 flex-wrap">
                  <PriorityBadge priority={currentTask.priority} />
                  <StatusBadge status={currentTask.status} />
                  {isOverdue && (
                    <Badge variant="destructive" className="text-xs">
                      Overdue
                    </Badge>
                  )}
                </div>
              </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-6 space-y-6 pb-8">
            {/* Description */}
            <div className="space-y-2">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Description
              </h3>
              <p className="text-foreground leading-relaxed">{currentTask.description}</p>
            </div>

            {/* Task Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                  Task Information
                </h3>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <span className="text-xs text-muted-foreground">Requested by</span>
                      <p className="font-medium">{currentTask.requester.name}</p>
                    </div>
                  </div>

                  {currentTask.assignee && (
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={currentTask.assignee.avatar_url} />
                        <AvatarFallback className="text-xs">
                          {currentTask.assignee.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <span className="text-xs text-muted-foreground">Assigned to</span>
                        <p className="font-medium">{currentTask.assignee.name}</p>
                      </div>
                    </div>
                  )}

                  {currentTask.estimatedHours && currentTask.estimatedHours > 0 && (
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <span className="text-xs text-muted-foreground">Estimated Hours</span>
                        <p className="font-medium">{currentTask.estimatedHours}h</p>
                      </div>
                    </div>
                  )}

                  {totalTimeSpent > 0 && (
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-success" />
                      <div>
                        <span className="text-xs text-muted-foreground">Time Logged</span>
                        <p className="font-medium text-success">{Math.round(totalTimeSpent / 60)}h</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Dates */}
              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                  Timeline
                </h3>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <span className="text-xs text-muted-foreground">Created</span>
                      <p className="font-medium">{format(currentTask.createdAt, 'MMM dd, yyyy HH:mm')}</p>
                    </div>
                  </div>

                  {currentTask.dueDate && (
                    <div className="flex items-center gap-3">
                      <Calendar className={cn("w-4 h-4", isOverdue ? "text-destructive" : "text-muted-foreground")} />
                      <div>
                        <span className="text-xs text-muted-foreground">Due Date</span>
                        <p className={cn("font-medium", isOverdue && "text-destructive")}>
                          {format(currentTask.dueDate, 'MMM dd, yyyy HH:mm')}
                        </p>
                      </div>
                    </div>
                  )}

                  {currentTask.completedAt && (
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-success" />
                      <div>
                        <span className="text-xs text-muted-foreground">Completed</span>
                        <p className="font-medium text-success">{format(currentTask.completedAt, 'MMM dd, yyyy HH:mm')}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Attachments */}
            {currentTask.attachments.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <Paperclip className="w-4 h-4" />
                  Attachments ({currentTask.attachments.length})
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentTask.attachments.map((attachment) => (
                    <div 
                      key={attachment.id} 
                      className="group border rounded-lg overflow-hidden bg-card hover:shadow-md transition-all"
                    >
                      {isImageFile(attachment.name) ? (
                        <div className="aspect-video bg-muted flex items-center justify-center overflow-hidden rounded-t-lg">
                          <img 
                            src={attachment.url} 
                            alt={attachment.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                          />
                        </div>
                      ) : (
                        <div className="aspect-video bg-muted flex items-center justify-center rounded-t-lg">
                          <Paperclip className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                      
                      <div className="p-3">
                        <p className="font-medium text-sm line-clamp-1" title={attachment.name}>
                          {attachment.name}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-muted-foreground">
                            {formatFileSize(attachment.size)}
                          </span>
                          <div className="flex gap-1">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-6 px-2"
                              onClick={() => window.open(attachment.url, '_blank')}
                              title="View"
                            >
                              View
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-6 px-2"
                              onClick={() => {
                                const link = document.createElement('a');
                                link.href = attachment.url;
                                link.download = attachment.name;
                                link.click();
                              }}
                              title="Download"
                            >
                              <Download className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Activity Log */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2 whitespace-nowrap">
                  <MessageSquare className="w-4 h-4" />
                  Activity ({currentTask.activityLog.length})
                </h3>
                <DailyLogForm 
                  taskId={currentTask.id} 
                  taskStatus={currentTask.status}
                  onLogAdded={() => {
                    // Refresh the tasks data to show the new daily log
                    refreshTasks();
                  }} 
                />
              </div>
              
              {/* Daily Log Form will appear here when expanded */}
              
              {currentTask.activityLog.length > 0 && (
                <div className="space-y-3">
                  {currentTask.activityLog
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((log) => (
                    <div key={log.id} className="flex gap-3 p-3 rounded-lg bg-muted/30">
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarImage src={log.user.avatar_url} />
                        <AvatarFallback className="text-xs">
                          {log.user.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{log.user.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(log.timestamp, { addSuffix: true })}
                          </span>
                          {log.attachmentUrl && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 ml-auto bg-primary/10 hover:bg-primary/20 text-primary hover:text-primary-foreground rounded-full transition-all duration-200 hover:scale-110"
                              onClick={() => window.open(log.attachmentUrl, '_blank')}
                              title={`View attachment: ${log.attachmentName}`}
                            >
                              <Paperclip className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{log.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>



            {/* Time Logs */}
            {currentTask.timeLogs.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Time Logs ({currentTask.timeLogs.length})
                </h3>
                
                <div className="space-y-3">
                  {currentTask.timeLogs
                    .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime())
                    .map((timeLog) => (
                    <div key={timeLog.id} className="flex gap-3 p-3 rounded-lg bg-muted/30">
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarImage src={timeLog.user.avatar_url} />
                        <AvatarFallback className="text-xs">
                          {timeLog.user.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{timeLog.user.name}</span>
                          <Badge variant="secondary" className="text-xs">
                            {Math.round(timeLog.timeSpent / 60)}h
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(timeLog.loggedAt, { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{timeLog.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
};