export type FollowUpStatus = "Pending" | "Completed";

export interface FollowUp {
  _id: string;

  lead: string;

  createdBy: {
    _id: string;
    name: string;
    email: string;
  };

  title: string;

  description?: string;

  status: FollowUpStatus;

  completedAt?: string | null;

  createdAt: string;

  updatedAt: string;
}