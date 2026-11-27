import mongoose, { Schema, Document } from "mongoose";

export interface ICustomer extends Document {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  source: string;
  lead: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
}

const customerSchema = new Schema<ICustomer>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    company: {
      type: String,
      trim: true,
    },

    source: {
      type: String,
      required: true,
    },

    lead: {
      type: Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      unique: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const Customer = mongoose.model<ICustomer>(
  "Customer",
  customerSchema
);

export default Customer;