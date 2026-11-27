"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {  LayoutDashboard,  Target,  Users,  Briefcase,  LogOut, KanbanSquare,} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

import {  Sidebar,  SidebarContent,  SidebarFooter,  SidebarGroup,  SidebarGroupContent,  SidebarGroupLabel,  SidebarMenu,  SidebarMenuButton,  SidebarMenuItem,  SidebarHeader,} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "My Leads",
    url: "/leads",
    icon: Target,
  },
  {
    title: "My Customers",
    url: "/customers",
    icon: Users,
  },
  {
    title: "My Deals",
    url: "/deals",
    icon: Briefcase,
  },
  {
    title: "My tasks",
    url: "/tasks",
    icon: KanbanSquare,
  },
];

export default function SalesSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <h2 className="text-lg font-bold  text-blue-700">CRM System</h2>
        <p className="text-xs text-muted-foreground">
          Sales Portal
        </p>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                  className="hover:bg-[#356AE6] hover:text-white data-[active]:bg-[#356AE6] data-[active]:text-white"
                    render={<Link href={item.url} />}
                    isActive={pathname === item.url}>
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="mb-3">
          <p className="text-sm font-medium">
            {user?.name || "Sales User"}
          </p>
          <p className="text-xs text-muted-foreground">
            {user?.email}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}