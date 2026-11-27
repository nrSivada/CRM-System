
import mongoose, { Schema, Document } from "mongoose";

export type ActivityType =
  | "Call"
  | "Email"
  | "Meeting"
  | "Note";

export interface ILeadActivity extends Document {
  lead: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  type: ActivityType;
  description: string;
  activityDate: Date;
}

const leadActivitySchema = new Schema<ILeadActivity>(
  {
    lead: {
      type: Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["Call", "Email", "Meeting", "Note"],
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    activityDate: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const LeadActivity = mongoose.model<ILeadActivity>(
  "LeadActivity",
  leadActivitySchema
);

export default LeadActivity;
