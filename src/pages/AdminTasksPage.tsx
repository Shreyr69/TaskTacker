import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PRIORITY_LABELS, STATUS_LABELS, Priority, TaskStatus } from '@/types';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { toast } from 'sonner';
import { Settings, Users, Clock, Save, RotateCcw, Search } from 'lucide-react';

interface TaskChanges {
  priority?: Priority;
  status?: TaskStatus;
  assigneeId?: string | null;
}

const AdminTasksPage: React.FC = () => {
  const { tasks, users, updateTask, refreshTasks } = useApp();
  const [pendingChanges, setPendingChanges] = useState<Record<string, TaskChanges>>({});
  const [savingTaskId, setSavingTaskId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string | 'all'>('all');

  const handlePriorityChange = (taskId: string, newPriority: Priority) => {
    setPendingChanges(prev => ({
      ...prev,
      [taskId]: {
        ...prev[taskId],
        priority: newPriority
      }
    }));
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    setPendingChanges(prev => ({
      ...prev,
      [taskId]: {
        ...prev[taskId],
        status: newStatus
      }
    }));
  };

  const handleAssigneeChange = (taskId: string, newAssigneeId: string | null) => {
    setPendingChanges(prev => ({
      ...prev,
      [taskId]: {
        ...prev[taskId],
        assigneeId: newAssigneeId
      }
    }));
  };

  const handleSaveChanges = async (taskId: string) => {
    const changes = pendingChanges[taskId];
    if (!changes) return;

    setSavingTaskId(taskId);
    try {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        const updates: any = {};
        if (changes.priority !== undefined) updates.priority = changes.priority;
        if (changes.status !== undefined) updates.status = changes.status;
        if (changes.assigneeId !== undefined) updates.assigneeId = changes.assigneeId;

        // For admin changes, we don't need custom remarks as the system will generate appropriate messages
        await updateTask(taskId, updates);
        
        // Refresh tasks to ensure UI shows latest data
        await refreshTasks();
        
        // Remove pending changes after successful save
        setPendingChanges(prev => {
          const newChanges = { ...prev };
          delete newChanges[taskId];
          return newChanges;
        });
        
        toast.success('Task updated successfully');
      }
    } catch (error) {
      console.error('Failed to update task:', error);
      toast.error('Failed to update task');
    } finally {
      setSavingTaskId(null);
    }
  };

  const handleResetChanges = (taskId: string) => {
    setPendingChanges(prev => {
      const newChanges = { ...prev };
      delete newChanges[taskId];
      return newChanges;
    });
  };

  const getDisplayValue = (taskId: string, field: keyof TaskChanges, originalValue: any) => {
    const changes = pendingChanges[taskId];
    if (changes && changes[field] !== undefined) {
      return changes[field];
    }
    return originalValue;
  };

  const hasChanges = (taskId: string) => {
    return pendingChanges[taskId] && Object.keys(pendingChanges[taskId]).length > 0;
  };

  const usersList = users.filter(p => p.role === 'developer');

  // Filter tasks based on search query and filters
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === 'all' || task.assigneeId === assigneeFilter;
    
    return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
  });

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Task Management</h1>
          <p className="text-muted-foreground">Manage task priorities, assignments, and status</p>
        </div>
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

        <Select value={assigneeFilter} onValueChange={(value) => setAssigneeFilter(value as string | 'all')}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by assignee" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Assignees</SelectItem>
            {usersList.map(user => (
              <SelectItem key={user.user_id} value={user.user_id}>
                <div className="flex items-center gap-2">
                  <Avatar className="h-4 w-4">
                    <AvatarImage src={user.avatar_url} />
                    <AvatarFallback className="text-xs">{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  {user.name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {filteredTasks.map((task) => (
          <Card key={task.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{task.title}</CardTitle>
                  <CardDescription className="mt-2 line-clamp-2">
                    {task.description}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Priority Management */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority</label>
                  <Select
                    value={getDisplayValue(task.id, 'priority', task.priority)}
                    onValueChange={(value: Priority) => handlePriorityChange(task.id, value)}
                    disabled={savingTaskId === task.id}
                  >
                    <SelectTrigger className={hasChanges(task.id) && pendingChanges[task.id]?.priority !== undefined ? "border-orange-500" : ""}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PRIORITY_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Status Management */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={getDisplayValue(task.id, 'status', task.status)}
                    onValueChange={(value: TaskStatus) => handleStatusChange(task.id, value)}
                    disabled={savingTaskId === task.id}
                  >
                    <SelectTrigger className={hasChanges(task.id) && pendingChanges[task.id]?.status !== undefined ? "border-orange-500" : ""}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Assignee Management */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Assignee</label>
                  <Select
                    value={getDisplayValue(task.id, 'assigneeId', task.assigneeId) || "unassigned"}
                    onValueChange={(value) => 
                      handleAssigneeChange(task.id, value === "unassigned" ? null : value)
                    }
                    disabled={savingTaskId === task.id}
                  >
                    <SelectTrigger className={hasChanges(task.id) && pendingChanges[task.id]?.assigneeId !== undefined ? "border-orange-500" : ""}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {usersList.map((dev) => (
                        <SelectItem key={dev.id} value={dev.user_id}>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={dev.avatar_url} />
                              <AvatarFallback>{dev.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            {dev.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Save/Reset Changes Buttons */}
              {hasChanges(task.id) && (
                <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                  <Button
                    onClick={() => handleSaveChanges(task.id)}
                    disabled={savingTaskId === task.id}
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    {savingTaskId === task.id ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button
                    onClick={() => handleResetChanges(task.id)}
                    disabled={savingTaskId === task.id}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </Button>
                  <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-700 border-orange-200">
                    Unsaved changes
                  </Badge>
                </div>
              )}

              {/* Task Info */}
              <div className="flex items-center gap-6 mt-4 pt-4 border-t text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>Requester: {task.requester.name}</span>
                </div>
                {task.assignee && (
                  <div className="flex items-center gap-1">
                    <Avatar className="h-4 w-4">
                      <AvatarImage src={task.assignee.avatar_url} />
                      <AvatarFallback>{task.assignee.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>Assigned to: {task.assignee.name}</span>
                  </div>
                )}
                {task.estimatedHours && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{task.estimatedHours}h estimated</span>
                  </div>
                )}
                <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Settings className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {tasks.length === 0 ? 'No tasks available' : 'No tasks found'}
            </h3>
            <p className="text-muted-foreground text-center">
              {tasks.length === 0 
                ? 'There are no tasks in the system to manage.'
                : 'Try adjusting your search or filter criteria.'
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminTasksPage;