import React, { useState } from 'react';
import { Users, UserCog, Code, MapPin, Phone, Mail, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApp } from '../context/AppContext';
import { getRoleDisplayText } from '@/lib/utils';

const UsersPage: React.FC = () => {
  const { users, tasks } = useApp();
  const [selectedUser, setSelectedUser] = useState<typeof users[0] | null>(null);

  const getUserTaskStats = (userProfileId: string) => {
    const userTasks = tasks.filter(task => task.assigneeId === userProfileId);
    const completedTasks = userTasks.filter(task => task.status === 'completed').length;
    const inProgressTasks = userTasks.filter(task => task.status === 'in-progress').length;
    
    return {
      total: userTasks.length,
      completed: completedTasks,
      inProgress: inProgressTasks
    };
  };

  const getRoleIcon = (role: string) => {
    return role === 'coordinator' ? UserCog : Code;
  };

  const getRoleColor = (role: string) => {
    return role === 'coordinator' 
      ? 'bg-primary text-primary-foreground' 
      : 'bg-status-progress text-white';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Users & Team</h1>
        <p className="text-muted-foreground">
          Manage team members and view their performance
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {users.map((user) => {
          const stats = getUserTaskStats(user.user_id);
          const Icon = getRoleIcon(user.role);
          
          return (
            <Card 
              key={user.id} 
              className="animate-fade-in cursor-pointer hover:shadow-lg transition-all duration-200"
              onClick={() => setSelectedUser(user)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={user.avatar_url || ''} alt={user.name} />
                    <AvatarFallback>
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{user.name}</CardTitle>
                    <p className="text-sm text-muted-foreground capitalize">{getRoleDisplayText(user.role)}</p>
                  </div>
                  <Badge className={`${getRoleColor(user.role)} capitalize`}>
                    <Icon className="w-3 h-3 mr-1" />
                    {getRoleDisplayText(user.role)}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary">{stats.total}</div>
                    <div className="text-xs text-muted-foreground">Total Tasks</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-success">{stats.completed}</div>
                    <div className="text-xs text-muted-foreground">Completed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-warning">{stats.inProgress}</div>
                    <div className="text-xs text-muted-foreground">In Progress</div>
                  </div>
                </div>
                
                {stats.total > 0 && (
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-success h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${(stats.completed / stats.total) * 100}%` 
                      }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* User Profile Modal */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Profile</DialogTitle>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-6">
              {/* Profile Header */}
              <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={selectedUser.avatar_url || ''} alt={selectedUser.name} />
                  <AvatarFallback className="text-2xl">
                    {selectedUser.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">{selectedUser.name}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className={`${getRoleColor(selectedUser.role)} capitalize`}>
                      {React.createElement(getRoleIcon(selectedUser.role), { className: "w-3 h-3 mr-1" })}
                      {getRoleDisplayText(selectedUser.role)}
                    </Badge>
                  </div>
                  {selectedUser.designation && (
                    <p className="text-muted-foreground mt-1">{selectedUser.designation}</p>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedUser.email && (
                  <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                    </div>
                  </div>
                )}
                
                {selectedUser.phone_number && (
                  <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">{selectedUser.phone_number}</p>
                    </div>
                  </div>
                )}

                {selectedUser.city && (
                  <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedUser.city}{selectedUser.country && `, ${selectedUser.country}`}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Joined</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(selectedUser.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bio */}
              {selectedUser.bio && (
                <div className="p-4 bg-muted/30 rounded-lg">
                  <h3 className="font-medium mb-2">Bio</h3>
                  <p className="text-sm text-muted-foreground">{selectedUser.bio}</p>
                </div>
              )}

              {/* Address */}
              {selectedUser.address && (
                <div className="p-4 bg-muted/30 rounded-lg">
                  <h3 className="font-medium mb-2">Address</h3>
                  <p className="text-sm text-muted-foreground">{selectedUser.address}</p>
                </div>
              )}

              {/* Task Statistics */}
              <div className="p-4 bg-muted/30 rounded-lg">
                <h3 className="font-medium mb-3">Task Statistics</h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary">
                      {getUserTaskStats(selectedUser.user_id).total}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Tasks</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-success">
                      {getUserTaskStats(selectedUser.user_id).completed}
                    </div>
                    <div className="text-xs text-muted-foreground">Completed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-warning">
                      {getUserTaskStats(selectedUser.user_id).inProgress}
                    </div>
                    <div className="text-xs text-muted-foreground">In Progress</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UsersPage;