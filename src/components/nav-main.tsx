"use client"

import { ChevronRight, type LucideIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

interface NavMainProps {
  items: {
    title: string
    url: string
    icon: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
      isActive?: boolean
    }[]
  }[]
  currentPage: string
  onPageChange: (page: string) => void
}

export function NavMain({ items, onPageChange }: NavMainProps) {
  const handleItemClick = (title: string, e: React.MouseEvent) => {
    e.preventDefault()
    const pageMap: { [key: string]: string } = {
      'Dashboard': 'dashboard',
      'Tasks': 'tasks',
      'Task Management': 'taskmanagement',
      'Screenshots': 'screenshot',
      'History': 'history',
      'Settings': 'settings',
      'Admin Dashboard': 'admindashboard',
      'Attendance': 'attendance',
      'Employees': 'employees'
    }
    const page = pageMap[title] || title.toLowerCase()
    onPageChange(page)
  }

  const handleSubItemClick = (title: string, e: React.MouseEvent) => {
    e.preventDefault()
    const subPageMap: { [key: string]: string } = {
      'Check-in & Check-out': 'checkinout'
    }
    const page = subPageMap[title] || title.toLowerCase()
    onPageChange(page)
  }

  return (
    <SidebarGroup className="px-2">
      <SidebarGroupLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 px-2">
        Menu
      </SidebarGroupLabel>
      <SidebarMenu className="space-y-1">
        {items.map((item) => (
          <Collapsible key={item.title} asChild defaultOpen={item.isActive}>
            <SidebarMenuItem>
              <SidebarMenuButton 
                asChild 
                tooltip={item.title}
                isActive={item.isActive}
                className={`
                  w-full justify-start h-9 px-3 rounded-md transition-all duration-200 text-sm
                  ${item.isActive 
                    ? 'bg-primary text-primary-foreground shadow-sm' 
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  }
                `}
              >
                <a href={item.url} onClick={(e) => handleItemClick(item.title, e)}>
                  <item.icon className={`size-4 mr-2.5 flex-shrink-0 ${
                    item.isActive 
                      ? 'text-primary-foreground' 
                      : 'text-muted-foreground'
                  }`} />
                  <span className="font-medium">{item.title}</span>
                </a>
              </SidebarMenuButton>
              {item.items?.length ? (
                <>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuAction className="data-[state=open]:rotate-90 transition-transform duration-200 hover:bg-muted/30">
                      <ChevronRight className="size-3" />
                      <span className="sr-only">Toggle</span>
                    </SidebarMenuAction>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub className="ml-4 mt-1 space-y-0.5">
                      {item.items?.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton 
                            asChild 
                            className={`h-8 px-3 rounded-md text-xs transition-all duration-200 ${
                              subItem.isActive 
                                ? 'bg-primary/10 text-primary font-medium' 
                                : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                            }`}
                          >
                            <a href={subItem.url} onClick={(e) => handleSubItemClick(subItem.title, e)}>
                              <span className={`
                                ${subItem.isActive 
                                  ? 'text-primary' 
                                  : 'text-muted-foreground hover:text-foreground'
                                }
                              `}>{subItem.title}</span>
                            </a>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </>
              ) : null}
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
