import React, { useState } from "react";
import {
  Clock,
  CheckSquare,
  History,
  Command,
  Camera,
  BarChart3,
  Users,
  ChevronRight,
  ChevronLeft,
  X,
  Kanban,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { sessionService } from "@/services/sessionService";

interface NavItem {
  title: string;
  href: string;
  icon: any;
  iconColor?: string;
  badge?: number;
  children?: NavItem[];
}

interface AppSidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  employeeName?: string;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export function AppSidebar({
  currentPage,
  onPageChange,
  employeeName = "Employee",
  sidebarOpen = true,
  onToggleSidebar = () => {},
}: AppSidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [isFolded, setIsFolded] = useState(false);

  // Check if user is admin to show admin-only menu items
  const isAdmin = sessionService.isAdmin();
  
  // Build navigation items based on user role
  const navigationItems: NavItem[] = [
      // Admin Dashboard - only for admin users
    ...(isAdmin
      ? [
          {
        title: "Admin Dashboard",
            href: "admindashboard",
        icon: BarChart3,
            iconColor: "text-blue-500",
          },
        ]
      : []),
    // Only show Dashboard for non-admin users
    ...(isAdmin
      ? []
      : [
        {
          title: "Dashboard",
            href: "dashboard",
          icon: Clock,
            iconColor: "text-blue-500",
        },
      ]),
      // Tasks - available for both admin and employees
    ...[
      {
        title: isAdmin ? "Task Management" : "Tasks",
        href: isAdmin ? "taskmanagement" : "tasks",
        icon: CheckSquare,
        iconColor: "text-purple-500",
      },
    ],
      // Admin-only Project Management menu item
    ...(isAdmin
      ? [
          {
            title: "Project Management",
            href: "projectmanagement",
            icon: Kanban,
            iconColor: "text-teal-500",
          },
        ]
      : []),
      // Admin-only Check-in & Check-out menu with sub-menu
    ...(isAdmin
      ? [
          {
            title: "Attendance",
            href: "attendance",
            icon: Users,
            iconColor: "text-orange-500",
            children: [
          {
            title: "Check-in & Check-out",
                href: "checkinout",
                icon: Users,
              },
            ],
          },
        ]
      : []),
      // Admin-only Employees management
    ...(isAdmin
      ? [
          {
        title: "Employees",
            href: "employees",
        icon: Users,
            iconColor: "text-indigo-500",
          },
        ]
      : []),
  ];

  const toggleExpanded = (title: string) => {
    if (isFolded) return; // Don't expand when folded
    setExpandedItems((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    );
  };

  const toggleFolded = () => {
    setIsFolded(!isFolded);
    // Clear expanded items when folding
    if (!isFolded) {
      setExpandedItems([]);
    }
  };

  const isActiveRoute = (item: NavItem): boolean => {
    // Check if current page matches the item's href exactly
    if (currentPage === item.href) {
      return true;
    }

    // Check children for active routes
    if (item.children) {
      return item.children.some((child) => currentPage === child.href);
    }

    return false;
  };

  const handleNavigation = (href: string) => {
    onPageChange(href);
    if (window.innerWidth < 1024) {
      onToggleSidebar();
    }
  };

  const renderNavItem = (item: NavItem, level = 0) => {
    const isExpanded = expandedItems.includes(item.title);
    const hasChildren = item.children && item.children.length > 0;
    const isActive = isActiveRoute(item);

    // When folded, only show icons and don't render children
    if (isFolded) {
      return (
        <div key={item.title} className="group">
          <button
            onClick={() => handleNavigation(item.href)}
            className={cn(
              "flex items-center justify-center my-2 px-2 py-2 text-sm font-medium rounded-lg transition-colors w-full",
              "hover:bg-accent hover:text-accent-foreground",
              "relative group",
              isActive && "bg-accent text-accent-foreground"
            )}
            title={item.title}
          >
            <item.icon className={cn("h-4 w-4", item.iconColor)} />
            {item.badge && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                {item.badge}
              </span>
            )}
          </button>
        </div>
      );
    }

    return (
      <div key={item.title}>
        <div className="group">
          {hasChildren ? (
            <button
              onClick={() => toggleExpanded(item.title)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                "hover:bg-accent hover:text-accent-foreground",
                level > 0 && "ml-4",
                isActive && "bg-accent text-accent-foreground"
              )}
            >
              <div className="flex items-center">
                <item.icon className={cn("mr-3 h-4 w-4", item.iconColor)} />
                <span>{item.title}</span>
                {item.badge && (
                  <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                    {item.badge}
                  </span>
                )}
              </div>
              <svg
                className={cn(
                  "h-4 w-4 transition-transform",
                  isExpanded && "rotate-90"
                )}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          ) : (
            <button
              onClick={() => handleNavigation(item.href)}
              className={cn(
                "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors w-full text-left",
                "hover:bg-accent hover:text-accent-foreground",
                level > 0 && "ml-4",
                isActive && "bg-accent text-accent-foreground"
              )}
            >
              <item.icon className={cn("mr-3 h-4 w-4", item.iconColor)} />
              <span>{item.title}</span>
              {item.badge && (
                <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                  {item.badge}
                </span>
              )}
            </button>
          )}
        </div>

        {hasChildren && isExpanded && !isFolded && (
          <div className="mt-1 space-y-1">
            {item.children!.map((child) => renderNavItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-card border-r transform transition-all duration-200 ease-in-out lg:translate-x-0 lg:static lg:z-0",
          isFolded ? "w-16" : "w-64",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar Header */}
        <div className={`flex items-center justify-between p-4 border-b`}>
          {!isFolded && (
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Command className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-bold">Dooura</h1>
              </div>
            </div>
          )}
          {isFolded && (
            <div className="flex justify-center w-full">
              <button
                onClick={toggleFolded}
                className="p-2 bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors"
              >
                <Command className="h-6 w-6 text-primary" />
              </button>
            </div>
          )}

          <div
            className={`${isFolded ? "hidden" : "flex"} items-center space-x-1`}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFolded}
              className="h-8 w-8"
              title={isFolded ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isFolded ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="lg:hidden h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>


        {/* Navigation */}
        <nav className={`flex-1 overflow-y-auto ${isFolded ? "p-2" : "p-4"}`}>
          <div className={cn("space-y-2", isFolded && "space-y-1")}>
            {navigationItems.map((item) => renderNavItem(item))}
                </div>
        </nav>

                </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={onToggleSidebar}
        />
      )}
    </>
  );
}
