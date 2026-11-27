import mongoose, { Schema, Document } from "mongoose";

export type FollowUpStatus = "Pending" | "Completed";

export interface IFollowUp extends Document {
  lead: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  status: FollowUpStatus;
  completedAt?: Date;
}

const followUpSchema = new Schema<IFollowUp>(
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

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending",
    },

    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const FollowUp = mongoose.model<IFollowUp>(
  "FollowUp",
  followUpSchema
);

export default FollowUp;