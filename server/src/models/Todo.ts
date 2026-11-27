import mongoose, { Schema, Document, Types } from "mongoose";

export const TODO_STATUSES = ["TODO", "IN_PROGRESS", "DONE"] as const;
export const TODO_PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;

export type TodoStatus = (typeof TODO_STATUSES)[number];
export type TodoPriority = (typeof TODO_PRIORITIES)[number];

export interface ITodo extends Document {
  title: string;
  description?: string;
  status: TodoStatus;
  priority: TodoPriority;
  dueDate?: Date | null;
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const todoSchema = new Schema<ITodo>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 2000 },
    status: { type: String, enum: TODO_STATUSES, default: "TODO" },
    priority: { type: String, enum: TODO_PRIORITIES, default: "MEDIUM" },
    dueDate: { type: Date, default: null },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model<ITodo>("Todo", todoSchema);