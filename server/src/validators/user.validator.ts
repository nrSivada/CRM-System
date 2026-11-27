import { z } from "zod";

export const createSalesSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email"),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters"),
});

export const updateSalesSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email"),
});

export const changePasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Password must contain at least 8 characters"),
});

export const updateSalesStatusSchema = z.object({
  isBlocked: z.boolean({
    message: "isBlocked must be true or false",
  }),
});