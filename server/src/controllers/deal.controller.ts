import type { Response } from "express";
import mongoose from "mongoose";

import Lead from "../models/Lead.js";
import Deal from "../models/Deal.js";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createDealSchema,
  updateDealStageSchema,
} from "../validators/deal.validator.js";

const DEAL_STAGES = ["Proposal", "Negotiation", "Won", "Lost"];

export const createDeal = async (req: AuthRequest, res: Response) => {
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

    if (lead.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to add deals to this lead",
      });
    }

    const validation = createDealSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      });
    }

    const deal = await Deal.create({
      lead: lead._id,
      createdBy: req.user.id,
      title: validation.data.title,
      value: validation.data.value,
    });

    return res.status(201).json({
      success: true,
      message: "Deal created successfully",
      deal,
    });
  } catch (error) {
    console.error("Create deal error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create deal",
    });
  }
};

export const getLeadDeals = async (req: AuthRequest, res: Response) => {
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

    const deals = await Deal.find({ lead: lead._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: deals.length,
      deals,
    });
  } catch (error) {
    console.error("Get lead deals error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch deals",
    });
  }
};

export const getAllDeals = async (req: AuthRequest, res: Response) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 5)
    );

    const skip = (page - 1) * limit;
    const stage = String(req.query.stage || "").trim();

    const filter: Record<string, unknown> = {};

    if (req.user?.role === "SALES") {
      filter.createdBy = req.user.id;
    }

    if (DEAL_STAGES.includes(stage)) {
      filter.stage = stage;
    }

    const [deals, totalDeals] = await Promise.all([
      Deal.find(filter)
        .populate("lead", "name company")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Deal.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Deals fetched successfully",
      deals,
      pagination: {
        totalDeals,
        currentPage: page,
        totalPages: Math.ceil(totalDeals / limit),
        limit,
        hasNextPage: page * limit < totalDeals,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Fetch deals error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch deals",
    });
  }
};

export const updateDealStage = async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deal ID",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const validation = updateDealStageSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      });
    }

    const deal = await Deal.findById(id);

    if (!deal) {
      return res.status(404).json({
        success: false,
        message: "Deal not found",
      });
    }

    if (deal.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot update another user's deal",
      });
    }

    if (deal.stage === "Won" || deal.stage === "Lost") {
      return res.status(400).json({
        success: false,
        message: "Closed deals cannot be updated",
      });
    }

    deal.stage = validation.data.stage;

    if (deal.stage === "Won" || deal.stage === "Lost") {
      deal.closedAt = new Date();
    }

    await deal.save();

    return res.status(200).json({
      success: true,
      message: "Deal stage updated successfully",
      deal,
    });
  } catch (error) {
    console.error("Update deal stage error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update deal stage",
    });
  }
};