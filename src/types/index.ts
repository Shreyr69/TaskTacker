export type UserRole = 'coordinator' | 'developer' | 'admin';

export type TaskStatus = 'new' | 'in-progress' | 'on-hold' | 'testing' | 'completed';

export type Priority = 'P1' | 'P2' | 'P3' | 'P4';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Profile {
  id: string;
  user_id: string;
  name: string;
  role: 'coordinator' | 'developer' | 'admin';
  avatar_url?: string;
  email?: string;
  phone_number?: string;
  country?: string;
  city?: string;
  address?: string;
  bio?: string;
  designation?: string;
  created_at: string;
  updated_at: string;
}

export interface FileAttachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: Date;
  uploadedBy: string;
}

export interface ActivityLog {
  id: string;
  taskId: string;
  userId: string;
  action: string;
  details: string;
  timestamp: Date;
  user: Profile;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentType?: string;
  attachmentSize?: number;
}

export interface TimeLog {
  id: string;
  taskId: string;
  userId: string;
  description: string;
  timeSpent: number; // in minutes
  loggedAt: Date;
  user: Profile;
}

export interface DailyLog {
  id: string;
  taskId: string;
  userId: string;
  updateText: string;
  createdAt: Date;
  user: Profile;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentType?: string;
  attachmentSize?: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  requesterId: string;
  assigneeId?: string;
  assignedTo?: string; // New field for assigned developer
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  attachments: FileAttachment[];
  activityLog: ActivityLog[];
  timeLogs: TimeLog[];
  dailyLogs: DailyLog[];
  requester: Profile;
  assignee?: Profile;
  assignedToProfile?: Profile; // Profile of assigned developer
  estimatedHours?: number;
  completedAt?: Date;
}

export interface DashboardStats {
  openTasks: number;
  inProgress: number;
  onTesting: number;
  completed: number;
  overdue: number;
  totalTasks: number;
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  P1: 'Critical',
  P2: 'High',
  P3: 'Normal',
  P4: 'Low'
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  'new': 'New',
  'in-progress': 'In Progress',
  'on-hold': 'On Hold',
  'testing': 'In Review',
  'completed': 'Completed'
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  P1: 'priority-critical',
  P2: 'priority-high',
  P3: 'priority-normal',
  P4: 'priority-low'
};

export const STATUS_COLORS: Record<TaskStatus, string> = {
  'new': 'status-new',
  'in-progress': 'status-progress',
  'on-hold': 'status-hold',
  'testing': 'status-testing',
  'completed': 'status-completed'
};