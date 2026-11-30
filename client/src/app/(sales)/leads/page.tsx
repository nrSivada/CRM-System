"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import {  Search,  Users,  Trash2,  ChevronDown,  Check,  MoreHorizontal,  Activity,  CalendarClock,  Briefcase,  Pencil,  Plus,  X} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

import {  Dialog,  DialogContent,  DialogDescription,  DialogHeader,  DialogTitle,  DialogTrigger,} from "@/components/ui/dialog";

import {  DropdownMenu,  DropdownMenuContent,  DropdownMenuItem,  DropdownMenuRadioGroup,  DropdownMenuRadioItem,  DropdownMenuSeparator,  DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";

import {  Table,  TableBody,  TableCell,  TableHead,  TableHeader,  TableRow,} from "@/components/ui/table";

import {  AlertDialog,  AlertDialogAction,  AlertDialogCancel,  AlertDialogContent,  AlertDialogDescription,  AlertDialogFooter,  AlertDialogHeader,  AlertDialogTitle,} from "@/components/ui/alert-dialog";

import LeadActivitySection from "@/components/leads/LeadActivitySection";
import FollowUpSection from "@/components/leads/followUpSection";
import DealSection from "@/components/deals/dealSection";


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

type DetailSection = "activity" | "followup" | "deals";

const detailSections: Record<
  DetailSection,
  { label: string; description: string }
> = {
  activity: {
    label: "Lead Activity",
    description: "Record calls, emails, meetings, and notes for this lead.",
  },
  followup: {
    label: "Follow-up Reminders",
    description: "Send follow-up reminders to this lead.",
  },
  deals: {
    label: "Deals",
    description: "Track the deals for this lead.",
  },
};

const leadSources = [
  "Website",
  "Referral",
  "Social Media",
  "Advertisement",
  "Other",
];

const leadStatuses: LeadStatus[] = [
  "New",
  "Contacted",
  "Qualified",
  "Lost",
];

const filterStatuses: (LeadStatus | "All")[] = [
  "All",
  "New",
  "Contacted",
  "Qualified",
  "Converted",
  "Lost",
];

export default function SalesLeadsPage() {
  const { token } = useAuth();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "All">("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [source, setSource] = useState("Website");

  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editSource, setEditSource] = useState("Website");
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState("");

  const [viewLead, setViewLead] = useState<Lead | null>(null);

  const [detailLead, setDetailLead] = useState<Lead | null>(null);
  const [detailSection, setDetailSection] =
    useState<DetailSection>("activity");

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [leadToConvert, setLeadToConvert] = useState<Lead | null>(null);

  const [successMessage, setSuccessMessage] = useState("");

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

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setCompany("");
    setSource("Website");
    setCreateError("");
  };

  const openDetailDialog = (lead: Lead, section: DetailSection) => {
    setDetailLead(lead);
    setDetailSection(section);
  };

  const handleCreateLead = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!token) return;

    try {
      setCreating(true);
      setCreateError("");
      setSuccessMessage("");

      await apiRequest(
        "/leads",
        {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            company: company.trim(),
            source,
          }),
        },
        token
      );

      resetForm();
      setDialogOpen(false);
      setPage(1);
      setSuccessMessage("Lead created successfully.");

      await fetchLeads();
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Unable to create lead"
      );
    } finally {
      setCreating(false);
    }
  };

  const openEditDialog = (lead: Lead) => {
    if (lead.status === "Converted") return;

    setEditingLead(lead);
    setEditName(lead.name);
    setEditEmail(lead.email);
    setEditPhone(lead.phone || "");
    setEditCompany(lead.company || "");
    setEditSource(lead.source);
    setEditError("");
    setSuccessMessage("");
  };

  const closeEditDialog = (open: boolean) => {
    if (editing) return;

    if (!open) {
      setEditingLead(null);
      setEditError("");
    }
  };

  const handleEditLead = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!token || !editingLead) return;

    try {
      setEditing(true);
      setEditError("");
      setSuccessMessage("");

      await apiRequest(
        `/leads/${editingLead._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: editName.trim(),
            email: editEmail.trim(),
            phone: editPhone.trim(),
            company: editCompany.trim(),
            source: editSource,
          }),
        },
        token
      );

      setEditingLead(null);
      setSuccessMessage("Lead updated successfully.");

      await fetchLeads();
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Unable to update lead"
      );
    } finally {
      setEditing(false);
    }
  };

  const handleDeleteLead = async () => {
  if (!token || !leadToDelete) return;

  const lead = leadToDelete;
  setLeadToDelete(null);

  try {
    setDeletingId(lead._id);
    setError("");
    setSuccessMessage("");

    await apiRequest(
      `/leads/${lead._id}`,
      {
        method: "DELETE",
      },
      token
    );

    setSuccessMessage("Lead deleted successfully.");

    if (leads.length === 1 && page > 1) {
      setPage((previous) => previous - 1);
    } else {
      await fetchLeads();
    }
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Unable to delete lead"
    );
  } finally {
    setDeletingId(null);
  }
};

  const handleStatusChange = async (
    leadId: string,
    status: LeadStatus
  ) => {
    if (!token) return;

    try {
      setUpdatingId(leadId);
      setError("");
      setSuccessMessage("");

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
        err instanceof Error ? err.message : "Unable to update status"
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
      setSuccessMessage("");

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

      setSuccessMessage(
        "Lead converted into a customer successfully."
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
            My Leads
          </h1>

          <p className="text-sm text-muted-foreground">
            Create and manage your sales leads.
          </p>
        </div>

        <div className="flex gap-2">
          

          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);

              if (!open) {
                resetForm();
              }
            }}
          >
            <Button
              type="button"
              onClick={() => {
                setCreateError("");
                setDialogOpen(true);
              }}
            >
              <Plus className="mr-2 size-4" />
              Add Lead
            </Button>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Lead</DialogTitle>

                <DialogDescription>
                  Enter the details of your new sales lead.
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={handleCreateLead}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="lead-name">Name</Label>

                  <Input
                    id="lead-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Enter name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lead-email">Email</Label>

                  <Input
                    id="lead-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter email"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lead-phone">Phone</Label>

                  <Input
                    id="lead-phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lead-company">Company</Label>

                  <Input
                    id="lead-company"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    placeholder="Enter company name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lead-source">Source</Label>

                  <DropdownMenu>
                    <DropdownMenuTrigger
                      id="lead-source"
                      type="button"
                      className="flex h-9 w-full items-center justify-between rounded-md border bg-background px-3 text-sm"
                    >
                      {source}
                      <ChevronDown className="size-4 opacity-50" />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent className="w-56">
                      <DropdownMenuRadioGroup
                        value={source}
                        onValueChange={(value) => setSource(value)}
                      >
                        {leadSources.map((item) => (
                          <DropdownMenuRadioItem key={item} value={item}>
                            {item}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {createError && (
                  <p className="text-sm text-destructive">
                    {createError}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={creating}
                >
                  {creating ? "Creating..." : "Create Lead"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Dialog
        open={Boolean(editingLead)}
        onOpenChange={closeEditDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Lead</DialogTitle>

            <DialogDescription>
              Update the details of this lead.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleEditLead}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="edit-lead-name">Name</Label>

              <Input
                id="edit-lead-name"
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                placeholder="Enter name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-lead-email">Email</Label>

              <Input
                id="edit-lead-email"
                type="email"
                value={editEmail}
                onChange={(event) => setEditEmail(event.target.value)}
                placeholder="Enter email"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-lead-phone">Phone</Label>

              <Input
                id="edit-lead-phone"
                type="tel"
                value={editPhone}
                onChange={(event) => setEditPhone(event.target.value)}
                placeholder="Enter phone number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-lead-company">Company</Label>

              <Input
                id="edit-lead-company"
                value={editCompany}
                onChange={(event) => setEditCompany(event.target.value)}
                placeholder="Enter company name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-lead-source">Source</Label>

              <DropdownMenu>
                <DropdownMenuTrigger
                  id="edit-lead-source"
                  type="button"
                  className="flex h-9 w-full items-center justify-between rounded-md border bg-background px-3 text-sm"
                >
                  {editSource}
                  <ChevronDown className="size-4 opacity-50" />
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-56">
                  <DropdownMenuRadioGroup
                    value={editSource}
                    onValueChange={(value) => setEditSource(value)}
                  >
                    {leadSources.map((item) => (
                      <DropdownMenuRadioItem key={item} value={item}>
                        {item}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {editError && (
              <p className="text-sm text-destructive">
                {editError}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={editing}
            >
              {editing ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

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

      <Dialog
        open={Boolean(detailLead)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailLead(null);
          }
        }}
      >
        {/* Outer frame: border + padding. overflow-visible lets the close button sit outside.
            [&>button:last-child]:hidden hides the built-in close button. */}
        <DialogContent className="max-w-3xl gap-0 overflow-visible rounded-2xl border-2 border-blue-600 bg-background p-3 [&>button:last-child]:hidden">
          {/* Close button inside the dialog, fixed in the top-right corner (does not scroll with the content) */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setDetailLead(null)}
            className="absolute right-4 top-4 z-10 size-8 rounded-full border-2 bg-background shadow-md"
          >
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </Button>

          {/* Inner wrapper owns the scrolling, so content never overlaps the border */}
          <div className="max-h-[calc(100vh-8rem)] overflow-y-auto rounded-xl p-5">
            <DialogHeader className="pr-10">
              <DialogTitle>
                {detailSections[detailSection].label} - {detailLead?.name}
              </DialogTitle>

              <DialogDescription>
                {detailSections[detailSection].description}
              </DialogDescription>
            </DialogHeader>

            {detailLead && (
              <div>
                {detailSection === "activity" && (
                  <LeadActivitySection leadId={detailLead._id} />
                )}

                {detailSection === "followup" && (
                  <FollowUpSection leadId={detailLead._id} />
                )}

                {detailSection === "deals" && (
                  <DealSection leadId={detailLead._id} canManage />
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog
  open={Boolean(leadToDelete)}
  onOpenChange={(open) => {
    if (!open) {
      setLeadToDelete(null);
    }
  }}
>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete lead?</AlertDialogTitle>

      <AlertDialogDescription>
        This will permanently delete &quot;{leadToDelete?.name}&quot;.
        This action cannot be undone.
      </AlertDialogDescription>
    </AlertDialogHeader>

    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>

      <AlertDialogAction
        onClick={handleDeleteLead}>
        Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>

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

      {successMessage && (
        <div className="rounded-md border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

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
                Status: {statusFilter}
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

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created Date</TableHead>
              <TableHead>Actions</TableHead>
              <TableHead>Activity</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Loading leads...
                </TableCell>
              </TableRow>
            ) : leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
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
                              convertingId === lead._id ||
                              deletingId === lead._id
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

                          <DropdownMenuContent align="start" className="w-44">
                            {leadStatuses.map((status) => (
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

                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button size="icon-sm" variant="ghost">
                            <MoreHorizontal className="size-4" />
                            <span className="sr-only">
                              Open activity menu
                            </span>
                          </Button>
                        }
                      />

                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem
                          onClick={() => openDetailDialog(lead, "activity")}
                        >
                          <Activity className="mr-2 size-4" />
                          Lead Activity
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => openDetailDialog(lead, "followup")}
                        >
                          <CalendarClock className="mr-2 size-4" />
                          Follow-up Reminders
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => openDetailDialog(lead, "deals")}
                        >
                          <Briefcase className="mr-2 size-4" />
                          Deals
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                        onClick={() => openEditDialog(lead)}>
                          <Pencil/>
                          Edit
                        </DropdownMenuItem>
                        
                        <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setLeadToDelete(lead)}>
                          <Trash2 className="mr-2 size-4" />
                          Delete lead
                        </DropdownMenuItem>

                      </DropdownMenuContent>
                    </DropdownMenu>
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