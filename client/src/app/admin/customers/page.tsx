"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, Search, Users } from "lucide-react";

import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { SendEmailDialog } from "@/components/admin/SendEmailDialog";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Customer = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  createdAt: string;
};

type CustomersResponse = {
  success: boolean;
  customers: Customer[];
  pagination?: {
    totalCustomers: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

export default function AdminCustomersPage() {
  const { token } = useAuth();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);

  // Email feature state
  const [selected, setSelected] = useState<string[]>([]);
  const [emailOpen, setEmailOpen] = useState(false);

  const allOnPageSelected =
    customers.length > 0 && customers.every((c) => selected.includes(c._id));

  const toggleOne = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const toggleAllOnPage = () =>
    setSelected((prev) =>
      allOnPageSelected
        ? prev.filter((id) => !customers.some((c) => c._id === id))
        : Array.from(new Set([...prev, ...customers.map((c) => c._id)]))
    );

  const sendToAll = selected.length === 0;
  const recipientCount = sendToAll ? totalCustomers : selected.length;

  const fetchCustomers = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const data: CustomersResponse = await apiRequest(
        `/customers?page=${page}&limit=10&search=${encodeURIComponent(search)}`,
        {},
        token
      );

      setCustomers(Array.isArray(data.customers) ? data.customers : []);

      setTotalPages(data.pagination?.totalPages || 1);
      setTotalCustomers(data.pagination?.totalCustomers || 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to fetch customers"
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, search]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-blue-700">
            Customers
          </h1>

          <p className="text-sm text-muted-foreground">
            View customers converted from qualified leads.
          </p>
        </div>

        <Button
          onClick={() => setEmailOpen(true)}
          disabled={totalCustomers === 0}
        >
          <Mail className="mr-2 size-4" />
          {selected.length > 0
            ? `Email selected (${selected.length})`
            : "Email all"}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-fit items-center gap-3 rounded-lg border px-4 py-2">
          <p className="text-sm text-muted-foreground">Total Customers</p>
          <p className="text-lg font-bold">{totalCustomers}</p>
        </div>

        {selected.length > 0 && (
          <div className="flex items-center gap-3 rounded-lg border px-4 py-2">
            <p className="text-sm text-muted-foreground">Selected</p>
            <p className="text-lg font-bold">{selected.length}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelected([])}
            >
              Clear
            </Button>
          </div>
        )}
      </div>

      <div className="relative w-full max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          placeholder="Search by name, email or company..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          className="pl-9"
        />
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allOnPageSelected}
                  onCheckedChange={toggleAllOnPage}
                  aria-label="Select all customers on this page"
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Created Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Loading customers...
                </TableCell>
              </TableRow>
            ) : customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Users className="size-8 text-muted-foreground" />
                    <p>No customers found.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              customers.map((customer) => (
                <TableRow key={customer._id}>
                  <TableCell>
                    <Checkbox
                      checked={selected.includes(customer._id)}
                      onCheckedChange={() => toggleOne(customer._id)}
                      aria-label={`Select ${customer.name}`}
                    />
                  </TableCell>

                  <TableCell className="font-medium">{customer.name}</TableCell>

                  <TableCell>{customer.email}</TableCell>

                  <TableCell>{customer.phone || "-"}</TableCell>

                  <TableCell>{customer.company || "-"}</TableCell>

                  <TableCell>
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell>
                    <Badge variant="secondary">Customer</Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {page} of {totalPages}
        </p>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => setPage((previous) => previous - 1)}
          >
            Previous
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((previous) => previous + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      <SendEmailDialog
        open={emailOpen}
        onOpenChange={setEmailOpen}
        token={token}
        recipientCount={recipientCount}
        sendToAll={sendToAll}
        customerIds={selected}
        search={search}
        onSent={() => setSelected([])}
      />
    </div>
  );
}
