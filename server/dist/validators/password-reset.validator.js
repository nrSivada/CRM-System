import { z } from "zod";
export const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Please enter a valid email address"),
});
export const resetPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Please enter a valid email address"),
    token: z
        .string()
        .min(1, "Reset token is required"),
    newPassword: z
        .string()
        .min(8, "Password must contain at least 8 characters"),
});
