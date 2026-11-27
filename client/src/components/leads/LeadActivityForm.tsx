"use client";

import { useState, type FormEvent } from "react";

import { ChevronDown } from "lucide-react";

import {  DropdownMenu,  DropdownMenuContent,  DropdownMenuRadioGroup,  DropdownMenuRadioItem,  DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";

import type { ActivityType } from "@/types/leadActivity";

const activityTypes: ActivityType[] = ["Call", "Email", "Meeting", "Note"];

interface LeadActivityFormProps {
  onSubmit: (data: {
    type: ActivityType;
    description: string;
  }) => Promise<void>;

  loading?: boolean;
}

export default function LeadActivityForm({
  onSubmit,
  loading = false,
}: LeadActivityFormProps) {
  const [type, setType] = useState<ActivityType>("Call");
  const [description, setDescription] = useState("");

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!description.trim()) {
      return;
    }

    await onSubmit({
      type,
      description: description.trim(),
    });

    setType("Call");
    setDescription("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="activityType" className="text-sm font-medium">
          Activity Type
        </label>

        <DropdownMenu>
          <DropdownMenuTrigger
            id="activityType"
            type="button"
            className="flex h-9 w-full items-center justify-between rounded-md border bg-background px-3 text-sm"
          >
            {type}
            <ChevronDown className="size-4 opacity-50" />
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-56">
            <DropdownMenuRadioGroup
              value={type}
              onValueChange={(value) => setType(value as ActivityType)}
            >
              {activityTypes.map((item) => (
                <DropdownMenuRadioItem key={item} value={item}>
                  {item}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-2">
        <label htmlFor="activityDescription" className="text-sm font-medium">
          Description
        </label>

        <textarea
          id="activityDescription"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Enter activity details..."
          rows={4}
          maxLength={1000}
          required
          className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm"
        />

        <p className="text-xs text-muted-foreground">
          Maximum 1000 characters.
        </p>
      </div>

      <button
        type="submit"
        disabled={loading || !description.trim()}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Saving..." : "Add Activity"}
      </button>
    </form>
  );
}