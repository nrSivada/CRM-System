"use client";

import { useState, type FormEvent } from "react";

import {
  Phone,
  Mail,
  Users,
  StickyNote,
  Loader2,
  Plus,
  Check,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import type { ActivityType } from "@/types/leadActivity";

const MAX_LENGTH = 1000;

const activityTypes: {
  value: ActivityType;
  icon: LucideIcon;
  hint: string;
  placeholder: string;
}[] = [
  {
    value: "Call",
    icon: Phone,
    hint: "Phone conversation",
    placeholder: "What was discussed on the call? Any next steps?",
  },
  {
    value: "Email",
    icon: Mail,
    hint: "Sent or received",
    placeholder: "Summarize the email you sent or received...",
  },
  {
    value: "Meeting",
    icon: Users,
    hint: "In person or online",
    placeholder: "Who attended and what was decided?",
  },
  {
    value: "Note",
    icon: StickyNote,
    hint: "Internal remark",
    placeholder: "Write a note about this lead...",
  },
];

interface LeadActivityDialogProps {
  onSubmit: (data: {
    type: ActivityType;
    description: string;
  }) => Promise<void>;

  loading?: boolean;
}

export default function LeadActivityDialog({
  onSubmit,
  loading = false,
}: LeadActivityDialogProps) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<ActivityType>("Call");
  const [description, setDescription] = useState("");

  const selected =
    activityTypes.find((item) => item.value === type) ?? activityTypes[0];
  const SelectedIcon = selected.icon;
  const remaining = MAX_LENGTH - description.length;

  const resetForm = () => {
    setType("Call");
    setDescription("");
  };

  const handleOpenChange = (next: boolean) => {
    // Don't allow closing while a save is in progress
    if (loading && !next) return;

    setOpen(next);

    if (!next) resetForm();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!description.trim()) return;

    try {
      await onSubmit({
        type,
        description: description.trim(),
      });

      setOpen(false);
      resetForm();
    } catch {
      // Keep the dialog open so the text isn't lost if saving fails
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Button type="button" onClick={() => setOpen(true)}>
        <Plus className="mr-2 size-4" />
        Log Activity
      </Button>

      <DialogContent className="gap-0 overflow-hidden border-2 p-0 sm:max-w-lg">
        {/* Header */}
        <DialogHeader className="border-b-2 bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-5 text-left">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border-2 border-blue-200 bg-background text-blue-600">
              <SelectedIcon className="size-5" />
            </div>

            <div>
              <DialogTitle className="text-lg text-blue-900">
                Log Activity
              </DialogTitle>

              <DialogDescription>
                Choose a type and describe what happened.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-5">
            {/* Activity type */}
            <fieldset className="space-y-2">
              <Label asChild>
                <legend>Activity type</legend>
              </Label>

              <div
                role="radiogroup"
                aria-label="Activity type"
                className="grid grid-cols-2 gap-3"
              >
                {activityTypes.map(({ value, icon: Icon, hint }) => {
                  const active = type === value;

                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setType(value)}
                      disabled={loading}
                      className={cn(
                        "relative flex flex-col items-start gap-1 rounded-lg border-2 p-3 text-left transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        active
                          ? "border-blue-600 bg-blue-50 text-blue-900"
                          : "border-border bg-background text-muted-foreground hover:border-blue-300 hover:bg-blue-50/50"
                      )}
                    >
                      {active && (
                        <span className="absolute right-2 top-2 flex size-4 items-center justify-center rounded-full bg-blue-600 text-white">
                          <Check className="size-3" />
                        </span>
                      )}

                      <Icon
                        className={cn(
                          "size-5",
                          active ? "text-blue-600" : "text-muted-foreground"
                        )}
                      />

                      <span className="text-sm font-semibold">{value}</span>

                      <span className="text-xs font-normal text-muted-foreground">
                        {hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="activityDescription">Description</Label>

              <div className="overflow-hidden rounded-lg border-2 border-border transition-colors focus-within:border-blue-500">
                <Textarea
                  id="activityDescription"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={selected?.placeholder}
                  rows={4}
                  maxLength={MAX_LENGTH}
                  required
                  disabled={loading}
                  className="resize-none rounded-none border-0 bg-background shadow-none focus-visible:ring-0"
                />

                <div className="flex items-center justify-between border-t-2 border-dashed border-border bg-muted/40 px-3 py-1.5">
                  <span className="text-xs text-muted-foreground">
                    Logging as {type.toLowerCase()}
                  </span>

                  <span
                    className={cn(
                      "text-xs tabular-nums text-muted-foreground",
                      remaining <= 50 && "font-medium text-destructive"
                    )}
                  >
                    {description.length} / {MAX_LENGTH}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="border-t-2 bg-muted/40 px-6 py-4 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={loading || !description.trim()}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus className="mr-2 size-4" />
                  Add {type}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}