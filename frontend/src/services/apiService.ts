import { z } from "zod";
import { api } from "@/lib/api";
import {
  ProductListResponseSchema,
  ProductSchema,
  CustomerListResponseSchema,
  CustomerSchema,
  OrderListResponseSchema,
  OrderSchema,
  DashboardMetricsResponseSchema,
} from "@/schemas";

// Standard wrappers for single resource API responses
const SingleProductApiResponse = z.object({
  success: z.boolean(),
  message: z.string(),
  data: ProductSchema,
});

const SingleCustomerApiResponse = z.object({
  success: z.boolean(),
  message: z.string(),
  data: CustomerSchema,
});

const SingleOrderApiResponse = z.object({
  success: z.boolean(),
  message: z.string(),
  data: OrderSchema,
});

export const apiService = {
  // --- Products ---
  async getProducts(params?: { search?: string; category?: string; status?: string; sort?: string; page?: number; limit?: number }) {
    const response = await api.get("/products", { params });
    // Enforce runtime verification
    const parsed = ProductListResponseSchema.parse(response.data);
    return parsed.data;
  },

  async getProduct(id: string) {
    const response = await api.get(`/products/${id}`);
    const parsed = SingleProductApiResponse.parse(response.data);
    return parsed.data;
  },

  async createProduct(data: { sku: string; name: string; price: number; stock_quantity: number; category?: string; reorder_point?: number; supplier?: string }) {
    const response = await api.post("/products", data);
    const parsed = SingleProductApiResponse.parse(response.data);
    return parsed.data;
  },

  async updateProduct(id: string, data: { name?: string; price?: number; stock_quantity?: number; category?: string; reorder_point?: number; supplier?: string }) {
    const response = await api.put(`/products/${id}`, data);
    const parsed = SingleProductApiResponse.parse(response.data);
    return parsed.data;
  },

  async deleteProduct(id: string) {
    const response = await api.delete(`/products/${id}`);
    const parsed = z.object({ success: z.boolean(), message: z.string() }).parse(response.data);
    return parsed;
  },

  // --- Customers ---
  async getCustomers(params?: { page?: number; limit?: number }) {
    const response = await api.get("/customers", { params });
    const parsed = CustomerListResponseSchema.parse(response.data);
    return parsed.data;
  },

  async getCustomer(id: string) {
    const response = await api.get(`/customers/${id}`);
    const parsed = SingleCustomerApiResponse.parse(response.data);
    return parsed.data;
  },

  async createCustomer(data: { full_name: string; email: string; phone?: string }) {
    const response = await api.post("/customers", data);
    const parsed = SingleCustomerApiResponse.parse(response.data);
    return parsed.data;
  },

  async deleteCustomer(id: string) {
    const response = await api.delete(`/customers/${id}`);
    const parsed = z.object({ success: z.boolean(), message: z.string() }).parse(response.data);
    return parsed;
  },

  // --- Orders ---
  async getOrders(params?: { page?: number; limit?: number }) {
    const response = await api.get("/orders", { params });
    const parsed = OrderListResponseSchema.parse(response.data);
    return parsed.data;
  },

  async getOrder(id: string) {
    const response = await api.get(`/orders/${id}`);
    const parsed = SingleOrderApiResponse.parse(response.data);
    return parsed.data;
  },

  async createOrder(data: { customer_id: string; items: { product_id: string; quantity: number }[] }) {
    const response = await api.post("/orders", data);
    const parsed = SingleOrderApiResponse.parse(response.data);
    return parsed.data;
  },

  async cancelOrder(id: string) {
    const response = await api.delete(`/orders/${id}`);
    const parsed = SingleOrderApiResponse.parse(response.data);
    return parsed.data;
  },

  // --- Dashboard ---
  async getDashboardMetrics() {
    const response = await api.get("/dashboard");
    const parsed = DashboardMetricsResponseSchema.parse(response.data);
    return parsed.data;
  },
};
