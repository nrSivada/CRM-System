import type { Response } from "express";
import mongoose from "mongoose";

import Lead from "../models/Lead.js";
import FollowUp from "../models/FollowUp.js";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import { createFollowUpSchema } from "../validators/followUp.validator.js";

import { sendFollowUpEmail } from "../services/followUpEmail.service.js";

import { buildFollowUpEmail } from "../templates/followUpEmail.template.js";

export const createFollowUp = async (  req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const lead = await Lead.findOne({
      _id: id,
      isDeleted: { $ne: true },
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    if (
      req.user.role === "SALES" &&
      lead.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this lead",
      });
    }

    const validation = createFollowUpSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      });
    }

    try {
      await sendFollowUpEmail(
        lead.email,
        validation.data.title,
        buildFollowUpEmail({
          leadName: lead.name,
          title: validation.data.title,
          description: validation.data.description,
        })
      );
    } catch (mailError) {
      console.error("Follow-up Email Error:", mailError);

      return res.status(502).json({
        success: false,
        message: "Failed to send email to the customer",
      });
    }

    const followUp = await FollowUp.create({
      lead: lead._id,
      createdBy: req.user.id,
      title: validation.data.title,
      description: validation.data.description,
    });

    return res.status(201).json({
      success: true,
      message: "Reminder sent to the customer successfully",
      data: followUp,
    });
  } catch (error) {
    console.error("Create Follow-up Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getLeadFollowUps = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const id = req.params.id as string;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const lead = await Lead.findOne({
      _id: id,
      isDeleted: { $ne: true },
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    if (
      req.user.role === "SALES" &&
      lead.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this lead",
      });
    }

    const followUps = await FollowUp.find({
      lead: lead._id,
    })
      .populate("createdBy", "name email")
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: followUps.length,
      data: followUps,
    });
  } catch (error) {
    console.error("Get Lead Follow-ups Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const completeFollowUp = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const id = req.params.id as string;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid follow-up ID",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const followUp = await FollowUp.findById(id);

    if (!followUp) {
      return res.status(404).json({
        success: false,
        message: "Follow-up reminder not found",
      });
    }

    const lead = await Lead.findOne({
      _id: followUp.lead,
      isDeleted: { $ne: true },
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    if (
      req.user.role === "SALES" &&
      lead.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this reminder",
      });
    }

    if (followUp.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "This reminder is already completed",
      });
    }

    followUp.status = "Completed";
    followUp.completedAt = new Date();

    await followUp.save();

    return res.status(200).json({
      success: true,
      message: "Follow-up completed successfully",
      data: followUp,
    });
  } catch (error) {
    
    console.error("Complete Follow-up Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};