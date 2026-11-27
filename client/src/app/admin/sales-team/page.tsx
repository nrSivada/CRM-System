"use client";

import { useEffect, useState, type FormEvent } from "react";

import {  Users,  Search,  Plus,  KeyRound,  Ban,  CheckCircle,  MoreHorizontal,  Pencil,  Trash2,} from "lucide-react";

import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

import {  Dialog,  DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog";

import {  AlertDialog,  AlertDialogAction,  AlertDialogCancel,  AlertDialogContent,  AlertDialogDescription,  AlertDialogFooter,  AlertDialogHeader,  AlertDialogTitle,} from "@/components/ui/alert-dialog";

import {  DropdownMenu,  DropdownMenuContent,  DropdownMenuItem,  DropdownMenuSeparator,  DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";

import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {  Table,  TableBody,  TableCell,  TableHead,  TableHeader,  TableRow,} from "@/components/ui/table";

type SalesUser = {
  _id: string;
  name: string;
  email: string;
  role: "SALES";
  isBlocked: boolean;
  createdAt: string;
};

type SalesResponse = {
  success: boolean;
  users: SalesUser[];
  pagination: {
    totalUsers: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

export default function SalesTeamPage() {
  const { token } = useAuth();

  const [users, setUsers] = useState<SalesUser[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [selectedUser, setSelectedUser] =
    useState<SalesUser | null>(null);

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [statusUpdating, setStatusUpdating] = useState(false);
  const [userToToggle, setUserToToggle] = useState<SalesUser | null>(null);

  const [editingUser, setEditingUser] = useState<SalesUser | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState("");

  const [userToDelete, setUserToDelete] = useState<SalesUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const fetchSalesUsers = async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const data: SalesResponse = await apiRequest(
        `/users?page=${page}&limit=5&search=${encodeURIComponent(debouncedSearch)}`,
        { method: "GET" },
        token
      );

      setUsers(data.users || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch Sales team members"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalesUsers();
  }, [token, page, debouncedSearch]);

  const handleCreateSalesUser = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!token) return;

    try {
      setCreating(true);
      setCreateError("");

      await apiRequest(
        "/users",
        {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        },
        token
      );

      setName("");
      setEmail("");
      setPassword("");
      setOpen(false);

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchSalesUsers();
      }
    } catch (err) {
      setCreateError(
        err instanceof Error
          ? err.message
          : "Unable to create Sales member"
      );
    } finally {
      setCreating(false);
    }
  };

  const openEditDialog = (user: SalesUser) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditError("");
    setActionError("");
  };

  const handleEditUser = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!token || !editingUser) return;

    try {
      setEditing(true);
      setEditError("");

      await apiRequest(
        `/users/${editingUser._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: editName.trim(),
            email: editEmail.trim(),
          }),
        },
        token
      );

      setEditingUser(null);

      await fetchSalesUsers();
    } catch (err) {
      setEditError(
        err instanceof Error
          ? err.message
          : "Unable to update Sales member"
      );
    } finally {
      setEditing(false);
    }
  };

  const handleChangePassword = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedUser || !token) return;

    try {
      setUpdatingPassword(true);
      setActionError("");

      await apiRequest(
        `/users/${selectedUser._id}/password`,
        {
          method: "PATCH",
          body: JSON.stringify({
            password: newPassword,
          }),
        },
        token
      );

      setPasswordOpen(false);
      setNewPassword("");
      setSelectedUser(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to change password"
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!token || !userToToggle) return;

    const user = userToToggle;
    setUserToToggle(null);

    try {
      setStatusUpdating(true);
      setActionError("");

      await apiRequest(
        `/users/${user._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isBlocked: !user.isBlocked,
          }),
        },
        token
      );

      await fetchSalesUsers();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to update Sales member status"
      );
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!token || !userToDelete) return;

    const user = userToDelete;
    setUserToDelete(null);

    try {
      setDeleting(true);
      setActionError("");

      await apiRequest(
        `/users/${user._id}`,
        {
          method: "DELETE",
        },
        token
      );

      if (users.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchSalesUsers();
      }
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to delete Sales member"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-blue-700">
            Sales Team
          </h1>

          <p className="text-muted-foreground">
            Manage your Sales team members and their account status.
          </p>
        </div>

        <Button
          onClick={() => {
            setCreateError("");
            setOpen(true);
          }}
        >
          <Plus className="mr-2 size-4" />
          Add Sales Member
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Create Sales Member
            </DialogTitle>

            <DialogDescription>
              Enter the details of the new Sales team member.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleCreateSalesUser}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="sales-name">
                Full Name
              </Label>

              <Input
                id="sales-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter full name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sales-email">
                Email Address
              </Label>

              <Input
                id="sales-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter email address"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sales-password">
                Temporary Password
              </Label>

              <Input
                id="sales-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter temporary password"
                minLength={8}
                required
              />

              <p className="text-xs text-muted-foreground">
                At least 8 characters.
              </p>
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
              {creating ? "Creating..." : "Create Sales Member"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingUser)}
        onOpenChange={(isOpen) => {
          if (editing) return;

          if (!isOpen) {
            setEditingUser(null);
            setEditError("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Edit Sales Member
            </DialogTitle>

            <DialogDescription>
              Update the details of {editingUser?.name}.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleEditUser}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="edit-sales-name">
                Full Name
              </Label>

              <Input
                id="edit-sales-name"
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                placeholder="Enter full name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-sales-email">
                Email Address
              </Label>

              <Input
                id="edit-sales-email"
                type="email"
                value={editEmail}
                onChange={(event) => setEditEmail(event.target.value)}
                placeholder="Enter email address"
                required
              />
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

      <AlertDialog
        open={Boolean(userToToggle)}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setUserToToggle(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {userToToggle?.isBlocked
                ? "Unblock Sales member?"
                : "Block Sales member?"}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {userToToggle?.isBlocked
                ? `This will restore access for ${userToToggle?.name}.`
                : `This will block ${userToToggle?.name} from accessing their account.`}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction
              onClick={handleToggleStatus}
              className={
                userToToggle?.isBlocked
                  ? undefined
                  : "bg-destructive text-white hover:bg-destructive/90"
              }
            >
              {userToToggle?.isBlocked ? "Unblock" : "Block"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(userToDelete)}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setUserToDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete Sales member?
            </AlertDialogTitle>

            <AlertDialogDescription>
              This will permanently delete &quot;{userToDelete?.name}&quot;.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction
              onClick={handleDeleteUser}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search Sales members..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        
      </div>

      {actionError && (
        <p className="text-sm text-destructive">
          {actionError}
        </p>
      )}

      <div className="rounded-xl border">
        <div className="flex items-center gap-3 border-b p-4">
          <Users className="size-5 text-muted-foreground" />

          <div>
            <h2 className="font-semibold text-blue-700">
              Sales Members
            </h2>

            <p className="text-sm text-muted-foreground">
              List of registered Sales team members
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-muted-foreground">
            Loading Sales team members...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-destructive">
            {error}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No Sales members found.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell className="font-medium">
                      {user.name}
                    </TableCell>

                    <TableCell>
                      {user.email}
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          user.isBlocked
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {user.isBlocked ? "Blocked" : "Active"}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>

                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          disabled={statusUpdating || deleting}
                          render={
                            <Button size="icon-sm" variant="ghost">
                              <MoreHorizontal className="size-4" />
                              <span className="sr-only">
                                Open actions menu
                              </span>
                            </Button>
                          }
                        />

                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem
                            onClick={() => openEditDialog(user)}
                          >
                            <Pencil className="mr-2 size-4" />
                            Edit
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedUser(user);
                              setNewPassword("");
                              setActionError("");
                              setPasswordOpen(true);
                            }}
                          >
                            <KeyRound className="mr-2 size-4" />
                            Change Password
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => setUserToToggle(user)}
                          >
                            {user.isBlocked ? (
                              <>
                                <CheckCircle className="mr-2 size-4" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="mr-2 size-4" />
                                Block
                              </>
                            )}
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setUserToDelete(user)}
                          >
                            <Trash2 className="mr-2 size-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}

        {!loading && !error && (
          <div className="flex items-center justify-between border-t p-4">
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((previous) => previous - 1)}
              >
                Previous
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((previous) => previous + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog
        open={passwordOpen}
        onOpenChange={(isOpen) => {
          setPasswordOpen(isOpen);

          if (!isOpen) {
            setNewPassword("");
            setSelectedUser(null);
            setActionError("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Change Sales Password
            </DialogTitle>

            <DialogDescription>
              Set a new password for {selectedUser?.name}.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleChangePassword}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="new-password">
                New Password
              </Label>

              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Enter new password"
                minLength={8}
                required
              />
            </div>

            {actionError && (
              <p className="text-sm text-destructive">
                {actionError}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={updatingPassword}
            >
              {updatingPassword ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  );
}