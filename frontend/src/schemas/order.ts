import { z } from "zod";

// Runtime schema for order item details
export const OrderItemSchema = z.object({
  id: z.string().uuid(),
  product_id: z.string().uuid(),
  product_name: z.string(),
  quantity: z.number().int().positive(),
  unit_price: z.string().or(z.number()).transform((val) => Number(val)),
  subtotal: z.string().or(z.number()).transform((val) => Number(val)),
});

// Runtime schema for order details
export const OrderSchema = z.object({
  id: z.string().uuid(),
  customer_id: z.string().uuid(),
  customer_name: z.string(),
  total_amount: z.string().or(z.number()).transform((val) => Number(val)),
  status: z.enum(["PENDING", "COMPLETED", "CANCELLED"]),
  created_at: z.string(),
  items: z.array(OrderItemSchema),
});

// Runtime schema for paginated orders API response
export const OrderListResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    items: z.array(OrderSchema),
    pagination: z.object({
      total: z.number(),
      page: z.number(),
      limit: z.number(),
      pages: z.number(),
    }),
  }),
});

// Form checkout validation schemas
export const OrderItemFormSchema = z.object({
  productId: z.string().uuid("Please select a valid product"),
  quantity: z.number().int().positive("Quantity must be at least 1"),
});

export const OrderFormSchema = z.object({
  customerId: z.string().uuid("Please select a customer"),
  items: z.array(OrderItemFormSchema).min(1, "Order must contain at least one item"),
});

export type OrderItem = z.infer<typeof OrderItemSchema>;
export type Order = z.infer<typeof OrderSchema>;
export type OrderFormData = z.infer<typeof OrderFormSchema>;
