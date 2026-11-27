import type { Response } from "express";

import User from "../models/User.js";
import Lead from "../models/Lead.js";
import Deal from "../models/Deal.js";

import type { AuthRequest } from "../middleware/auth.middleware.js";

const parseDate = (value: unknown) => {
  if (typeof value !== "string" || !value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

export const getSalesPerformance = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const from = parseDate(req.query.from);
    const to = parseDate(req.query.to);

    if (to) {
      to.setUTCHours(23, 59, 59, 999);
    }

    const range: { $gte?: Date; $lte?: Date } = {};

    if (from) range.$gte = from;
    if (to) range.$lte = to;

    const hasRange = Object.keys(range).length > 0;

    const leadMatch: Record<string, unknown> = {
      isDeleted: { $ne: true },
    };

    if (hasRange) leadMatch.createdAt = range;

    const dealMatch: Record<string, unknown> = {
      stage: { $in: ["Won", "Lost"] },
    };

    if (hasRange) dealMatch.closedAt = range;

    const [salesUsers, leadStats, dealStats] = await Promise.all([
      User.find({ role: "SALES" }).select("name email isBlocked"),

      Lead.aggregate([
        { $match: leadMatch },
        {
          $group: {
            _id: "$createdBy",
            total: { $sum: 1 },
            converted: {
              $sum: {
                $cond: [{ $eq: ["$status", "Converted"] }, 1, 0],
              },
            },
          },
        },
      ]),

      Deal.aggregate([
        { $match: dealMatch },
        {
          $group: {
            _id: { user: "$createdBy", stage: "$stage" },
            count: { $sum: 1 },
            value: { $sum: "$value" },
          },
        },
      ]),
    ]);

    const report = salesUsers
      .map((user) => {
        const userId = user._id.toString();

        const leads = leadStats.find(
          (item) => item._id.toString() === userId
        );

        const won = dealStats.find(
          (item) =>
            item._id.user.toString() === userId &&
            item._id.stage === "Won"
        );

        const lost = dealStats.find(
          (item) =>
            item._id.user.toString() === userId &&
            item._id.stage === "Lost"
        );

        const leadsHandled = leads?.total ?? 0;
        const converted = leads?.converted ?? 0;

        return {
          userId,
          name: user.name,
          email: user.email,
          isBlocked: user.isBlocked,
          leadsHandled,
          converted,
          conversionRate:
            leadsHandled > 0
              ? Math.round((converted / leadsHandled) * 1000) / 10
              : 0,
          dealsWon: won?.count ?? 0,
          dealsLost: lost?.count ?? 0,
          revenueWon: won?.value ?? 0,
        };
      })
      .sort((a, b) => b.revenueWon - a.revenueWon);

    return res.status(200).json({
      success: true,
      message: "Sales performance fetched successfully",
      data: report,
    });
  } catch (error) {
    console.error("Sales performance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch sales performance",
    });
  }
};