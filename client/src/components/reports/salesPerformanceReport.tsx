"use client";

import { useCallback, useEffect, useState } from "react";

import { CalendarIcon } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {  Popover,  PopoverContent,  PopoverTrigger,} from "@/components/ui/popover";

import { formatCurrency } from "@/types/deal";
import type { SalesPerformanceRow } from "@/types/deal";

const parseDateString = (value: string) => {
  if (!value) return undefined;

  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day);
};

const toDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (value: string) => {
  const date = parseDateString(value);

  return date
    ? date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";
};

export default function SalesPerformanceReport() {
  const { token, isLoading } = useAuth();

  const [rows, setRows] = useState<SalesPerformanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);

  const loadReport = useCallback(async () => {
    if (isLoading || !token) return;

    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (from) params.set("from", from);
      if (to) params.set("to", to);

      const query = params.toString();

      const response = await apiRequest(
        `/reports/sales-performance${query ? `?${query}` : ""}`,
        {},
        token
      );

      setRows(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load report"
      );
    } finally {
      setLoading(false);
    }
  }, [token, isLoading, from, to]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const fromDate = parseDateString(from);
  const toDate = parseDateString(to);


  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <label className="text-sm font-medium">From</label>

          <Popover open={fromOpen} onOpenChange={setFromOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-between font-normal"
                >
                  <span className={from ? "" : "text-muted-foreground"}>
                    {from ? formatDisplayDate(from) : "Select date"}
                  </span>

                  <CalendarIcon className="size-4 opacity-50" />
                </Button>
              }
            />

            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={fromDate}
                defaultMonth={fromDate}
                onSelect={(date) => {
                  setFrom(date ? toDateString(date) : "");
                  setFromOpen(false);
                }}
                disabled={(date) =>
                  toDate ? date.getTime() > toDate.getTime() : false
                }
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">To</label>

          <Popover open={toOpen} onOpenChange={setToOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-between font-normal"
                >
                  <span className={to ? "" : "text-muted-foreground"}>
                    {to ? formatDisplayDate(to) : "Select date"}
                  </span>

                  <CalendarIcon className="size-4 opacity-50" />
                </Button>
              }
            />

            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={toDate}
                defaultMonth={toDate ?? fromDate}
                onSelect={(date) => {
                  setTo(date ? toDateString(date) : "");
                  setToOpen(false);
                }}
                disabled={(date) =>
                  fromDate ? date.getTime() < fromDate.getTime() : false
                }
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex items-end">
          <Button
            type="button"
            variant="outline"
            disabled={!from && !to}
            onClick={() => {
              setFrom("");
              setTo("");
            }}
          >
            Clear dates
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading || isLoading ? (
        <div className="py-8 text-center text-sm text-muted-foreground">
          Loading report...
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No sales team members found.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Sales Member</th>
                  <th className="px-4 py-3 font-medium">Leads</th>
                  <th className="px-4 py-3 font-medium">Converted</th>
                  <th className="px-4 py-3 font-medium">Conversion</th>
                  <th className="px-4 py-3 font-medium">Won</th>
                  <th className="px-4 py-3 font-medium">Lost</th>
                  <th className="px-4 py-3 font-medium">Revenue</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row) => (
                  <tr key={row.userId} className="border-t">
                    <td className="px-4 py-3">
                      <p className="font-medium">{row.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {row.email}
                        {row.isBlocked ? " (blocked)" : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">{row.leadsHandled}</td>
                    <td className="px-4 py-3">{row.converted}</td>
                    <td className="px-4 py-3">{row.conversionRate}%</td>
                    <td className="px-4 py-3">{row.dealsWon}</td>
                    <td className="px-4 py-3">{row.dealsLost}</td>
                    <td className="px-4 py-3 font-medium">
                      {formatCurrency(row.revenueWon)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}