import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import leadRoutes from "./routes/lead.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import passwordResetRoutes from "./routes/password-reset.routes.js";
import followUpRoutes from "./routes/followUp.routes.js";
dotenv.config();
const app = express();
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
}));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auth", passwordResetRoutes);
app.use("/api/follow-ups", followUpRoutes);
app.get("/", (req, res) => {
    res.send("CRM Backend is running!");
});
app.get("/health", (req, res) => {
    res.json({
        success: true,
        message: "Server is healthy",
    });
});
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`CRM Backend running on port ${PORT}`);
    });
};
startServer();
