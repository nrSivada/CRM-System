import crypto from "crypto";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { sendEmail } from "../services/email.service.js";
import { forgotPasswordSchema, resetPasswordSchema, } from "../validators/password-reset.validator.js";
export const forgotPassword = async (req, res) => {
    try {
        const validation = forgotPasswordSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address",
                errors: validation.error.flatten(),
            });
        }
        const { email } = validation.data;
        const user = await User.findOne({
            email,
            role: "SALES",
            isBlocked: false,
        });
        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If the account exists, a reset link will be sent.",
            });
        }
        const resetToken = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");
        user.passwordResetToken = hashedToken;
        user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();
        const resetLink = `${process.env.CLIENT_URL}/reset-password?email=${encodeURIComponent(email)}&token=${resetToken}`;
        const html = `
      <h2>CRM Password Reset</h2>
      <p>You requested to reset your password.</p>
      <p>Click the link below to create a new password:</p>
      <a href="${resetLink}">Reset Password</a>
      <p>This link expires in 15 minutes.</p>
      <p>If you did not request this, please ignore this email.</p>
    `;
        try {
            await sendEmail(email, "CRM Password Reset", html);
        }
        catch (emailError) {
            user.passwordResetToken = undefined;
            user.passwordResetExpires = undefined;
            await user.save();
            return res.status(500).json({
                success: false,
                message: "Unable to send password reset email.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "If the account exists, a reset link will be sent.",
        });
    }
    catch (error) {
        console.error("Forgot password error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong.",
        });
    }
};
export const resetPassword = async (req, res) => {
    try {
        const validation = resetPasswordSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid reset details",
                errors: validation.error.flatten(),
            });
        }
        const { email, token, newPassword } = validation.data;
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");
        const user = await User.findOne({
            email,
            role: "SALES",
            isBlocked: false,
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: new Date() },
        }).select("+passwordResetToken +passwordResetExpires");
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset link.",
            });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save();
        return res.status(200).json({
            success: true,
            message: "Password reset successfully.",
        });
    }
    catch (error) {
        console.error("Reset password error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong.",
        });
    }
};
