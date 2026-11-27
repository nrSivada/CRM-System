"use client";

import SalesPerformanceReport from "@/components/reports/salesPerformanceReport";

export default function AdminSalesReportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-blue-700">
          Sales Performance Report
        </h1>

        <p className="text-sm text-muted-foreground">
          Compare leads, conversions, and revenue across your sales team.
        </p>
      </div>

      <SalesPerformanceReport />
    </div>
  );
}