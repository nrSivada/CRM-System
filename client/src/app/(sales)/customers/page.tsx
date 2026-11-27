"use client";

import { useCallback, useEffect, useState } from "react";
import {  Search, Users,} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {  Table,  TableBody,  TableCell,  TableHead,  TableHeader,  TableRow,} from "@/components/ui/table";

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

export default function SalesCustomersPage() {
  const { token } = useAuth();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);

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

      setCustomers(
        Array.isArray(data.customers) ? data.customers : []
      );

      setTotalPages(data.pagination?.totalPages || 1);
      setTotalCustomers(data.pagination?.totalCustomers || 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch customers"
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
            My Customers
          </h1>

          <p className="text-sm text-muted-foreground">
            Customers converted from your qualified leads.
          </p>
        </div>

        
      </div>

      <div className="flex w-fit items-center gap-3 rounded-lg border px-4 py-2">
        <p className="text-sm text-muted-foreground">
          Total Customers
        </p>

        <p className="text-lg font-bold">
          {totalCustomers}
        </p>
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
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Converted Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Loading customers...
                </TableCell>
              </TableRow>
            ) : customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Users className="size-8 text-muted-foreground" />
                    <p>No customers found.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              customers.map((customer) => (
                <TableRow key={customer._id}>
                  <TableCell className="font-medium">
                    {customer.name}
                  </TableCell>

                  <TableCell>{customer.email}</TableCell>

                  <TableCell>{customer.phone || "-"}</TableCell>

                  <TableCell>{customer.company || "-"}</TableCell>

                  <TableCell>
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell>
                    <Badge variant="secondary">
                      Customer
                    </Badge>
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
    </div>
  );
}