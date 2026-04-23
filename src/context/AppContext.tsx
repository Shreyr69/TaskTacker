import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Task, Profile, PRIORITY_LABELS } from '../types';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface AppContextType {
  tasks: Task[];
  users: Profile[];
  loading: boolean;
  updateTask: (taskId: string, updates: Partial<Task>, remarks?: string, fromStatus?: string, attachment?: File | null) => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'activityLog' | 'timeLogs' | 'dailyLogs' | 'assignedToProfile'>) => Promise<string | null>;
  addDailyLog: (taskId: string, updateText: string, attachment?: File | null) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  refreshTasks: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const { user, profile } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  // Helper function to upload file to Supabase Storage
  const uploadFile = async (file: File, taskId: string, folder: string): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${folder}/${taskId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('task-attachments')
        .upload(filePath, file);

      if (uploadError) {
        console.error('Error uploading file:', uploadError);
        return null;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('task-attachments')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error in file upload:', error);
      return null;
    }
  };

  const fetchTasks = async () => {
    try {
      const { data: tasksData, error } = await supabase
        .from('tasks')
        .select(`
          *,
          requester:profiles!tasks_requester_id_fkey(*),
          assignee:profiles!tasks_assignee_id_fkey(*),
          assignedToProfile:profiles!tasks_assigned_to_fkey(*),
          task_attachments(*),
          activity_logs(*,
            profiles(*)
          ),
          time_logs(*,
            profiles(*)
          ),
          daily_logs(*,
            profiles(*)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedTasks: Task[] = tasksData.map(task => ({
        id: task.id,
        title: task.title,
        description: task.description,
        status: task.status as Task['status'],
        priority: task.priority as Task['priority'],
        requesterId: task.requester_id,
        assigneeId: task.assignee_id,
        assignedTo: task.assigned_to,
        estimatedHours: task.estimated_hours,
        dueDate: task.due_date ? new Date(task.due_date) : undefined,
        completedAt: task.completed_at ? new Date(task.completed_at) : undefined,
        createdAt: new Date(task.created_at),
        updatedAt: new Date(task.updated_at),
        requester: task.requester as Profile,
        assignee: task.assignee as Profile,
        assignedToProfile: task.assignedToProfile as Profile,
        attachments: task.task_attachments?.map(att => ({
          id: att.id,
          name: att.name,
          url: att.url,
          type: att.type,
          size: att.size,
          uploadedAt: new Date(att.created_at),
          uploadedBy: att.uploaded_by
        })) || [],
        activityLog: task.activity_logs?.map(log => ({
          id: log.id,
          taskId: log.task_id,
          userId: log.user_id,
          action: log.action,
          details: log.details,
          timestamp: new Date(log.created_at),
          user: log.profiles as Profile,
          attachmentUrl: log.attachment_url,
          attachmentName: log.attachment_name,
          attachmentType: log.attachment_type,
          attachmentSize: log.attachment_size
        })) || [],
        timeLogs: task.time_logs?.map(timeLog => ({
          id: timeLog.id,
          taskId: timeLog.task_id,
          userId: timeLog.user_id,
          description: timeLog.description,
          timeSpent: timeLog.time_spent,
          loggedAt: new Date(timeLog.logged_at),
          user: timeLog.profiles as Profile
        })) || [],
        dailyLogs: task.daily_logs?.map(dailyLog => ({
          id: dailyLog.id,
          taskId: dailyLog.task_id,
          userId: dailyLog.user_id,
          updateText: dailyLog.update_text,
          createdAt: new Date(dailyLog.created_at),
          user: dailyLog.profiles as Profile,
          attachmentUrl: dailyLog.attachment_url,
          attachmentName: dailyLog.attachment_name,
          attachmentType: dailyLog.attachment_type,
          attachmentSize: dailyLog.attachment_size
        })) || []
      }));

      setTasks(transformedTasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('name');

      if (error) throw error;
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTasks();
      fetchUsers();
    }
  }, [user]);

  const updateTask = async (taskId: string, updates: Partial<Task>, remarks?: string, fromStatus?: string, attachment?: File | null) => {
    if (!user) throw new Error('User not authenticated');

    try {
      // Upload attachment if provided
      let attachmentUrl: string | null = null;
      let attachmentName: string | null = null;
      let attachmentType: string | null = null;
      let attachmentSize: number | null = null;

      if (attachment) {
        attachmentUrl = await uploadFile(attachment, taskId, 'activity-logs');
        if (attachmentUrl) {
          attachmentName = attachment.name;
          attachmentType = attachment.type;
          attachmentSize = attachment.size;
        }
      }

      // Prepare update data
      const updateData: any = { updated_at: new Date().toISOString() };
      if (updates.status) updateData.status = updates.status;
      if (updates.assigneeId !== undefined) updateData.assignee_id = updates.assigneeId;
      if (updates.priority) updateData.priority = updates.priority;
      if (updates.estimatedHours !== undefined) updateData.estimated_hours = updates.estimatedHours;
      if (updates.dueDate) updateData.due_date = updates.dueDate.toISOString();
      if (updates.completedAt) updateData.completed_at = updates.completedAt.toISOString();

      console.log('Updating task with data:', updateData);
      
      const { data, error } = await supabase
        .from('tasks')
        .update(updateData)
        .eq('id', taskId)
        .select();

      if (error) {
        console.error('Database update error:', error);
        throw error;
      }

      console.log('Task updated successfully:', data);

      // Add activity log with remarks or default message
      let actionDetails = '';
      let action = '';
      
      // Get current task data for comparison
      const current = tasks.find(t => t.id === taskId);
      
      // Assignee change detection
      if (updates.assigneeId !== undefined) {
        const prevAssigneeId = current?.assigneeId;
        const newAssigneeId = updates.assigneeId;
        
        if (prevAssigneeId !== newAssigneeId) {
          action = 'task_reassigned';
          
          // Get assignee names
          const prevAssignee = prevAssigneeId ? users.find(u => u.user_id === prevAssigneeId) : null;
          const newAssignee = newAssigneeId ? users.find(u => u.user_id === newAssigneeId) : null;
          
          const prevName = prevAssignee ? prevAssignee.name : 'Unassigned';
          const newName = newAssignee ? newAssignee.name : 'Unassigned';
          
          actionDetails = remarks || `Task reassigned from ${prevName} to ${newName}`;
        }
      }
      
      // Priority change detection
      if (updates.priority && !action) {
        const prevPriority = current?.priority;
        const newPriority = updates.priority;
        if (prevPriority && newPriority && prevPriority !== newPriority) {
          action = 'priority_change';
          const prevLabel = PRIORITY_LABELS[prevPriority];
          const newLabel = PRIORITY_LABELS[newPriority];
          actionDetails = remarks || `Priority changed from ${prevLabel} to ${newLabel}`;
        }
      }
      
      if (!action) {
        if (updates.status === 'completed') {
          action = 'task_approved';
          actionDetails = remarks || 'Task has been approved and marked as completed';
        } else if (updates.status === 'in-progress' && updates.assigneeId && !updates.fromStatus) {
          // Task claimed (new assignment)
          action = 'task_claimed';
          actionDetails = remarks || 'Task has been claimed and moved to In Progress status';
        } else if (updates.status === 'in-progress' && updates.fromStatus === 'on-hold') {
          // Task resumed from hold
          action = 'task_resumed';
          actionDetails = remarks || 'Task has been resumed and returned to In Progress status';
        } else if (updates.status === 'in-progress' && updates.fromStatus === 'testing') {
          // Task rejected by coordinator from testing
          action = 'task_rejected';
          actionDetails = remarks || 'Task has been rejected and returned to In Progress for revision';
        } else if (updates.status === 'on-hold') {
          action = 'task_put_on_hold';
          actionDetails = remarks || 'Task has been temporarily placed on hold';
        } else if (updates.status === 'testing') {
          action = 'task_ready_for_review';
          actionDetails = remarks || 'Task has been marked as ready for review';
        } else if (updates.status) {
          action = 'status_change';
          actionDetails = remarks || `Task status has been updated to ${updates.status}`;
        } else if (!remarks && (updates.title || updates.description || updates.estimatedHours !== undefined || updates.dueDate)) {
          action = 'task_updated';
          actionDetails = 'Task details have been updated';
        }
      }
      
      const { error: logError } = await supabase
        .from('activity_logs')
        .insert({
          task_id: taskId,
          user_id: user.id,
          action: action || 'task_updated',
          details: actionDetails || remarks || 'Task details have been updated',
          attachment_url: attachmentUrl,
          attachment_name: attachmentName,
          attachment_type: attachmentType,
          attachment_size: attachmentSize
        });

      if (logError) {
        console.error('Error adding activity log:', logError);
      }

      await fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      throw error; // Re-throw to let AdminTasksPage handle the error
    }
  };

  const addTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'activityLog' | 'timeLogs' | 'dailyLogs'>): Promise<string | null> => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          title: taskData.title,
          description: taskData.description,
          status: taskData.status || 'new',
          priority: taskData.priority || 'P3',
          requester_id: user.id,
          assignee_id: taskData.assigneeId || null,
          assigned_to: taskData.assignedTo || null,
          estimated_hours: taskData.estimatedHours || 0,
          due_date: taskData.dueDate?.toISOString()
        })
        .select('id')
        .single();

      if (error) throw error;
      await fetchTasks();
      return data?.id || null;
    } catch (error) {
      console.error('Error adding task:', error);
      throw error;
    }
  };

  const addDailyLog = async (taskId: string, updateText: string, attachment?: File | null) => {
    if (!user) throw new Error('User not authenticated');

    try {
      // Upload attachment if provided
      let attachmentUrl: string | null = null;
      let attachmentName: string | null = null;
      let attachmentType: string | null = null;
      let attachmentSize: number | null = null;

      if (attachment) {
        attachmentUrl = await uploadFile(attachment, taskId, 'daily-logs');
        if (attachmentUrl) {
          attachmentName = attachment.name;
          attachmentType = attachment.type;
          attachmentSize = attachment.size;
        }
      }

      const { error } = await supabase
        .from('daily_logs')
        .insert({
          task_id: taskId,
          user_id: user.id,
          update_text: updateText,
          attachment_url: attachmentUrl,
          attachment_name: attachmentName,
          attachment_type: attachmentType,
          attachment_size: attachmentSize
        });

      if (error) throw error;

      // Add activity log for the daily log
      const { error: logError } = await supabase
        .from('activity_logs')
        .insert({
          task_id: taskId,
          user_id: user.id,
          action: 'daily_log_added',
          details: updateText,
          attachment_url: attachmentUrl,
          attachment_name: attachmentName,
          attachment_type: attachmentType,
          attachment_size: attachmentSize
        });

      if (logError) {
        console.error('Error adding activity log for daily log:', logError);
      }

      await fetchTasks();
    } catch (error) {
      console.error('Error adding daily log:', error);
      throw error;
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;
      await fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const refreshTasks = async () => {
    await fetchTasks();
  };

  const value: AppContextType = {
    tasks,
    users,
    loading,
    updateTask,
    addTask,
    addDailyLog,
    deleteTask,
    refreshTasks
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};