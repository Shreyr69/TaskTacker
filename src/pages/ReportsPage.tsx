import React from 'react';
import { TrendingUp, Users, Clock, CheckCircle, BarChart3, Calendar, Activity, Target } from 'lucide-react';
import { StatsCard } from '../components/dashboard/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, Area, AreaChart, Cell } from 'recharts';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';

const ReportsPage: React.FC = () => {
  const { tasks } = useApp();
  
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const inProgressTasks = tasks.filter(task => task.status === 'in-progress').length;
  const overdueTasks = tasks.filter(task => 
    task.dueDate && new Date() > task.dueDate && task.status !== 'completed'
  ).length;

  // Priority distribution data
  const priorityData = [
    { name: 'Critical', priority: 'P1', value: tasks.filter(t => t.priority === 'P1').length, color: 'hsl(0 84% 60%)' },
    { name: 'High', priority: 'P2', value: tasks.filter(t => t.priority === 'P2').length, color: 'hsl(25 95% 53%)' },
    { name: 'Normal', priority: 'P3', value: tasks.filter(t => t.priority === 'P3').length, color: 'hsl(221 83% 53%)' },
    { name: 'Low', priority: 'P4', value: tasks.filter(t => t.priority === 'P4').length, color: 'hsl(215 20% 65%)' },
  ];

  // Team performance data based on assignees
  const teamPerformanceData = tasks.reduce((acc, task) => {
    if (task.assignee) {
      const existing = acc.find(item => item.name === task.assignee.name);
      if (existing) {
        existing.total += 1;
        if (task.status === 'completed') existing.completed += 1;
      } else {
        acc.push({
          name: task.assignee.name,
          total: 1,
          completed: task.status === 'completed' ? 1 : 0,
          efficiency: 0
        });
      }
    }
    return acc;
  }, [] as Array<{name: string, total: number, completed: number, efficiency: number}>)
  .map(item => ({
    ...item,
    efficiency: item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0
  }))
  .sort((a, b) => b.efficiency - a.efficiency);

  // Monthly completion trend based on actual data
  const monthlyData = React.useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    return months.map(month => {
      const monthIndex = months.indexOf(month);
      const created = tasks.filter(task => {
        const taskDate = new Date(task.createdAt);
        return taskDate.getMonth() === monthIndex && taskDate.getFullYear() === currentYear;
      }).length;
      
      const completed = tasks.filter(task => {
        const completedDate = task.completedAt ? new Date(task.completedAt) : null;
        return completedDate && completedDate.getMonth() === monthIndex && completedDate.getFullYear() === currentYear;
      }).length;
      
      return { month, created, completed };
    });
  }, [tasks]);

  const chartConfig = {
    completed: {
      label: "Completed",
      color: "hsl(var(--primary))",
    },
    created: {
      label: "Created", 
      color: "hsl(var(--secondary))",
    },
  };

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Reports & Analytics
        </h1>
        <p className="text-lg text-muted-foreground">
          Track performance, analyze task metrics, and monitor team productivity
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Tasks"
          value={totalTasks}
          icon={BarChart3}
          color="primary"
          className="hover:scale-105 transition-transform duration-200"
        />
        <StatsCard
          title="Completed"
          value={completedTasks}
          icon={CheckCircle}
          color="success"
          trend={{ value: completionRate, isPositive: true }}
          className="hover:scale-105 transition-transform duration-200"
        />
        <StatsCard
          title="In Progress"
          value={inProgressTasks}
          icon={Activity}
          color="warning"
          className="hover:scale-105 transition-transform duration-200"
        />
        <StatsCard
          title="Overdue"
          value={overdueTasks}
          icon={Clock}
          color="destructive"
          className="hover:scale-105 transition-transform duration-200"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Priority Distribution */}
        <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Priority Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ChartContainer config={chartConfig} className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
                  <XAxis 
                    dataKey="name" 
                    className="text-sm"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis className="text-sm" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                    cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }}
                  />
                  <Bar 
                    dataKey="value" 
                    radius={[8, 8, 0, 0]}
                  >
                    {priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Team Performance */}
        <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Team Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {teamPerformanceData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={teamPerformanceData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
                    <XAxis 
                      dataKey="name" 
                      className="text-sm"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis className="text-sm" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <ChartTooltip 
                      content={<ChartTooltipContent />}
                      cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }}
                    />
                    <Bar 
                      dataKey="efficiency" 
                      radius={[8, 8, 0, 0]}
                      fill="url(#teamGradient)"
                    />
                    <defs>
                      <linearGradient id="teamGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="h-[320px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No team performance data available</p>
                  <p className="text-sm">Assign tasks to team members to see performance metrics</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Monthly Task Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <ChartContainer config={chartConfig} className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
                <XAxis 
                  dataKey="month" 
                  className="text-sm" 
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  className="text-sm" 
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <ChartTooltip 
                  content={<ChartTooltipContent />}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="created" 
                  stroke="hsl(var(--muted-foreground))"
                  fill="hsl(var(--muted))"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="hsl(var(--primary))"
                  fill="url(#monthlyGradient)"
                  fillOpacity={0.8}
                  strokeWidth={3}
                />
                <defs>
                  <linearGradient id="monthlyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <ChartLegend content={<ChartLegendContent />} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Performance Summary */}
      <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Key Performance Indicators
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="group p-6 rounded-xl bg-gradient-to-r from-success/10 to-success/5 border border-success/20 hover:border-success/40 transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="h-8 w-8 text-success" />
                <div className="text-3xl font-bold text-success">{completionRate}%</div>
              </div>
              <div className="text-sm font-medium text-success/80">Completion Rate</div>
              <div className="text-xs text-muted-foreground mt-1">
                {completedTasks} of {totalTasks} tasks completed
              </div>
            </div>
            
            <div className="group p-6 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 hover:border-primary/40 transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between mb-2">
                <Clock className="h-8 w-8 text-primary" />
                <div className="text-3xl font-bold text-primary">
                  {tasks.reduce((sum, task) => sum + (task.estimatedHours || 0), 0)}h
                </div>
              </div>
              <div className="text-sm font-medium text-primary/80">Total Workload</div>
              <div className="text-xs text-muted-foreground mt-1">
                Estimated effort across all tasks
              </div>
            </div>
            
            <div className="group p-6 rounded-xl bg-gradient-to-r from-warning/10 to-warning/5 border border-warning/20 hover:border-warning/40 transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between mb-2">
                <Activity className="h-8 w-8 text-warning" />
                <div className="text-3xl font-bold text-warning">
                  {Math.round((inProgressTasks / totalTasks) * 100 || 0)}%
                </div>
              </div>
              <div className="text-sm font-medium text-warning/80">Active Progress</div>
              <div className="text-xs text-muted-foreground mt-1">
                {inProgressTasks} tasks currently in progress
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportsPage;