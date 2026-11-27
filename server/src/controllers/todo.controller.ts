import { Response } from "express";
import mongoose from "mongoose";

import Todo, { TODO_PRIORITIES, TODO_STATUSES } from "../models/Todo.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

const isSales = (req: AuthRequest) => req.user?.role === "SALES";

export const getTodos = async (req: AuthRequest, res: Response) => {
  try {
    const filter: any = {};

    if (isSales(req)) {
      filter.owner = req.user!.id;
    } else if (
      req.query.owner &&
      mongoose.isValidObjectId(String(req.query.owner))
    ) {
      filter.owner = String(req.query.owner);
    }

    const todos = await Todo.find(filter)
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, todos });
  } catch (error) {
    console.error("Fetch todos error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch todos" });
  }
};

export const createTodo = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    if (!String(title || "").trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Title is required" });
    }

    if (status && !TODO_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    if (priority && !TODO_PRIORITIES.includes(priority)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid priority" });
    }

    const todo = await Todo.create({
      title: String(title).trim(),
      description: description ? String(description).trim() : undefined,
      status: status || "TODO",
      priority: priority || "MEDIUM",
      dueDate: dueDate ? new Date(dueDate) : null,
      owner: req.user!.id,
    });

    await todo.populate("owner", "name email");

    return res.status(201).json({ success: true, todo });
  } catch (error) {
    console.error("Create todo error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to create todo" });
  }
};

export const updateTodo = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid todo id" });
    }

    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({ success: false, message: "Todo not found" });
    }

    if (isSales(req) && String(todo.owner) !== String(req.user!.id)) {
      return res.status(403).json({ success: false, message: "Not allowed" });
    }

    const { title, description, status, priority, dueDate } = req.body;

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res
          .status(400)
          .json({ success: false, message: "Title cannot be empty" });
      }
      todo.title = String(title).trim();
    }

    if (description !== undefined) {
      todo.description = String(description).trim();
    }

    if (status !== undefined) {
      if (!TODO_STATUSES.includes(status)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid status" });
      }
      todo.status = status;
    }

    if (priority !== undefined) {
      if (!TODO_PRIORITIES.includes(priority)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid priority" });
      }
      todo.priority = priority;
    }

    if (dueDate !== undefined) {
      todo.dueDate = dueDate ? new Date(dueDate) : null;
    }

    await todo.save();
    await todo.populate("owner", "name email");

    return res.status(200).json({ success: true, todo });
  } catch (error) {
    console.error("Update todo error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to update todo" });
  }
};

export const deleteTodo = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid todo id" });
    }

    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({ success: false, message: "Todo not found" });
    }

    if (isSales(req) && String(todo.owner) !== String(req.user!.id)) {
      return res.status(403).json({ success: false, message: "Not allowed" });
    }

    await todo.deleteOne();

    return res.status(200).json({ success: true, message: "Todo deleted" });
  } catch (error) {
    console.error("Delete todo error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to delete todo" });
  }
};