"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Users, ChevronDown, Check } from "lucide-react";

import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {  Dialog,  DialogContent,  DialogDescription,  DialogHeader,  DialogTitle,} from "@/components/ui/dialog";
import {  AlertDialog,  AlertDialogAction,  AlertDialogCancel,  AlertDialogContent,  AlertDialogDescription,  AlertDialogFooter,  AlertDialogHeader,  AlertDialogTitle,} from "@/components/ui/alert-dialog";
import {  DropdownMenu,  DropdownMenuContent,  DropdownMenuItem,  DropdownMenuRadioGroup,  DropdownMenuRadioItem,  DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";

import {  Table,  TableBody,  TableCell,  TableHead,  TableHeader,  TableRow,} from "@/components/ui/table";

type LeadStatus =
  | "New"
  | "Contacted"
  | "Qualified"
  | "Converted"
  | "Lost";

type Lead = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  source: string;
  status: LeadStatus;
  createdBy?: string | { _id: string; name: string; email: string };
  createdAt: string;
  updatedAt?: string;
};

type LeadsResponse = {
  success: boolean;
  leads: Lead[];
  pagination?: {
    totalLeads: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

const statuses: LeadStatus[] = [
  "New",
  "Contacted",
  "Qualified",
  "Converted",
  "Lost",
];

const filterStatuses: (LeadStatus | "All")[] = ["All", ...statuses];

export default function AdminLeadsPage() {
  const { token } = useAuth();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "All">("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [viewLead, setViewLead] = useState<Lead | null>(null);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [leadToConvert, setLeadToConvert] = useState<Lead | null>(null);

  const fetchLeads = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const data: LeadsResponse = await apiRequest(
        `/leads?page=${page}&limit=10&search=${encodeURIComponent(search)}&status=${statusFilter === "All" ? "" : statusFilter}`,
        {},
        token
      );

      setLeads(Array.isArray(data.leads) ? data.leads : []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to fetch leads"
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, search, statusFilter]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleStatusChange = async (
    leadId: string,
    status: LeadStatus
  ) => {
    if (!token) return;

    try {
      setUpdatingId(leadId);
      setError("");

      await apiRequest(
        `/leads/${leadId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
        token
      );

      await fetchLeads();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update lead status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusSelect = (lead: Lead, status: LeadStatus) => {
    if (status === "Qualified") {
      setLeadToConvert(lead);
      return;
    }

    if (status === lead.status) return;

    handleStatusChange(lead._id, status);
  };

  const handleConvertLead = async () => {
    if (!token || !leadToConvert) return;

    const lead = leadToConvert;
    setLeadToConvert(null);

    try {
      setConvertingId(lead._id);
      setError("");

      if (lead.status !== "Qualified") {
        await apiRequest(
          `/leads/${lead._id}/status`,
          {
            method: "PATCH",
            body: JSON.stringify({ status: "Qualified" }),
          },
          token
        );
      }

      await apiRequest(
        `/leads/${lead._id}/convert`,
        {
          method: "POST",
        },
        token
      );

      await fetchLeads();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to convert lead"
      );

      await fetchLeads();
    } finally {
      setConvertingId(null);
    }
  };

  const getStatusVariant = (status: LeadStatus) => {
    switch (status) {
      case "Qualified":
        return "default";
      case "Converted":
        return "secondary";
      case "Lost":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-blue-700">
            Leads
          </h1>

          <p className="text-sm text-muted-foreground">
            View and manage all sales leads.
          </p>
        </div>
      </div>

      <Dialog
        open={Boolean(viewLead)}
        onOpenChange={(open) => {
          if (!open) {
            setViewLead(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lead Details</DialogTitle>

            <DialogDescription>
              Complete information about this lead.
            </DialogDescription>
          </DialogHeader>

          {viewLead && (
            <dl className="space-y-3 text-sm">
              <div className="grid grid-cols-3 gap-4 border-b pb-3">
                <dt className="text-muted-foreground">Name</dt>
                <dd className="col-span-2 break-words font-medium">
                  {viewLead.name}
                </dd>
              </div>

              <div className="grid grid-cols-3 gap-4 border-b pb-3">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="col-span-2 break-words">
                  {viewLead.email}
                </dd>
              </div>

              <div className="grid grid-cols-3 gap-4 border-b pb-3">
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="col-span-2 break-words">
                  {viewLead.phone || "-"}
                </dd>
              </div>

              <div className="grid grid-cols-3 gap-4 border-b pb-3">
                <dt className="text-muted-foreground">Company</dt>
                <dd className="col-span-2 break-words">
                  {viewLead.company || "-"}
                </dd>
              </div>

              <div className="grid grid-cols-3 gap-4 border-b pb-3">
                <dt className="text-muted-foreground">Source</dt>
                <dd className="col-span-2">{viewLead.source}</dd>
              </div>

              <div className="grid grid-cols-3 gap-4 border-b pb-3">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="col-span-2">
                  <Badge variant={getStatusVariant(viewLead.status)}>
                    {viewLead.status}
                  </Badge>
                </dd>
              </div>

              <div className="grid grid-cols-3 gap-4 border-b pb-3">
                <dt className="text-muted-foreground">Created By</dt>
                <dd className="col-span-2 break-words">
                  {typeof viewLead.createdBy === "object" &&
                  viewLead.createdBy
                    ? `${viewLead.createdBy.name} (${viewLead.createdBy.email})`
                    : "-"}
                </dd>
              </div>

              <div className="grid grid-cols-3 gap-4 border-b pb-3">
                <dt className="text-muted-foreground">Created On</dt>
                <dd className="col-span-2">
                  {new Date(viewLead.createdAt).toLocaleString()}
                </dd>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <dt className="text-muted-foreground">Last Updated</dt>
                <dd className="col-span-2">
                  {viewLead.updatedAt
                    ? new Date(viewLead.updatedAt).toLocaleString()
                    : "-"}
                </dd>
              </div>
            </dl>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(leadToConvert)}
        onOpenChange={(open) => {
          if (!open) {
            setLeadToConvert(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Convert lead?</AlertDialogTitle>

            <AlertDialogDescription>
              Marking &quot;{leadToConvert?.name}&quot; as Qualified will
              convert this lead into a customer. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction onClick={handleConvertLead}>
              Convert
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="w-full justify-between sm:w-44"
              >
                {statusFilter}
                <ChevronDown className="size-4 opacity-50" />
              </Button>
            }
          />

          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuRadioGroup
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value as LeadStatus | "All");
                setPage(1);
              }}
            >
              {filterStatuses.map((status) => (
                <DropdownMenuRadioItem key={status} value={status}>
                  {status}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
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
              <TableHead>Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center"
                >
                  Loading leads...
                </TableCell>
              </TableRow>
            ) : leads.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Users className="size-8 text-muted-foreground" />
                    <p>No leads found.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => (
                <TableRow key={lead._id}>
                  <TableCell className="font-medium">
                    <button
                      type="button"
                      onClick={() => setViewLead(lead)}
                      className="cursor-pointer text-primary underline-offset-4 hover:underline"
                      title="View lead details"
                    >
                      {lead.name}
                    </button>
                  </TableCell>

                  <TableCell>{lead.email}</TableCell>

                  <TableCell>
                    {lead.company || "-"}
                  </TableCell>

                  <TableCell>
                    <Badge variant={getStatusVariant(lead.status)}>
                      {lead.status}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-start gap-2">
                      {lead.status !== "Converted" && (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            disabled={
                              updatingId === lead._id ||
                              convertingId === lead._id
                            }
                            render={
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="w-32 justify-between"
                              >
                                {convertingId === lead._id
                                  ? "Converting..."
                                  : updatingId === lead._id
                                    ? "Updating..."
                                    : lead.status}
                                <ChevronDown className="size-4 opacity-50" />
                              </Button>
                            }
                          />

                          <DropdownMenuContent align="start" className="w-40">
                            {statuses
                              .filter((status) => status !== "Converted")
                              .map((status) => (
                                <DropdownMenuItem
                                  key={status}
                                  onClick={() =>
                                    handleStatusSelect(lead, status)
                                  }
                                  className="justify-between"
                                >
                                  {status}

                                  {status === lead.status && (
                                    <Check className="size-4" />
                                  )}
                                </DropdownMenuItem>
                              ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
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