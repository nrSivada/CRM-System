import mongoose, { Schema, Document } from "mongoose";

export type DealStage = "Proposal" | "Negotiation" | "Won" | "Lost";

export interface IDeal extends Document {
  lead: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  title: string;
  value: number;
  stage: DealStage;
  closedAt?: Date;
}

const dealSchema = new Schema<IDeal>(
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

    value: {
      type: Number,
      required: true,
      min: 0,
    },

    stage: {
      type: String,
      enum: ["Proposal", "Negotiation", "Won", "Lost"],
      default: "Proposal",
    },

    closedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const Deal = mongoose.model<IDeal>("Deal", dealSchema);

export default Deal;