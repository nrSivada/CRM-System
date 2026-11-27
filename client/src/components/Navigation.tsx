
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Target } from "lucide-react";

import { useAuth } from "@/context/AuthContext";

export default function Navigation() {
  const pathname = usePathname();
  const { user } = useAuth();

  const isAdmin = user?.role === "SUPER_ADMIN";

  const links = isAdmin
    ? [
        {
          name: "Dashboard",
          href: "/admin/dashboard",
          icon: LayoutDashboard,
        },
        {
          name: "Sales",
          href: "/admin/sales-team",
          icon: Users,
        },
        {
          name: "Leads",
          href: "/admin/leads",
          icon: Target,
        },
      ]
    : [
        {
          name: "Dashboard",
          href: "/dashboard",
          icon: LayoutDashboard,
        },
        {
          name: "Sales",
          href: "/customers",
          icon: Users,
        },
        {
          name: "Leads",
          href: "/leads",
          icon: Target,
        },
      ];

  return (
    <nav className="flex items-center gap-2">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
}
