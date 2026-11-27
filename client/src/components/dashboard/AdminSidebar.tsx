"use client";

import { usePathname, useRouter } from "next/navigation";

import {  LayoutDashboard,  Users,  UserRound,  Contact,  Briefcase,  TrendingUp,  LogOut,  Settings,} from "lucide-react";

import {  Sidebar,  SidebarContent,  SidebarFooter,  SidebarGroup,  SidebarGroupContent,  SidebarGroupLabel,  SidebarHeader,  SidebarMenu,  SidebarMenuButton,  SidebarMenuItem,} from "@/components/ui/sidebar";

import { useAuth } from "../../context/AuthContext";

const menuItems = [
  {
    title: "Dashboard",
    url: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Sales Team",
    url: "/admin/sales-team",
    icon: Users,
  },
  {
    title: "Leads",
    url: "/admin/leads",
    icon: Contact,
  },
  {
    title: "Customers",
    url: "/admin/customers",
    icon: UserRound,
  },
  {
    title: "Deals",
    url: "/admin/deals",
    icon: Briefcase,
  },
  {
    title: "Sales Report",
    url: "/admin/reports",
    icon: TrendingUp,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 px-2 py-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-[#356AE6] text-white">
            <Settings className="size-5" />
          </div>

          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="font-semibold text-blue-700">CRM System</span>
            <span className="text-xs text-muted-foreground">
              Super Admin Panel
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            Management
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {menuItems.map((item) => {
                const isActive = pathname === item.url;

                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                    className="hover:bg-[#356AE6] hover:text-white data-[active]:bg-[#356AE6] data-[active]:text-white"
                    isActive={isActive}
                    tooltip={item.title}
                    onClick={() => router.push(item.url)}
                    >
                    <item.icon />
                    <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              tooltip="Logout"
            >
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}