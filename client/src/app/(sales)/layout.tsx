"use client";

import {  SidebarProvider,  SidebarInset,  SidebarTrigger,} from "@/components/ui/sidebar";

// import { Separator } from "@/components/ui/separator";

import RoleGuard from "@/components/auth/RoleGuard";
import SalesSidebar from "@/components/dashboard/SalesSidebar";
// import Navigation from "@/components/Navigation";

export default function SalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRole="SALES">
      <SidebarProvider>
        <SalesSidebar />
        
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
