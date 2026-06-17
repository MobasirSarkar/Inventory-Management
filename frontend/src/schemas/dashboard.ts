import { z } from "zod";

export const CategoryBreakdownSchema = z.object({
  category: z.string(),
  count: z.number(),
  total_quantity: z.number(),
  total_value: z.number(),
});

export const SupplierBreakdownSchema = z.object({
  supplier: z.string(),
  count: z.number(),
  total_value: z.number(),
  percentage: z.number(),
});

export const RecentRestockedProductSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  category: z.string(),
  quantity: z.number(),
  updated_at: z.string(),
});

export const DashboardMetricsSchema = z.object({
  total_products: z.number(),
  low_stock_alerts: z.number(),
  out_of_stock: z.number(),
  total_customers: z.number(),
  total_orders: z.number(),
  total_value: z.number(),
  avg_stock_level: z.number(),
  avg_price: z.number(),
  stock_health: z.number(),
  reorder_cost: z.number(),
  categories: z.array(CategoryBreakdownSchema),
  suppliers: z.array(SupplierBreakdownSchema),
  recent_restocked: z.array(RecentRestockedProductSchema),
});

export const DashboardMetricsResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: DashboardMetricsSchema,
});

export type DashboardMetrics = z.infer<typeof DashboardMetricsSchema>;
export type CategoryBreakdown = z.infer<typeof CategoryBreakdownSchema>;
export type SupplierBreakdown = z.infer<typeof SupplierBreakdownSchema>;
export type RecentRestockedProduct = z.infer<typeof RecentRestockedProductSchema>;
