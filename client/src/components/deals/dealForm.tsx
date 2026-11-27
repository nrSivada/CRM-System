"use client";

import { useState, type FormEvent } from "react";

interface DealFormProps {
  onSubmit: (data: { title: string; value: number }) => Promise<void>;
  loading?: boolean;
}

export default function DealForm({
  onSubmit,
  loading = false,
}: DealFormProps) {
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const numericValue = Number(value);

    if (!title.trim() || !numericValue || numericValue <= 0) {
      return;
    }

    await onSubmit({
      title: title.trim(),
      value: numericValue,
    });

    setTitle("");
    setValue("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="dealTitle" className="text-sm font-medium">
            Deal Title
          </label>

          <input
            id="dealTitle"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Website redesign"
            maxLength={100}
            required
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="dealValue" className="text-sm font-medium">
            Value (₹)
          </label>

          <input
            id="dealValue"
            type="number"
            min="1"
            step="any"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="50000"
            required
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !title.trim() || !Number(value)}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Saving..." : "Add Deal"}
      </button>
    </form>
  );
}