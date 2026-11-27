import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import Customer from "../models/Customer.js";
import { createLeadSchema, updateLeadStatusSchema, updateLeadSchema } from "../validators/lead.validator.js";
export const createLead = async (req, res) => {
    try {
        const validation = createLeadSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }
        const lead = await Lead.create({
            ...validation.data,
            createdBy: userId,
        });
        return res.status(201).json({
            success: true,
            message: "Lead created successfully",
            lead,
        });
    }
    catch (error) {
        console.error("Create lead error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create lead",
        });
    }
};
export const getAllLeads = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 5));
        const skip = (page - 1) * limit;
        const search = String(req.query.search || "").trim();
        const filter = {
            isDeleted: { $ne: true },
        };
        filter.isDeleted = { $ne: true };
        if (req.user?.role === "SALES") {
            filter.createdBy = req.user.id;
        }
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { company: { $regex: search, $options: "i" } },
            ];
        }
        const [leads, totalLeads] = await Promise.all([
            Lead.find(filter)
                .populate("createdBy", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Lead.countDocuments(filter),
        ]);
        return res.status(200).json({
            success: true,
            message: "Leads fetched successfully",
            leads,
            pagination: {
                totalLeads,
                currentPage: page,
                totalPages: Math.ceil(totalLeads / limit),
                limit,
                hasNextPage: page * limit < totalLeads,
                hasPreviousPage: page > 1,
            },
        });
    }
    catch (error) {
        console.error("Fetch leads error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch leads",
        });
    }
};
export const convertLeadToCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead ID",
            });
        }
        const lead = await Lead.findById(id);
        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found",
            });
        }
        if (req.user?.role === "SALES" &&
            lead.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot convert another user's lead",
            });
        }
        if (lead.status !== "Qualified") {
            return res.status(400).json({
                success: false,
                message: "Only Qualified leads can be converted",
            });
        }
        const existingCustomer = await Customer.findOne({
            lead: lead._id,
        });
        if (existingCustomer) {
            return res.status(409).json({
                success: false,
                message: "This lead has already been converted",
            });
        }
        const customer = await Customer.create({
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            company: lead.company,
            source: lead.source,
            lead: lead._id,
            createdBy: lead.createdBy,
        });
        lead.status = "Converted";
        await lead.save();
        return res.status(201).json({
            success: true,
            message: "Lead converted into customer successfully",
            customer,
        });
    }
    catch (error) {
        console.error("Lead conversion error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to convert lead",
        });
    }
};
export const updateLeadStatus = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead ID",
            });
        }
        const validation = updateLeadStatusSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const lead = await Lead.findById(id);
        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found",
            });
        }
        if (req.user?.role === "SALES" &&
            lead.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot update another user's lead",
            });
        }
        if (lead.status === "Converted") {
            return res.status(400).json({
                success: false,
                message: "Converted leads cannot be updated",
            });
        }
        lead.status = validation.data.status;
        await lead.save();
        return res.status(200).json({
            success: true,
            message: "Lead status updated successfully",
            lead,
        });
    }
    catch (error) {
        console.error("Update lead status error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update lead status",
        });
    }
};
export const updateLead = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead ID",
            });
        }
        const validation = updateLeadSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })),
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
        if (req.user?.role === "SALES" &&
            lead.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot edit another user's lead",
            });
        }
        if (lead.status === "Converted") {
            return res.status(400).json({
                success: false,
                message: "Converted leads cannot be edited",
            });
        }
        lead.name = validation.data.name;
        lead.email = validation.data.email;
        lead.phone = validation.data.phone;
        lead.company = validation.data.company;
        lead.source = validation.data.source;
        await lead.save();
        return res.status(200).json({
            success: true,
            message: "Lead updated successfully",
            lead,
        });
    }
    catch (error) {
        console.error("Update lead error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update lead",
        });
    }
};
export const deleteLead = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead ID",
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
        if (req.user?.role === "SALES" &&
            lead.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete another user's lead",
            });
        }
        if (lead.status === "Converted") {
            return res.status(400).json({
                success: false,
                message: "Converted leads cannot be deleted",
            });
        }
        lead.isDeleted = true;
        await lead.save();
        return res.status(200).json({
            success: true,
            message: "Lead deleted successfully",
        });
    }
    catch (error) {
        console.error("Delete lead error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete lead",
        });
    }
};
