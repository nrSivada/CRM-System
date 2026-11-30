"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, ChevronDown, ListTodo, Loader2, Plus, Trash2 } from "lucide-react";

import { apiRequest } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type Status = "TODO" | "IN_PROGRESS" | "DONE";
type Priority = "LOW" | "MEDIUM" | "HIGH";

type Todo = {
  _id: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  dueDate?: string | null;
  owner?: { _id: string; name: string; email: string } | string;
  createdAt: string;
};

type Props = {
  token: string | null;
  showOwner?: boolean;
};

const COLUMNS: { id: Status; label: string }[] = [
  { id: "TODO", label: "To Do" },
  { id: "IN_PROGRESS", label: "In Progress" },
  { id: "DONE", label: "Done" },
];

const PRIORITY_STYLES: Record<Priority, string> = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-amber-100 text-amber-800",
  HIGH: "bg-red-100 text-red-700",
};

const STATUS_OPTIONS = COLUMNS.map((c) => ({ value: c.id, label: c.label }));

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

const toDateString = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const fromDateString = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

function OptionDropdown<T extends string>({
  value,
  onChange,
  options,
  id,
  ariaLabel,
  disabled,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  id?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  const current = options.find((o) => o.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
      >
        <span>{current?.label ?? "Select"}</span>
        <ChevronDown className="size-4 opacity-50" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        className="min-w-40"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => onChange(next as T)}
        >
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}



export function KanbanBoard({ token, showOwner = false }: Props) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<Status | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [newStatus, setNewStatus] = useState<Status>("TODO");

  const fetchTodos = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/todos", {}, token);
      setTodos(Array.isArray(data.todos) ? data.todos : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load todos");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const moveTodo = async (id: string, status: Status) => {
    const current = todos.find((t) => t._id === id);
    if (!current || current.status === status || !token) return;

    const previous = todos;

    setTodos((list) => list.map((t) => (t._id === id ? { ...t, status } : t)));

    try {
      await apiRequest(
        `/todos/${id}`,
        { method: "PATCH", body: JSON.stringify({ status }) },
        token
      );
    } catch (err) {
      setTodos(previous);
      setError(err instanceof Error ? err.message : "Unable to move todo");
    }
  };

  const deleteTodo = async (id: string) => {
    if (!token || !window.confirm("Delete this todo?")) return;

    const previous = todos;
    setTodos((list) => list.filter((t) => t._id !== id));

    try {
      await apiRequest(`/todos/${id}`, { method: "DELETE" }, token);
    } catch (err) {
      setTodos(previous);
      setError(err instanceof Error ? err.message : "Unable to delete todo");
    }
  };

  const openCreate = (status: Status) => {
    setEditing(null);
    setNewStatus(status);
    setDialogOpen(true);
  };

  const openEdit = (todo: Todo) => {
    setEditing(todo);
    setDialogOpen(true);
  };

  const handleSaved = (saved: Todo) => {
    setTodos((list) =>
      list.some((t) => t._id === saved._id)
        ? list.map((t) => (t._id === saved._id ? saved : t))
        : [saved, ...list]
    );
  };

  const ownerName = (todo: Todo) =>
    typeof todo.owner === "object" ? todo.owner?.name : undefined;

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 size-4 animate-spin" />
          Loading board...
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {COLUMNS.map((column) => {
            const items = todos.filter((t) => t.status === column.id);

            return (
              <div
                key={column.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverColumn(column.id);
                }}
                onDragLeave={() => setOverColumn(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setOverColumn(null);
                  if (draggingId) moveTodo(draggingId, column.id);
                  setDraggingId(null);
                }}
                className={`flex min-h-[300px] flex-col rounded-lg border bg-muted/30 p-3 transition-colors ${
                  overColumn === column.id ? "border-blue-500 bg-blue-50" : ""
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold">{column.label}</h2>
                    <Badge variant="secondary">{items.length}</Badge>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => openCreate(column.id)}
                    aria-label={`Add todo to ${column.label}`}
                  >
                    <Plus className="size-4" />
                  </Button>
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  {items.length === 0 && (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                      Nothing here yet
                    </p>
                  )}

                  {items.map((todo) => (
                    <div
                      key={todo._id}
                      draggable
                      onDragStart={() => setDraggingId(todo._id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setOverColumn(null);
                      }}
                      onClick={() => openEdit(todo)}
                      className={`cursor-grab rounded-md border bg-background p-3 shadow-sm active:cursor-grabbing ${
                        draggingId === todo._id ? "opacity-50" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-sm font-medium ${
                            todo.status === "DONE"
                              ? "text-muted-foreground line-through"
                              : ""
                          }`}
                        >
                          {todo.title}
                        </p>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteTodo(todo._id);
                          }}
                          className="text-muted-foreground hover:text-destructive"
                          aria-label="Delete todo"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      {todo.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {todo.description}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${PRIORITY_STYLES[todo.priority]}`}
                        >
                          {todo.priority}
                        </span>

                        {todo.dueDate && (
                          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <CalendarDays className="size-3" />
                            {new Date(todo.dueDate).toLocaleDateString()}
                          </span>
                        )}

                        {showOwner && ownerName(todo) && (
                          <span className="text-[11px] text-muted-foreground">
                            · {ownerName(todo)}
                          </span>
                        )}
                      </div>

                      <OptionDropdown
                        value={todo.status}
                        onChange={(next) => moveTodo(todo._id, next)}
                        options={STATUS_OPTIONS}
                        ariaLabel="Move todo"
                        className="mt-2 h-7 text-xs md:hidden"
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TodoDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        token={token}
        todo={editing}
        defaultStatus={newStatus}
        onSaved={handleSaved}
      />
    </div>
  );
}


type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  token: string | null;
  todo: Todo | null;
  defaultStatus: Status;
  onSaved: (todo: Todo) => void;
};

function TodoDialog({
  open,
  onOpenChange,
  token,
  todo,
  defaultStatus,
  onSaved,
}: DialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>("TODO");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setError("");
    setCalendarOpen(false);
    setTitle(todo?.title ?? "");
    setDescription(todo?.description ?? "");
    setStatus(todo?.status ?? defaultStatus);
    setPriority(todo?.priority ?? "MEDIUM");
    setDueDate(todo?.dueDate ? todo.dueDate.slice(0, 10) : "");
  }, [open, todo, defaultStatus]);

  const handleSave = async () => {
    if (!token) return;

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const body = JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate || null,
      });

      const data = todo
        ? await apiRequest(`/todos/${todo._id}`, { method: "PATCH", body }, token)
        : await apiRequest("/todos", { method: "POST", body }, token);

      onSaved(data.todo);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save todo");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="gap-0 overflow-hidden border-2 border-blue-600 p-0 sm:max-w-md">
        {/* Header */}
        <DialogHeader className="border-b-2 bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-5 text-left">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border-2 border-blue-200 bg-background text-blue-600">
              <ListTodo className="size-5" />
            </div>

            <div>
              <DialogTitle className="text-lg text-blue-900">
                {todo ? "Edit todo" : "New todo"}
              </DialogTitle>

              <DialogDescription>
                {todo
                  ? "Update the details of this todo."
                  : "Add a new task to your board."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 px-6 py-5">
          <div className="space-y-2">
            <Label htmlFor="todo-title">Title</Label>
            <Input
              id="todo-title"
              placeholder="e.g. Call back Ravi about the quote"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="todo-desc">Description (optional)</Label>
            <Textarea
              id="todo-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="todo-status">Status</Label>
              <OptionDropdown
                id="todo-status"
                value={status}
                onChange={setStatus}
                options={STATUS_OPTIONS}
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="todo-priority">Priority</Label>
              <OptionDropdown
                id="todo-priority"
                value={priority}
                onChange={setPriority}
                options={PRIORITY_OPTIONS}
                disabled={saving}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="todo-due">Due date (optional)</Label>

            <div className="flex gap-2">
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger
                  id="todo-due"
                  disabled={saving}
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        "w-full justify-start font-normal",
                        !dueDate && "text-muted-foreground"
                      )}
                    />
                  }
                >
                  <CalendarDays className="mr-2 size-4" />
                  {dueDate
                    ? fromDateString(dueDate).toLocaleDateString()
                    : "Pick a date"}
                </PopoverTrigger>

                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dueDate ? fromDateString(dueDate) : undefined}
                    defaultMonth={dueDate ? fromDateString(dueDate) : undefined}
                    onSelect={(date) => {
                      setDueDate(date ? toDateString(date) : "");
                      setCalendarOpen(false);
                    }}
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>

              {dueDate && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setDueDate("")}
                  disabled={saving}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="border-t-2 bg-muted/40 px-6 py-4 sm:justify-end">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button onClick={handleSave} disabled={saving || !title.trim()}>
            {saving ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <Plus className="mr-2 size-4" />
            )}
            {todo ? "Save changes" : "Add todo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}