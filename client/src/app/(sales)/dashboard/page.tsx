"use client";

import { useCallback, useEffect, useState } from "react";
import { Users, Target, UserCheck,} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

import RoleGuard from "@/components/auth/RoleGuard";
import StatCard from "@/components/dashboard/StatCard";
import DashboardCharts from "@/components/dashboard/DashboardCharts";

type ChartItem = {
  name: string;
  count: number;
};

type SalesStats = {
  totalLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  totalCustomers: number;
  leadsByStatus: ChartItem[];
  leadsBySource: ChartItem[];
  leadsByWeek: ChartItem[];
};

const initialStats: SalesStats = {
  totalLeads: 0,
  qualifiedLeads: 0,
  convertedLeads: 0,
  totalCustomers: 0,
  leadsByStatus: [],
  leadsBySource: [],
  leadsByWeek: [],
};

export default function SalesDashboardPage() {
  const { token, user } = useAuth();

  const [stats, setStats] = useState<SalesStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(
        "/dashboard/stats",
        {},
        token
      );

      console.log("Sales Dashboard API Response:", data);

      const result = data.stats || {};

      setStats({
        totalLeads: result.totalLeads ?? 0,
        qualifiedLeads: result.qualifiedLeads ?? 0,
        convertedLeads: result.convertedLeads ?? 0,
        totalCustomers: result.totalCustomers ?? 0,

        leadsByStatus: Array.isArray(result.leadsByStatus)
          ? result.leadsByStatus.map(
              (item: {
                _id?: string;
                status?: string;
                name?: string;
                count: number;
              }) => ({
                name: item.name || item.status || item._id || "Unknown",
                count: item.count,
              })
            )
          : [],

        leadsBySource: Array.isArray(result.leadsBySource)
          ? result.leadsBySource.map(
              (item: {
                _id?: string;
                source?: string;
                name?: string;
                count: number;
              }) => ({
                name: item.name || item.source || item._id || "Unknown",
                count: item.count,
              })
            )
          : [],

        leadsByWeek: Array.isArray(result.leadsByWeek)
          ? result.leadsByWeek
          : [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <RoleGuard allowedRole="SALES">
      <div className="space-y-6">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-blue-700">
              Sales Dashboard
            </h1>

            <p className="text-sm text-muted-foreground">
              Welcome back, {user?.name || "Sales User"}.
              
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            title="My Leads"
            value={stats.totalLeads}
            description="Total leads assigned to me"
            icon={Users}
            href="/leads"
          />

          <StatCard
            title="Qualified Leads"
            value={stats.qualifiedLeads}
            description="Leads ready for conversion"
            icon={Target}
            href="/leads"
          />

          <StatCard
            title="Converted Leads"
            value={stats.convertedLeads}
            description="Successfully converted leads"
            icon={UserCheck}
            href="/leads"
          />

          <StatCard
            title="My Customers"
            value={stats.totalCustomers}
            description="Customers from my qualified leads"
            icon={Users}
            href="/customers"
          />
        </div>

        <DashboardCharts
          leadsByStatus={stats.leadsByStatus}
          leadsByWeek={stats.leadsByWeek}
        />

      </div>
    </RoleGuard>
  );
}