import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  KanbanSquare, 
  ListTodo, 
  Plus, 
  BarChart3, 
  Users, 
  Zap,
  Settings
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/useAuth';
import { getRoleDisplayText } from '@/lib/utils';

const coordinatorItems = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'All Tasks', url: '/tasks', icon: ListTodo },
  { title: 'Kanban Board', url: '/kanban', icon: KanbanSquare },
  { title: 'Create Task', url: '/tasks/new', icon: Plus },
];

const userItems = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'My Tasks', url: '/my-tasks', icon: ListTodo },
  { title: 'Kanban Board', url: '/kanban', icon: KanbanSquare },
  { title: 'Available Tasks', url: '/available-tasks', icon: Zap },
];

const adminItems = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'All Tasks', url: '/tasks', icon: ListTodo },
  { title: 'Kanban Board', url: '/kanban', icon: KanbanSquare },
  { title: 'Reports', url: '/reports', icon: BarChart3 },
  { title: 'Users', url: '/users', icon: Users },
  { title: 'Task Management', url: '/admin/tasks', icon: Settings },
];

export const AppSidebar: React.FC = () => {
  const { state } = useSidebar();
  const { profile } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;

  const items = profile?.role === 'admin' ? adminItems : 
                profile?.role === 'coordinator' ? coordinatorItems : userItems;
  const isCollapsed = state === 'collapsed';
  
  const isActive = (path: string) => {
    if (path === '/') {
      return currentPath === '/';
    }
    return currentPath.startsWith(path);
  };

  const getNavClassName = (path: string) => {
    const base = "flex items-center gap-3 rounded-2xl px-5 py-6 text-base transition-all duration-200";
    if (isActive(path)) {
      return `${base} bg-primary text-primary-foreground shadow-md`;
    }
    return `${base} hover:bg-accent hover:text-accent-foreground`;
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="bg-card border-r">
        <div className="px-4 pt-6 pb-4">
          <div className="flex items-center gap-3 rounded-2xl bg-background p-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-glow rounded-full flex items-center justify-center shadow">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            {!isCollapsed && (
              <div>
                <h2 className="font-bold text-lg leading-tight text-foreground">TaskFlow</h2>
                <p className="text-xs text-muted-foreground capitalize">{getRoleDisplayText(profile?.role)} Portal</p>
              </div>
            )}
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className={isCollapsed ? "sr-only" : "px-6 pb-2 text-xs tracking-wide text-muted-foreground"}>
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2 px-3">
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="w-full">
                    <NavLink 
                      to={item.url} 
                      className={getNavClassName(item.url)}
                      end={item.url === '/'}
                    >
                      <item.icon className="h-5 w-5" />
                      {!isCollapsed && (
                        <span className="truncate text-[15px] font-semibold">{item.title}</span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>
    </Sidebar>
  );
};