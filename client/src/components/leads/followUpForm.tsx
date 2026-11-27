"use client";

import { useState, type FormEvent } from "react";

interface FollowUpFormProps {
  onSubmit: (data: {
    title: string;
    description: string;
  }) => Promise<void>;

  loading?: boolean;
}

export default function FollowUpForm({
  onSubmit,
  loading = false,
}: FollowUpFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    await onSubmit({
      title: title.trim(),
      description: description.trim(),
    });

    setTitle("");
    setDescription("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="followUpTitle" className="text-sm font-medium">
          Reminder Title
        </label>

        <input
          id="followUpTitle"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Follow up about pricing"
          maxLength={100}
          required
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="followUpDescription"
          className="text-sm font-medium"
        >
          Description
        </label>

        <textarea
          id="followUpDescription"
          value={description}
          onChange={(event) =>
            setDescription(event.target.value)
          }
          placeholder="Add follow-up details..."
          rows={3}
          maxLength={500}
          className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !title.trim()}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Sending..." : "Send Reminder"}
      </button>
    </form>
  );
}