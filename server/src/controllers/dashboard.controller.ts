import type { Response } from "express";
import mongoose from "mongoose";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import Lead from "../models/Lead.js";
import Customer from "../models/Customer.js";
import User from "../models/User.js";

const WEEKS = 8;
const DAY_MS = 24 * 60 * 60 * 1000;

export const getDashboardStats = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const isSales = req.user?.role === "SALES";

    let userId: mongoose.Types.ObjectId | null = null;

    if (isSales) {
      if (req.user?.id) {
        userId = new mongoose.Types.ObjectId(req.user.id);
      }
    } else {
      const salesUserId = req.query.salesUserId;

      if (typeof salesUserId === "string" && salesUserId !== "all") {
        if (!mongoose.Types.ObjectId.isValid(salesUserId)) {
          return res.status(400).json({
            success: false,
            message: "Invalid sales user id",
          });
        }

        userId = new mongoose.Types.ObjectId(salesUserId);
      }
    }

    const leadFilter = {
      ...(userId ? { createdBy: userId } : {}),
      isDeleted: { $ne: true },
    };

    const customerFilter = userId ? { createdBy: userId } : {};

    const now = new Date();
    const startOfThisWeek = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - ((now.getUTCDay() + 6) % 7)
      )
    );

    const startDate = new Date(
      startOfThisWeek.getTime() - (WEEKS - 1) * 7 * DAY_MS
    );

    const [
      totalLeads,
      qualifiedLeads,
      convertedLeads,
      totalCustomers,
      leadsByStatus,
      leadsBySource,
      weeklyLeads,
      totalSalesUsers,
    ] = await Promise.all([
      Lead.countDocuments(leadFilter),

      Lead.countDocuments({ ...leadFilter, status: "Qualified" }),

      Lead.countDocuments({ ...leadFilter, status: "Converted" }),

      Customer.countDocuments(customerFilter),

      Lead.aggregate([
        {
          $match: leadFilter,
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
      ]),

      Lead.aggregate([
        {
          $match: leadFilter,
        },
        {
          $group: {
            _id: "$source",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
      ]),

      Lead.aggregate([
        {
          $match: {
            ...leadFilter,
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              $dateTrunc: {
                date: "$createdAt",
                unit: "week",
                startOfWeek: "monday",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),

      isSales
        ? Promise.resolve(0)
        : User.countDocuments({
            role: "SALES",
          }),
    ]);

    const formattedLeadsByStatus = leadsByStatus.map((item) => ({
      name: item._id,
      count: item.count,
    }));

    const formattedLeadsBySource = leadsBySource.map((item) => ({
      name: item._id,
      count: item.count,
    }));

    const formattedLeadsByWeek = Array.from({ length: WEEKS }, (_, index) => {
      const weekStart = new Date(startDate.getTime() + index * 7 * DAY_MS);

      const found = weeklyLeads.find(
        (item) => new Date(item._id).getTime() === weekStart.getTime()
      );

      return {
        name: weekStart.toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        }), 
        count: found ? found.count : 0,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",

      stats: {
        totalSalesUsers,
        totalLeads,
        qualifiedLeads,
        convertedLeads,
        totalCustomers,

        leadsByStatus: formattedLeadsByStatus,
        leadsBySource: formattedLeadsBySource,
        leadsByWeek: formattedLeadsByWeek,
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
    });
  }
};