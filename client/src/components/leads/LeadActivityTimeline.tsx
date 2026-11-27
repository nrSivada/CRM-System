import {  Phone,  Mail,  CalendarDays,  FileText,  Clock,} from "lucide-react";

import type { LeadActivity } from "@/types/leadActivity";

interface LeadActivityTimelineProps {
  activities: LeadActivity[];
  loading?: boolean;
}

const getActivityIcon = (type: LeadActivity["type"]) => {
  switch (type) {
    case "Call":
      return Phone;

    case "Email":
      return Mail;

    case "Meeting":
      return CalendarDays;

    case "Note":
      return FileText;

    default:
      return FileText;
  }
};

export default function LeadActivityTimeline({
  activities,
  loading = false,
}: LeadActivityTimelineProps) {
  if (loading) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        Loading activities...
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <Clock className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />

        <p className="font-medium">No activities yet</p>

        <p className="mt-1 text-sm text-muted-foreground">
          Calls, emails, meetings, and notes will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {activities.map((activity, index) => {
        const Icon = getActivityIcon(activity.type);

        return (
          <div key={activity._id} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border bg-background">
                <Icon className="h-5 w-5 text-muted-foreground" />
              </div>

              {index !== activities.length - 1 && (
                <div className="mt-2 w-px flex-1 bg-border" />
              )}
            </div>

            <div className="min-w-0 flex-1 pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">{activity.type}</h3>

                <span className="text-xs text-muted-foreground">
                  {new Date(activity.activityDate).toLocaleString()}
                </span>
              </div>

              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                {activity.description}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Recorded by {activity.createdBy?.name || "Unknown user"}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}