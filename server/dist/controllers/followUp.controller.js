import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import FollowUp from "../models/FollowUp.js";
import { createFollowUpSchema } from "../validators/followUp.validator.js";
export const createFollowUp = async (req, res) => {
    try {
        // Get the lead ID from the URL
        const id = req.params.id;
        // Validate the lead ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead ID",
            });
        }
        // Check authentication
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }
        // Find the lead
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
        // Check whether the Sales user owns this lead
        if (req.user.role === "SALES" &&
            lead.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to access this lead",
            });
        }
        // Validate reminder information
        const validation = createFollowUpSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.issues,
            });
        }
        // Create the reminder
        const followUp = await FollowUp.create({
            lead: lead._id,
            createdBy: req.user.id,
            title: validation.data.title,
            description: validation.data.description,
            dueAt: validation.data.dueAt,
        });
        return res.status(201).json({
            success: true,
            message: "Follow-up reminder created successfully",
            data: followUp,
        });
    }
    catch (error) {
        console.error("Create Follow-up Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
export const getLeadFollowUps = async (req, res) => {
    try {
        const id = req.params.id;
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
        if (req.user.role === "SALES" &&
            lead.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to access this lead",
            });
        }
        // Retrieve reminders for this lead
        const followUps = await FollowUp.find({
            lead: lead._id,
        })
            .populate("createdBy", "name email")
            .sort({
            dueAt: 1,
            createdAt: -1,
        });
        return res.status(200).json({
            success: true,
            count: followUps.length,
            data: followUps,
        });
    }
    catch (error) {
        console.error("Get Lead Follow-ups Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
export const completeFollowUp = async (req, res) => {
    try {
        // Get the reminder ID from the URL
        const id = req.params.id;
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
        // Find the reminder
        const followUp = await FollowUp.findById(id);
        if (!followUp) {
            return res.status(404).json({
                success: false,
                message: "Follow-up reminder not found",
            });
        }
        // Find the associated lead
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
        // Check ownership
        if (req.user.role === "SALES" &&
            lead.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to access this reminder",
            });
        }
        // Prevent completing an already completed reminder
        if (followUp.status === "Completed") {
            return res.status(400).json({
                success: false,
                message: "This reminder is already completed",
            });
        }
        // Update reminder status
        followUp.status = "Completed";
        followUp.completedAt = new Date();
        await followUp.save();
        return res.status(200).json({
            success: true,
            message: "Follow-up completed successfully",
            data: followUp,
        });
    }
    catch (error) {
        console.error("Complete Follow-up Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
