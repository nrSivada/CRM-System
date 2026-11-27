import Customer from "../models/Customer.js";
export const getAllCustomers = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 5));
        const skip = (page - 1) * limit;
        const search = String(req.query.search || "").trim();
        const filter = {};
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
    }
    catch (error) {
        console.error("Fetch customers error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch customers",
        });
    }
};
