import React, { useState } from 'react';
import { 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp,
  Users,
  Plus,
  Zap,
  Award,
  Shield,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskDetailsModal } from '../components/tasks/TaskDetailsModal';
import { StatsCard } from '../components/dashboard/StatsCard';
import { useApp } from '../context/AppContext';
import { useAuth } from '@/hooks/useAuth';
import { getRoleDisplayText } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { Task } from '../types';

const Index = () => {
  const { tasks } = useApp();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // Calculate stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const inProgressTasks = tasks.filter(task => task.status === 'in-progress').length;
  const testingTasks = tasks.filter(task => task.status === 'testing').length;
  const overdueTasks = tasks.filter(task => 
    task.dueDate && new Date() > task.dueDate && task.status !== 'completed'
  ).length;

  // Role-specific stats
  const myTasks = tasks.filter(task => 
    task.assigneeId === profile?.user_id || task.requesterId === profile?.user_id
  );
  const myInProgressTasks = myTasks.filter(task => task.status === 'in-progress');
  const availableTasks = tasks.filter(task => !task.assigneeId && task.status === 'new');

  // Recent tasks (last 5)
  const recentTasks = tasks
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  const AdminDashboard = () => (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Tasks"
          value={totalTasks}
          icon={BarChart3}
          color="primary"
        />
        <StatsCard
          title="Active Users"
          value={tasks.filter(t => t.assigneeId).length}
          icon={Users}
          color="success"
        />
        <StatsCard
          title="Overdue Tasks"
          value={overdueTasks}
          icon={Clock}
          color="danger"
        />
        <StatsCard
          title="Completion Rate"
          value={totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}
          icon={Award}
          color="success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>System Overview</CardTitle>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/admin/tasks')}
              >
                Manage Tasks
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentTasks.slice(0, 4).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  className="bg-card"
                  onClick={() => handleTaskClick(task)}
                />
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Admin Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start bg-gradient-to-r from-primary to-primary-glow"
                onClick={() => navigate('/admin/tasks')}
              >
                <Settings className="w-4 h-4 mr-2" />
                Task Management
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/reports')}
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                View Reports
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/users')}
              >
                <Users className="w-4 h-4 mr-2" />
                Manage Users
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/kanban')}
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Kanban Board
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">System Health</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Tasks</span>
                  <span className="font-medium">{totalTasks}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">In Progress</span>
                  <span className="font-medium">{inProgressTasks}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Overdue Tasks</span>
                  <span className="font-medium text-red-500">{overdueTasks}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Success Rate</span>
                  <span className="font-medium text-green-500">
                    {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );

  const CoordinatorDashboard = () => (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Tasks"
          value={totalTasks}
          icon={BarChart3}
          color="primary"
        />
        <StatsCard
          title="In Progress"
          value={inProgressTasks}
          icon={Clock}
          color="warning"
        />
        <StatsCard
          title="In Review"
          value={testingTasks}
          icon={CheckCircle2}
          color="success"
        />
        <StatsCard
          title="Completed"
          value={completedTasks}
          icon={CheckCircle2}
          color="success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Tasks</CardTitle>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/tasks')}
              >
                View All
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentTasks.slice(0, 4).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  className="bg-card"
                  onClick={() => handleTaskClick(task)}
                />
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start bg-gradient-to-r from-primary to-primary-glow"
                onClick={() => navigate('/tasks/new')}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create New Task
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/kanban')}
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                View Kanban Board
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Team Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active Users</span>
                  <span className="font-medium">2</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tasks in Progress</span>
                  <span className="font-medium">{inProgressTasks}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Completion Rate</span>
                  <span className="font-medium">
                    {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
                  </span>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full mt-4"
                onClick={() => navigate('/tasks')}
              >
                <Users className="w-4 h-4 mr-2" />
                View All Tasks
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );

  const UserDashboard = () => (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="My Tasks"
          value={myTasks.length}
          icon={BarChart3}
          color="primary"
        />
        <StatsCard
          title="In Progress"
          value={myInProgressTasks.length}
          icon={Clock}
          color="warning"
        />
        <StatsCard
          title="Available"
          value={availableTasks.length}
          icon={Zap}
          color="success"
        />
        <StatsCard
          title="Completed"
          value={myTasks.filter(t => t.status === 'completed').length}
          icon={CheckCircle2}
          color="success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>My Active Tasks</CardTitle>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/my-tasks')}
              >
                View All
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {myInProgressTasks.slice(0, 4).map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          className="bg-card"
                          showAssignee={false}
                          onClick={() => handleTaskClick(task)}
                        />
              ))}
              {myInProgressTasks.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No active tasks</p>
                  <p className="text-sm">Check available tasks to start working</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start bg-gradient-to-r from-primary to-primary-glow"
                onClick={() => navigate('/available-tasks')}
              >
                <Zap className="w-4 h-4 mr-2" />
                Claim New Task
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/my-tasks')}
              >
                <Clock className="w-4 h-4 mr-2" />
                My Tasks
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/kanban')}
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Kanban Board
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Available Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {availableTasks.slice(0, 3).map((task) => (
                  <div 
                    key={task.id}
                    className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => navigate('/available-tasks')}
                  >
                    <h4 className="font-medium text-sm line-clamp-1">{task.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded">
                        {task.priority}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {task.estimatedHours}h est.
                      </span>
                    </div>
                  </div>
                ))}
                {availableTasks.length === 0 && (
                  <div className="text-center py-4 text-muted-foreground text-sm">
                    No available tasks
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome back, {profile?.name?.split(' ')[0]}!
            </h1>
            <p className="text-muted-foreground capitalize">
              {getRoleDisplayText(profile?.role)} Dashboard - {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>

        {profile?.role === 'admin' ? <AdminDashboard /> : 
         profile?.role === 'coordinator' ? <CoordinatorDashboard /> : <UserDashboard />}
      </div>

      <TaskDetailsModal 
        task={selectedTask}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </>
  );
};

export default Index;
