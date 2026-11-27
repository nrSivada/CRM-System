import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import { sendEmail } from "../services/email.service.js";
import { createSalesSchema, changePasswordSchema, updateSalesStatusSchema, } from "../validators/user.validator.js";
export const createSalesUser = async (req, res) => {
    try {
        const validation = createSalesSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten(),
                issues: validation.error.issues,
            });
        }
        const { name, email, password } = validation.data;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already exists",
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const salesUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "SALES",
        });
        try {
            await sendEmail(salesUser.email, "Welcome to CRM System", `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Welcome to CRM System!</h2>
            <p>Hello ${salesUser.name},</p>
            <p>Your Sales team account has been created successfully.</p>
            <p>You can now log in using your registered email address
            and the password provided by your administrator.</p>
            <p>If you have any questions, please contact your Super Admin.</p>
            <p>Regards,<br />CRM Team</p>
          </div>
        `);
        }
        catch (emailError) {
            console.error("Welcome email could not be sent:", emailError);
        }
        return res.status(201).json({
            success: true,
            message: "Sales team account created successfully",
            user: {
                id: salesUser._id,
                name: salesUser.name,
                email: salesUser.email,
                role: salesUser.role,
            },
        });
    }
    catch (error) {
        console.error("Create Sales User Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
export const getAllSalesUsers = async (req, res) => {
    try {
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.max(Number(req.query.limit) || 5, 1);
        const search = String(req.query.search || "").trim();
        const skip = (page - 1) * limit;
        const filter = {
            role: "SALES",
        };
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
            ];
        }
        const [users, totalUsers] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            User.countDocuments(filter),
        ]);
        const totalPages = Math.ceil(totalUsers / limit);
        return res.status(200).json({
            success: true,
            message: "Sales team members fetched successfully",
            users,
            pagination: {
                totalUsers,
                currentPage: page,
                totalPages,
                limit,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
        });
    }
    catch (error) {
        console.error("Get Sales Users Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch Sales team members",
        });
    }
};
export const changeSalesPassword = async (req, res) => {
    try {
        const validation = changePasswordSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const { password } = validation.data;
        const { id } = req.params;
        const salesUser = await User.findOne({
            _id: id,
            role: "SALES",
        });
        if (!salesUser) {
            return res.status(404).json({
                success: false,
                message: "Sales user not found",
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        salesUser.password = hashedPassword;
        await salesUser.save();
        return res.status(200).json({
            success: true,
            message: "Sales password changed successfully",
        });
    }
    catch (error) {
        console.error("Change Password Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
export const updateSalesStatus = async (req, res) => {
    try {
        const validation = updateSalesStatusSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const { isBlocked } = validation.data;
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }
        const salesUser = await User.findOne({
            _id: id,
            role: "SALES",
        });
        if (!salesUser) {
            return res.status(404).json({
                success: false,
                message: "Sales user not found",
            });
        }
        salesUser.isBlocked = isBlocked;
        await salesUser.save();
        return res.status(200).json({
            success: true,
            message: isBlocked
                ? "Sales user blocked successfully"
                : "Sales user unblocked successfully",
            user: {
                id: salesUser._id,
                name: salesUser.name,
                email: salesUser.email,
                isBlocked: salesUser.isBlocked,
            },
        });
    }
    catch (error) {
        console.error("Update Sales Status Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
