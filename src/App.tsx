import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './hooks/useAuth';
import { Toaster } from "@/components/ui/sonner";
import AppLayout from './components/layout/AppLayout';
import AuthPage from './pages/AuthPage';
import Index from './pages/Index';
import TasksPage from './pages/TasksPage';
import MyTasksPage from './pages/MyTasksPage';
import AvailableTasksPage from './pages/AvailableTasksPage';
import KanbanPage from './pages/KanbanPage';
import CreateTaskPage from './pages/CreateTaskPage';
import ReportsPage from './pages/ReportsPage';
import AdminTasksPage from './pages/AdminTasksPage';
import UsersPage from './pages/UsersPage';
import ProfilePage from './pages/ProfilePage';
import NotFound from './pages/NotFound';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Router>
          <div className="min-h-screen bg-background">
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/" element={<AppLayout />}>
                <Route index element={<Index />} />
                <Route path="tasks" element={<TasksPage />} />
                <Route path="tasks/new" element={<CreateTaskPage />} />
                <Route path="my-tasks" element={<MyTasksPage />} />
                <Route path="available-tasks" element={<AvailableTasksPage />} />
                <Route path="kanban" element={<KanbanPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="admin/tasks" element={<AdminTasksPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Toaster />
          </div>
        </Router>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;