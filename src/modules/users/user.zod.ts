import { z } from "zod";

export const updateProfileValidationSchema = z
  .object({
    profile_image: z.string().url().optional(),
    phone: z.string().trim().min(11).max(11).optional(),
    address: z.string().trim().max(255).optional(),
    city: z.string().trim().max(100).optional(),
    state: z.string().trim().max(100).optional(),
    country: z.string().trim().max(100).optional(),
    postal_code: z.string().trim().max(20).optional(),
  })
  .strict()
