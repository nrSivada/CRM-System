import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import User from "../models/User.js";
dotenv.config();
const seedAdmin = async () => {
    try {
        await connectDB();
        const existingAdmin = await User.findOne({
            role: "SUPER_ADMIN",
        });
        if (existingAdmin) {
            console.log("Super Admin already exists");
            process.exit(0);
        }
        const hashedPassword = await bcrypt.hash("Admin@123", 10);
        const admin = await User.create({
            name: "Super Admin",
            email: "admin@crm.com",
            password: hashedPassword,
            role: "SUPER_ADMIN",
        });
        console.log("Super Admin created successfully");
        console.log("Email:", admin.email);
        console.log("Password: Admin@123");
        process.exit(0);
    }
    catch (error) {
        console.error("Error creating Super Admin:", error);
        process.exit(1);
    }
};
seedAdmin();
