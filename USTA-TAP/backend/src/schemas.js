import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(72),
  phone: z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().trim().min(7).max(20).optional()
),
  city: z.string().trim().min(2).max(60).optional(),
  role: z.enum(["CUSTOMER", "MASTER"]).default("CUSTOMER")
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});

export const requestSchema = z.object({
  masterId: z.string().min(1),
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(1500),
  city: z.string().trim().min(2).max(60),
  address: z.string().trim().max(250).optional()
});
