import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Clock, History, LogOut, User, CheckSquare, Camera } from 'lucide-react';
import { sessionService } from '@/services/sessionService';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
  employeeName?: string;
}

export default function Sidebar({ currentPage, onPageChange, onLogout, employeeName = 'Employee' }: SidebarProps) {
  // Get user profile with role information
  const userProfile = sessionService.getUserProfile();
  const userRole = userProfile?.role || 'Employee';
  const displayName = employeeName || userProfile?.name || 'Employee';

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: Clock,
      active: currentPage === 'dashboard'
    },
    {
      id: 'tasks',
      label: 'Tasks',
      icon: CheckSquare,
      active: currentPage === 'tasks'
    },
    {
      id: 'screenshot',
      label: 'Screenshot',
      icon: Camera,
      active: currentPage === 'screenshot'
    },
    {
      id: 'history',
      label: 'History',
      icon: History,
      active: currentPage === 'history'
    }
  ];

  return (
    <div className="w-80 h-screen bg-background border-r border-border flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-muted rounded-lg">
            <Clock className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Dooura TimeDesk</h1>
            <p className="text-sm text-muted-foreground">Time Tracking</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-muted rounded-full">
            <User className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">{displayName}</p>
            <p className="text-xs text-muted-foreground">{userRole} • Active Session</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              variant={item.active ? 'default' : 'ghost'}
              className={`w-full justify-start h-12 text-left transition-all duration-200 ${
                item.active 
                  ? 'bg-primary text-primary-foreground shadow-sm' 
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
              onClick={() => onPageChange(item.id)}
            >
              <Icon className="h-5 w-5 mr-3" />
              {item.label}
            </Button>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-border">
        <Button
          variant="ghost"
          className="w-full justify-start h-12 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200"
          onClick={onLogout}
        >
          <LogOut className="h-5 w-5 mr-3" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
