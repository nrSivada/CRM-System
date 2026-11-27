"use client";

import { useEffect, useState } from "react";

import {  Users,  Target,  UserCheck,  Contact,  ChevronDown,} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

import {  DropdownMenu,  DropdownMenuContent,  DropdownMenuRadioGroup,  DropdownMenuRadioItem,  DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";

import StatCard from "@/components/dashboard/StatCard";
import DashboardCharts from "@/components/dashboard/DashboardCharts";

type ChartItem = {
  name: string;
  count: number;
};

type DashboardStats = {
  totalSalesUsers: number;
  totalLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  totalCustomers: number;
  leadsByStatus: ChartItem[];
  leadsBySource: ChartItem[];
  leadsByWeek: ChartItem[];
};

type SalesUser = {
  _id: string;
  name: string;
};

export default function AdminDashboardPage() {
  const { token } = useAuth();

  const [stats, setStats] = useState<DashboardStats>({
    totalSalesUsers: 0,
    totalLeads: 0,
    qualifiedLeads: 0,
    convertedLeads: 0,
    totalCustomers: 0,
    leadsByStatus: [],
    leadsBySource: [],
    leadsByWeek: [],
  });

  const [salesUsers, setSalesUsers] = useState<SalesUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    const fetchSalesUsers = async () => {
      try {
        const data = await apiRequest(
          "/users/list",
          { method: "GET" },
          token
        );

        setSalesUsers(Array.isArray(data.users) ? data.users : []);
      } catch {
        setSalesUsers([]);
      }
    };

    fetchSalesUsers();
  }, [token]);

  useEffect(() => {
    if (!token) return;

    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");

        const query =
          selectedUserId === "all"
            ? ""
            : `?salesUserId=${encodeURIComponent(selectedUserId)}`;

        const data = await apiRequest(
          `/dashboard/stats${query}`,
          { method: "GET" },
          token
        );

        setStats(data.stats);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to fetch dashboard statistics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [token, selectedUserId]);

  const selectedUserName =
    selectedUserId === "all"
      ? "All members"
      : salesUsers.find((user) => user._id === selectedUserId)?.name ||
        "All members";

  const cards = [
    {
      title: "Sales Team",
      value: stats.totalSalesUsers,
      icon: Users,
      description: "Registered sales members",
      href: "/admin/sales-team",
    },
    {
      title: "Total Leads",
      value: stats.totalLeads,
      icon: Contact,
      description: "All leads in the CRM",
      href: "/admin/leads",
    },
    {
      title: "Qualified Leads",
      value: stats.qualifiedLeads,
      icon: Target,
      description: "Leads ready for conversion",
      href: "/admin/leads",
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: UserCheck,
      description: "Converted qualified leads",
      href: "/admin/customers",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-blue-700">
            Dashboard Overview
          </h1>

          <p className="text-muted-foreground">
            Monitor your CRM performance and activities.
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger
            type="button"
            className="inline-flex h-9 w-full items-center justify-between gap-2 rounded-md border bg-background px-3 text-sm sm:w-56"
          >
            <span className="truncate">{selectedUserName}</span>
            <ChevronDown className="size-4 shrink-0 opacity-50" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuRadioGroup
              value={selectedUserId}
              onValueChange={(value) => setSelectedUserId(value)}
            >
              <DropdownMenuRadioItem value="all">
                All members
              </DropdownMenuRadioItem>

              {salesUsers.map((user) => (
                <DropdownMenuRadioItem key={user._id} value={user._id}>
                  {user.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard
            key={card.title}
            title={card.title}
            value={loading ? 0 : card.value}
            icon={card.icon}
            description={card.description}
            href={card.href}
          />
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">
          Loading dashboard charts...
        </p>
      ) : (
        <DashboardCharts
          leadsByStatus={stats.leadsByStatus}
          leadsByWeek={stats.leadsByWeek}
        />
      )}
    </div>
  );
}