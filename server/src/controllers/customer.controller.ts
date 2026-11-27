import { Response } from "express";
import mongoose from "mongoose";

import Customer from "../models/Customer.js";
import User from "../models/User.js";
import { sendOfferEmail } from "../services/offer.service.js";
import { buildOfferEmail } from "../templates/offerEmail.template.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

const MAX_RECIPIENTS = 500;

export const getAllCustomers = async (req: AuthRequest, res: Response) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 5));

    const skip = (page - 1) * limit;

    const search = String(req.query.search || "").trim();

    const filter: any = {};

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

    const [customers, totalCustomers] = await Promise.all([
      Customer.find(filter)
        .populate("createdBy", "name email")
        .populate("lead", "status source")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Customer.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Customers fetched successfully",
      customers,
      pagination: {
        totalCustomers,
        currentPage: page,
        totalPages: Math.ceil(totalCustomers / limit),
        limit,
        hasNextPage: page * limit < totalCustomers,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Fetch customers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
    });
  }
};

export const getSalesTeam = async (_req: AuthRequest, res: Response) => {
  try {
    const users = await User.find({ role: "SALES" })
      .select("name email")
      .sort({ name: 1 });

    return res.status(200).json({ success: true, users });
  } catch (error) {
    console.error("Fetch sales team error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch sales team",
    });
  }
};

export const sendCustomerEmail = async (req: AuthRequest, res: Response) => {
  try {
    const {
      sendToAll,
      customerIds,
      search,
      cc,
      subject,
      message,
    }: {
      sendToAll?: boolean;
      customerIds?: string[];
      search?: string;
      cc?: string[];
      subject?: string;
      message?: string;
    } = req.body;

    if (!subject?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Subject and message are required",
      });
    }

    const filter: any = {};

    if (sendToAll) {
      const term = String(search || "").trim();

      if (term) {
        filter.$or = [
          { name: { $regex: term, $options: "i" } },
          { email: { $regex: term, $options: "i" } },
          { company: { $regex: term, $options: "i" } },
        ];
      }
    } else {
      const ids = (Array.isArray(customerIds) ? customerIds : []).filter((id) =>
        mongoose.isValidObjectId(id)
      );

      if (ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No customers selected",
        });
      }

      filter._id = { $in: ids };
    }

    const customers = await Customer.find(filter).select("name email");

    if (customers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No customers found to email",
      });
    }

    if (customers.length > MAX_RECIPIENTS) {
      return res.status(400).json({
        success: false,
        message: `Too many recipients (${customers.length}). Limit is ${MAX_RECIPIENTS} per send.`,
      });
    }

    const requestedCc = new Set(
      (Array.isArray(cc) ? cc : []).map((e) => String(e).trim().toLowerCase())
    );

    const salesMembers = await User.find({ role: "SALES" }).select("email");

    const ccList = salesMembers
      .map((u: any) => u.email as string)
      .filter((email) => requestedCc.has(email.toLowerCase()));

    let sent = 0;
    let failed = 0;

    for (const customer of customers) {
      const personalised = message.split("{{name}}").join(customer.name);

      try {
        const html = buildOfferEmail({
          customerName: customer.name,
          title: subject.trim(),
          message: personalised,
        });

        await sendOfferEmail(customer.email, subject.trim(), html, ccList);

        sent++;
      } catch (mailError) {
        failed++;
        console.error(`Email to ${customer.email} failed:`, mailError);
      }
    }

    if (sent === 0) {
      return res.status(502).json({
        success: false,
        message: "Emails could not be sent. Check the mail server settings.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Email sent to ${sent} customer(s)${
        failed ? `, ${failed} failed` : ""
      }.`,
      sent,
      failed,
    });
  } catch (error) {
    console.error("Send customer email error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send email",
    });
  }
};