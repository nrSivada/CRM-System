import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import LeadActivity from "../models/LeadActivity.js";
import { createLeadActivitySchema } from "../validators/leadActivity.validator.js";
export const createLeadActivity = async (req, res) => {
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
        // Find the lead in MongoDB
        const lead = await Lead.findOne({
            _id: id,
            isDeleted: { $ne: true },
        });
        // Check whether the lead exists
        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found",
            });
        }
        // Sales users can add activities only to their own leads
        if (req.user.role === "SALES" &&
            lead.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to access this lead",
            });
        }
        // Validate the request body
        const validation = createLeadActivitySchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.issues,
            });
        }
        // Create the activity in MongoDB
        const activity = await LeadActivity.create({
            lead: lead._id,
            createdBy: req.user.id,
            type: validation.data.type,
            description: validation.data.description,
            activityDate: validation.data.activityDate,
        });
        // Send the successful response
        return res.status(201).json({
            success: true,
            message: "Lead activity created successfully",
            data: activity,
        });
    }
    catch (error) {
        console.error("Create Lead Activity Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
export const getLeadActivities = async (req, res) => {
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
        const activities = await LeadActivity.find({
            lead: lead._id,
        })
            .populate("createdBy", "name email")
            .sort({
            activityDate: -1,
            createdAt: -1,
        });
        return res.status(200).json({
            success: true,
            count: activities.length,
            data: activities,
        });
    }
    catch (error) {
        console.error("Get Lead Activities Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
