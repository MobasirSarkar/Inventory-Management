import { z } from "zod";

// Runtime schema for single customer response
export const CustomerSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string(),
  email: z.string().email(),
  phone: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

// Runtime schema for paginated customers API response
export const CustomerListResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    items: z.array(CustomerSchema),
    pagination: z.object({
      total: z.number(),
      page: z.number(),
      limit: z.number(),
      pages: z.number(),
    }),
  }),
});

// Form validation schema
export const CustomerFormSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Must be a valid email address"),
  phone: z.string().optional().or(z.literal("")),
});

export type Customer = z.infer<typeof CustomerSchema>;
export type CustomerFormData = z.infer<typeof CustomerFormSchema>;
