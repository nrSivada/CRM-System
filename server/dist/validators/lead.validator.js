import { z } from "zod";
export const createLeadSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters"),
    email: z
        .string()
        .trim()
        .email("Please enter a valid email"),
    phone: z.string().trim().optional(),
    company: z.string().trim().optional(),
    source: z.enum(["Website", "Referral", "Social Media", "Advertisement", "Other"], {
        message: "Please select a valid lead source",
    }),
});
export const updateLeadStatusSchema = z.object({
    status: z.enum(["New", "Contacted", "Qualified", "Lost"], {
        message: "Please select a valid lead status",
    }),
});
// New validator for editing lead details
export const updateLeadSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters"),
    email: z
        .string()
        .trim()
        .email("Please enter a valid email"),
    phone: z.string().trim().optional(),
    company: z.string().trim().optional(),
    source: z.enum(["Website", "Referral", "Social Media", "Advertisement", "Other"], {
        message: "Please select a valid lead source",
    }),
});
