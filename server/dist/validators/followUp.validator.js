import { z } from "zod";
export const createFollowUpSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Reminder title is required")
        .max(100, "Title cannot exceed 100 characters"),
    description: z
        .string()
        .trim()
        .max(500, "Description cannot exceed 500 characters")
        .optional(),
    dueAt: z.coerce.date({
        error: "Please provide a valid reminder date",
    }),
});
