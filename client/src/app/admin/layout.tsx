
"use client";

import type { ReactNode } from "react";

import { SidebarProvider,  SidebarInset,  SidebarTrigger,} from "@/components/ui/sidebar";


import RoleGuard from "../../components/auth/RoleGuard";
import AdminSidebar from "../../components/dashboard/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRole="SUPER_ADMIN">
      <SidebarProvider>
        <AdminSidebar />

        <SidebarInset>
          {/* <header className="flex h-14 items-center gap-4 border-b px-4"> */}
            <SidebarTrigger />

            {/* <Separator
              orientation="vertical"
              className="h-5"
            /> */}

            {/* <Navigation /> */}
          {/* </header> */}

          <main className="flex-1 p-6">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </RoleGuard>
  );
}
