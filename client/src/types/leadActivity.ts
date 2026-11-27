
export type ActivityType =
  | "Call"
  | "Email"
  | "Meeting"
  | "Note";

export interface LeadActivity {
  _id: string;
  lead: string;
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  type: ActivityType;
  description: string;
  activityDate: string;
  createdAt: string;
  updatedAt: string;
}
