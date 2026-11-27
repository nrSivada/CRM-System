import { z } from "zod";
export const createLeadActivitySchema = z.object({
    type: z.enum(["Call", "Email", "Meeting", "Note"], {
        error: "Please select a valid activity type",
    }),
    description: z
        .string()
        .trim()
        .min(1, "Activity description is required")
        .max(1000, "Description cannot exceed 1000 characters"),
    activityDate: z.coerce.date().optional(),
});
