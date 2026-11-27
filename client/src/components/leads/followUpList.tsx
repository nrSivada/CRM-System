"use client";

import {  CalendarClock,  CheckCircle,  Clock,} from "lucide-react";

import type { FollowUp } from "@/types/followUp";

interface FollowUpListProps {
  followUps: FollowUp[];
  loading?: boolean;
  onComplete: (followUpId: string) => Promise<void>;
  completingId?: string | null;
}

export default function FollowUpList({
  followUps,
  loading = false,
  onComplete,
  completingId = null,
}: FollowUpListProps) {
  if (loading) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        Loading reminders...
      </div>
    );
  }

  if (followUps.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <CalendarClock className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />

        <p className="font-medium">No reminders yet</p>

        <p className="mt-1 text-sm text-muted-foreground">
          Your scheduled follow-ups will appear here.
        </p>
      </div>
    );
  }

  const pendingFollowUps = followUps.filter(
    (followUp) => followUp.status === "Pending"
  );

  const completedFollowUps = followUps.filter(
    (followUp) => followUp.status === "Completed"
  );

  const renderFollowUp = (followUp: FollowUp) => {
    const isCompleting = completingId === followUp._id;

    return (
      <div
        key={followUp._id}
        className="rounded-lg border p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-medium">
                {followUp.title}
              </h4>

              <span className="rounded-full bg-muted px-2 py-1 text-xs">
                {followUp.status}
              </span>
            </div>

            {followUp.description && (
              <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                {followUp.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {followUp.status === "Completed" ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <Clock className="h-4 w-4" />
              )}

              <span>
                Sent on: {new Date(followUp.createdAt).toLocaleString()}
              </span>
            </div>

            {followUp.status === "Completed" &&
              followUp.completedAt && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Completed on:{" "}
                  {new Date(
                    followUp.completedAt
                  ).toLocaleString()}
                </p>
              )}

            <p className="mt-2 text-xs text-muted-foreground">
              Created by {followUp.createdBy?.name || "Unknown user"}
            </p>
          </div>

          {followUp.status === "Pending" && (
            <button
              type="button"
              onClick={() => onComplete(followUp._id)}
              disabled={isCompleting}
              className="shrink-0 rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCompleting ? "Completing..." : "Mark Completed"}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="font-medium">
          Pending Reminders ({pendingFollowUps.length})
        </h3>

        {pendingFollowUps.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No pending reminders.
          </p>
        ) : (
          pendingFollowUps.map(renderFollowUp)
        )}
      </section>

      <section className="space-y-3">
        <h3 className="font-medium">
          Completed Reminders ({completedFollowUps.length})
        </h3>

        {completedFollowUps.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No completed reminders.
          </p>
        ) : (
          completedFollowUps.map(renderFollowUp)
        )}
      </section>
    </div>
  );
}