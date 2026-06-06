import * as React from 'react';
import {
  LayoutDashboard,
  Activity,
  Box,
  Calendar,
  BotMessageSquare,
  Ticket,
  User,
  LogOut,
  ChevronsUpDown

} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useUser } from '@/hooks/useUser';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const menuItems = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Machines', url: '/machines', icon: Activity },
  { title: 'Simulation', url: '/simulation', icon: Box },
  { title: 'Prioritizations', url: '/maintenance-priority', icon: Calendar },
  { title: 'AI Chatbot', url: '/ai-chatbot', icon: BotMessageSquare },
  { title: 'Tickets', url: '/maintenance-tickets', icon: Ticket },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const currentPath = location.pathname;
  const isActive = (path: string) => currentPath === path;
  const { user, loading } = useUser();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const activeClass = 'bg-purple-500/20 text-purple-500 font-medium hover:bg-purple-500/20 hover:text-purple-500';

  return (
    <Sidebar collapsible='icon' className='bg-black/95 backdrop-blur-lg z-50 border-b border-purple-500/20'>
      <SidebarHeader className='border-b border-sidebar-border h-14 overflow-hidden'>
        <div className='flex items-center w-full h-full px-2 group-data-[collapsible=icon]:px-0 transition-all group-data-[collapsible=icon]:justify-center justify-between'>
          <div className='flex items-center gap-2 overflow-hidden whitespace-nowrap transition-[opacity,width] duration-300 ease-in-out group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0'>
            <span className='text-2xl font-bold bg-gradient-to-r from-purple-500 to-purple-700 bg-clip-text text-transparent pl-2'>
              SENTINEL
            </span>
          </div>
          <SidebarTrigger className='text-purple-500 hover:text-purple-400 hover:bg-purple-500/20 transition-colors shrink-0' />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.slice(0, 1).map((item) => (
                <SidebarMenuItem key={item.title} className='hover: focus:bg-purple-500/20 focus:text-purple-500'>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <NavLink
                      to={item.url}
                      end
                      className='hover:bg-purple-500/20 hover:text-purple-500'
                      activeClassName={activeClass}
                    >
                      <item.icon className='h-4 w-4 text-purple-500' />
                      <span className='group-data-[collapsible=icon]:opacity-0 transition-opacity duration-300'>
                        {item.title}
                      </span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Analysis Tool</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.slice(1, 4).map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <NavLink
                      to={item.url}
                      end
                      className='hover:bg-purple-500/20 hover:text-purple-500'
                      activeClassName={activeClass}
                    >
                      <item.icon className='h-4 w-4 text-purple-500' />
                      <span className='group-data-[collapsible=icon]:opacity-0 transition-opacity duration-300'>
                        {item.title}
                      </span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Management Support</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.slice(4, 6).map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <NavLink
                      to={item.url}
                      end
                      className='hover:bg-purple-500/20 hover:text-purple-500'
                      activeClassName={activeClass}
                    >
                      <item.icon className='h-4 w-4 text-purple-500' />
                      <span className='group-data-[collapsible=icon]:opacity-0 transition-opacity duration-300'>
                        {item.title}
                      </span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Sidebar Footer untuk User Menu */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size='lg'
                  className='cursor-pointer data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                >
                  {/* Avatar Icon */}
                  <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500'>
                    <User className='size-5' />
                  </div>

                  {/* User Info */}
                  <div className='grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden'>
                    <span className='truncate font-semibold text-foreground'>
                      {loading ? 'Loading...' : user?.fullName || user?.username || 'User'}
                    </span>
                    <span className='truncate text-xs text-muted-foreground'>
                      {loading ? '' : user?.email || 'user@gmail.com'}
                    </span>
                  </div>

                  {/* Chevron Icon */}
                  <ChevronsUpDown className='ml-auto size-4 group-data-[collapsible=icon]:hidden opacity-50' />
                </SidebarMenuButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                className='w-[--radix-dropdown-menu-trigger-width] min-w-60 rounded-lg bg-black/95 backdrop-blur border border-purple-500/20 text-foreground'
                side='bottom'
                align='end'
                sideOffset={4}
              >
                <DropdownMenuItem
                  className='cursor-pointer hover:bg-red-500/10 hover:text-red-500 focus:bg-red-500/10 focus:text-red-500'
                  onClick={handleLogout}
                >
                  <LogOut className='mr-2 h-4 w-4' />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
