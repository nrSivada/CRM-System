import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import Customer from "../models/Customer.js";
import User from "../models/User.js";
export const getDashboardStats = async (req, res) => {
    try {
        const isSales = req.user?.role === "SALES";
        // Convert Sales user ID into MongoDB ObjectId
        const userId = isSales && req.user?.id
            ? new mongoose.Types.ObjectId(req.user.id)
            : null;
        // Common filter for Sales and Admin
        const filter = userId
            ? { createdBy: userId }
            : {};
        const [totalLeads, qualifiedLeads, convertedLeads, totalCustomers, leadsByStatus, leadsBySource, totalSalesUsers,] = await Promise.all([
            Lead.countDocuments(filter),
            Lead.countDocuments({
                ...filter,
                status: "Qualified",
            }),
            Lead.countDocuments({
                ...filter,
                status: "Converted",
            }),
            Customer.countDocuments(filter),
            // Leads grouped by status
            Lead.aggregate([
                {
                    $match: filter,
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
            // Leads grouped by source
            Lead.aggregate([
                {
                    $match: filter,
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
            isSales
                ? Promise.resolve(0)
                : User.countDocuments({
                    role: "SALES",
                }),
        ]);
        // Format chart data
        const formattedLeadsByStatus = leadsByStatus.map((item) => ({
            name: item._id,
            count: item.count,
        }));
        const formattedLeadsBySource = leadsBySource.map((item) => ({
            name: item._id,
            count: item.count,
        }));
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
            },
        });
    }
    catch (error) {
        console.error("Dashboard Stats Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard statistics",
        });
    }
};
