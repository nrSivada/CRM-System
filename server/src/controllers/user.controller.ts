import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User, { type IUser } from "../models/User.js";
import { sendEmail } from "../services/email.service.js";

import {  createSalesSchema,  updateSalesSchema,  changePasswordSchema,updateSalesStatusSchema,} from "../validators/user.validator.js";

export const createSalesUser = async (  req: Request,  res: Response) => {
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
      await sendEmail(
        salesUser.email,
        "Welcome to CRM System",
`
<div style="margin:0; padding:30px 15px; background-color:#f4f5fb; font-family:Arial,sans-serif;">

  <div style="max-width:600px; margin:0 auto; background-color:#ffffff; border-radius:14px; overflow:hidden;">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#312e81,#6366f1); padding:35px 30px; text-align:center;">

      <div style="font-size:32px; margin-bottom:12px;">✦</div>

      <h1 style="color:#ffffff; font-size:26px; margin:0;">
        Welcome to CRM!
      </h1>

      <p style="color:#e0e7ff; font-size:14px; margin:12px 0 0;">
        Your journey with us starts here.
      </p>

    </div>

    <!-- Content -->
    <div style="padding:35px 30px;">

      <h2 style="color:#1e293b; font-size:21px; margin:0 0 18px;">
        Hello ${salesUser.name}! 👋
      </h2>

      <p style="color:#475569; font-size:15px; line-height:1.7;">
        We're excited to welcome you to our Sales team.
        Your CRM account has been successfully created.
      </p>

      <!-- Account Info -->
      <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:20px; margin:25px 0;">

        <p style="color:#64748b; font-size:12px; font-weight:bold; margin:0 0 8px; text-transform:uppercase;">
          Your Account
        </p>

        <p style="color:#334155; font-size:14px; margin:8px 0;">
          <strong>Email:</strong> ${salesUser.email}
        </p>

        <p style="color:#334155; font-size:14px; margin:8px 0;">
          <strong>Role:</strong> Sales Team
        </p>

        <p style="color:#16a34a; font-size:14px; font-weight:bold; margin:8px 0 0;">
          ✓ Account Created Successfully
        </p>

      </div>

      <p style="color:#475569; font-size:15px; line-height:1.7;">
        You can now log in using your registered email address
        and the temporary password provided by your administrator.
      </p>

      <p style="color:#475569; font-size:14px; line-height:1.7;">
        For security, please change your password after your first login.
      </p>

      <p style="color:#475569; font-size:14px; line-height:1.7; margin-top:25px;">
        If you need any assistance, feel free to contact your Super Admin.
      </p>

      <p style="color:#334155; font-size:15px; margin-top:30px;">
        Best Regards,<br/>
        <strong style="color:#4f46e5;">CRM Team</strong>
      </p>

    </div>

    <!-- Footer -->
    <div style="background-color:#f8fafc; padding:20px; text-align:center; border-top:1px solid #e2e8f0;">

      <p style="color:#64748b; font-size:12px; margin:0;">
        © ${new Date().getFullYear()} CRM System. All rights reserved.
      </p>

      <p style="color:#94a3b8; font-size:11px; margin:8px 0 0;">
        This is an automated account notification. Please do not reply.
      </p>

    </div>

  </div>
</div>
`,
      );
    } catch (emailError) {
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
  } catch (error) {
    console.error("Create Sales User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getAllSalesUsers = async (
  req: Request,
  res: Response
) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.max(Number(req.query.limit) || 5, 1);
    const search = String(req.query.search || "").trim();

    const skip = (page - 1) * limit;

    const filter: any = {
      role: "SALES",
      isDeleted: { $ne: true },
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
  } catch (error) {
    console.error("Get Sales Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch Sales team members",
    });
  }
};

export const getSalesUsersList = async (
  req: Request,
  res: Response
) => {
  try {
    const users = await User.find({
      role: "SALES",
      isDeleted: { $ne: true },
    })
      .select("_id name")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get Sales Users List Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch sales users",
    });
  }
};

export const updateSalesUser = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const validation = updateSalesSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { name, email } = validation.data;
    const normalizedEmail = email.toLowerCase();

    const salesUser = await User.findOne({
      _id: id,
      role: "SALES",
      isDeleted: { $ne: true },
    });

    if (!salesUser) {
      return res.status(404).json({
        success: false,
        message: "Sales user not found",
      });
    }

    // Deleted members keep their email reserved, so they are included here
    const emailOwner = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: salesUser._id },
    });

    if (emailOwner) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    salesUser.name = name;
    salesUser.email = normalizedEmail;

    await salesUser.save();

    return res.status(200).json({
      success: true,
      message: "Sales user updated successfully",
      user: {
        id: salesUser._id,
        name: salesUser.name,
        email: salesUser.email,
        isBlocked: salesUser.isBlocked,
      },
    });
  } catch (error) {
    console.error("Update Sales User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const deleteSalesUser = async (
  req: Request,
  res: Response
) => {
  try {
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
      isDeleted: { $ne: true },
    });

    if (!salesUser) {
      return res.status(404).json({
        success: false,
        message: "Sales user not found",
      });
    }

    salesUser.isDeleted = true;

    await salesUser.save();

    return res.status(200).json({
      success: true,
      message: "Sales user deleted successfully",
    });
  } catch (error) {
    console.error("Delete Sales User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const changeSalesPassword = async (
  req: Request,
  res: Response
) => {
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
      isDeleted: { $ne: true },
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
  } catch (error) {
    console.error("Change Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updateSalesStatus = async (
  req: Request,
  res: Response
) => {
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
      isDeleted: { $ne: true },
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
  } catch (error) {
    console.error("Update Sales Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};