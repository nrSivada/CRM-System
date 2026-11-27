import { z } from "zod";

export const createDealSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Deal title is required")
    .max(100, "Title cannot exceed 100 characters"),

  value: z.coerce
    .number({ error: "Please enter a valid deal value" })
    .positive("Deal value must be greater than 0"),
});

export const updateDealStageSchema = z.object({
  stage: z.enum(["Proposal", "Negotiation", "Won", "Lost"], {
    error: "Please select a valid deal stage",
  }),
});