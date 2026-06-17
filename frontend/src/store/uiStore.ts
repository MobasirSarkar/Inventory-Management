import { create } from "zustand";
import { Product, Order } from "@/schemas";

interface UIState {
  // Navigation layout
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Products state
  productModalOpen: boolean;
  setProductModalOpen: (open: boolean) => void;
  editingProduct: Product | null;
  setEditingProduct: (product: Product | null) => void;

  // Customers state
  customerModalOpen: boolean;
  setCustomerModalOpen: (open: boolean) => void;

  // Orders state
  orderModalOpen: boolean;
  setOrderModalOpen: (open: boolean) => void;
  selectedOrder: Order | null;
  setSelectedOrder: (order: Order | null) => void;
  orderDetailsOpen: boolean;
  setOrderDetailsOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  // Defaults
  sidebarOpen: true,
  productModalOpen: false,
  editingProduct: null,
  customerModalOpen: false,
  orderModalOpen: false,
  selectedOrder: null,
  orderDetailsOpen: false,

  // Setters
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  setProductModalOpen: (open) => set({ productModalOpen: open }),
  setEditingProduct: (product) => set({ editingProduct: product }),

  setCustomerModalOpen: (open) => set({ customerModalOpen: open }),

  setOrderModalOpen: (open) => set({ orderModalOpen: open }),
  setSelectedOrder: (order) => set({ selectedOrder: order }),
  setOrderDetailsOpen: (open) => set({ orderDetailsOpen: open }),
}));
