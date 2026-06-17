import { z } from "zod";

// Runtime schema for single product response
export const ProductSchema = z.object({
  id: z.string().uuid(),
  sku: z.string(),
  name: z.string(),
  price: z.string().or(z.number()).transform((val) => Number(val)), // Parse decimal strings to numbers
  stock_quantity: z.number().int().nonnegative(),
  category: z.string(),
  reorder_point: z.number().int().nonnegative(),
  supplier: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

// Runtime schema for paginated products API response
export const ProductListResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    items: z.array(ProductSchema),
    pagination: z.object({
      total: z.number(),
      page: z.number(),
      limit: z.number(),
      pages: z.number(),
    }),
  }),
});

export const ProductFormSchema = z.object({
  sku: z.string().min(3, "SKU must be at least 3 characters"),
  name: z.string().min(3, "Name must be at least 3 characters"),
  price: z.number().positive("Price must be greater than 0"),
  stockQuantity: z.number().int().min(0, "Stock cannot be negative"),
  category: z.string().min(1, "Category is required"),
  reorderPoint: z.number().int().min(0, "Reorder point cannot be negative"),
  supplier: z.string().min(1, "Supplier is required"),
});

export type Product = z.infer<typeof ProductSchema>;
export type ProductFormData = z.infer<typeof ProductFormSchema>;
