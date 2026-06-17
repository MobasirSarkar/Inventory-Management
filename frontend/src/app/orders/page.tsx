"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { SidebarLayout } from "@/components/shared/SidebarLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { SubNavigationTabs } from "@/components/shared/SubNavigationTabs";
import { ApiError } from "@/lib/api";
import { apiService } from "@/services/apiService";
import { OrderFormData, Order } from "@/schemas/order";
import { useUIStore } from "@/store/uiStore";
import { cn } from "@/lib/utils";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// Order-specific sub-components
import { OrderTable } from "./_components/OrderTable";
import { OrderDetailDialog } from "./_components/OrderDetailDialog";
import { OrderDialogForm } from "./_components/OrderDialogForm";
import { OrderCancelDialog } from "./_components/OrderCancelDialog";

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Dynamically set page title
  useEffect(() => {
    document.title = "Orders Ledger | NexusFlow";
  }, []);

  // UI Zustand store
  const {
    orderModalOpen,
    setOrderModalOpen,
    selectedOrder,
    setSelectedOrder,
    orderDetailsOpen,
    setOrderDetailsOpen,
  } = useUIStore();

  const [cancelOrderTarget, setCancelOrderTarget] = useState<Order | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const startTime = Date.now();
    await queryClient.invalidateQueries({ queryKey: ["orders"] });
    const elapsed = Date.now() - startTime;
    const minimumDelay = 700; // 700ms minimum for visible animation
    const remainingTime = Math.max(0, minimumDelay - elapsed);
    setTimeout(() => {
      setIsRefreshing(false);
    }, remainingTime);
  };

  // Queries
  const { data: ordersData, isLoading: ordersLoading, isFetching: ordersFetching } = useQuery({
    queryKey: ["orders", page, limit],
    queryFn: () => apiService.getOrders({ page, limit }),
  });

  // Fetch all customers for the order creation dropdown (unpaginated/large limit for selection)
  const { data: customersData } = useQuery({
    queryKey: ["allCustomers"],
    queryFn: () => apiService.getCustomers({ limit: 100 }),
  });

  // Fetch all products for the order creation selection (including price and current stock)
  const { data: productsData } = useQuery({
    queryKey: ["allProducts"],
    queryFn: () => apiService.getProducts({ limit: 100 }),
  });

  // Open modal
  const handleOpenCreateModal = () => {
    setOrderModalOpen(true);
  };

  // Mutations
  const createOrderMutation = useMutation({
    onMutate: () => {},
    mutationFn: (newData: OrderFormData) =>
      apiService.createOrder({
        customer_id: newData.customerId,
        items: newData.items.map((it) => ({
          product_id: it.productId,
          quantity: it.quantity,
        })),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardMetrics"] });
      toast.success("Order placed successfully!");
      setOrderModalOpen(false);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || "Failed to place order");
    },
  });

  const cancelOrderMutation = useMutation({
    mutationFn: (id: string) => apiService.cancelOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardMetrics"] });
      toast.success("Order cancelled and stock refunded");
      setCancelOrderTarget(null);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || "Failed to cancel order");
    },
  });

  const onSubmit = (formData: OrderFormData) => {
    // Perform final client-side stock check before sending
    if (productsData?.items) {
      for (const item of formData.items) {
        const product = productsData.items.find((p) => p.id === item.productId);
        if (product && product.stock_quantity < item.quantity) {
          toast.error(
            `Insufficient stock for ${product.name}. Available: ${product.stock_quantity}`
          );
          return;
        }
      }
    }

    createOrderMutation.mutate(formData);
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setOrderDetailsOpen(true);
  };

  // Pagination bounds calculation
  const total = ordersData?.pagination.total || 0;
  const pages = ordersData?.pagination.pages || 1;

  return (
    <SidebarLayout>
      <div className="space-y-8 animate-in fade-in duration-500 pb-12">
        {/* Header Block */}
        <PageHeader>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing || ordersFetching}
              className="h-9 w-9 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer"
              title="Refresh orders list"
            >
              <RefreshCw className={`h-4 w-4 ${(isRefreshing || ordersFetching) ? "animate-spin" : ""}`} />
            </Button>
            <Button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 active:scale-95 bg-primary text-primary-foreground hover:brightness-105 active:brightness-95 transition-all text-xs font-semibold px-4.5 py-2 rounded-lg"
            >
              <Plus className="h-4 w-4" />
              Create Order
            </Button>
          </div>
        </PageHeader>

        {/* Sub Navigation Tabs */}
        <SubNavigationTabs />

        {/* Orders Table Card containing Table */}
        <Card className="border border-border bg-card shadow-xs rounded-sm overflow-hidden">
          <CardContent className="p-0">
            {/* Data Table */}
            <OrderTable
              orders={ordersData?.items}
              isLoading={ordersLoading}
              isFetching={
                isRefreshing ||
                ordersFetching ||
                createOrderMutation.isPending ||
                cancelOrderMutation.isPending
              }
              limit={limit}
              onViewDetails={handleViewDetails}
              onCancel={setCancelOrderTarget}
              pagination={
                ordersData
                  ? {
                      page,
                      pages,
                      total,
                      onPageChange: setPage,
                      onLimitChange: (newLimit: number) => {
                        setLimit(newLimit);
                        setPage(1);
                      },
                    }
                  : undefined
              }
            />
          </CardContent>
        </Card>

        {/* View Details Dialog */}
        <OrderDetailDialog
          order={selectedOrder}
          open={orderDetailsOpen}
          onOpenChange={setOrderDetailsOpen}
        />

        {/* Create Order Dialog Form */}
        <OrderDialogForm
          open={orderModalOpen}
          onOpenChange={setOrderModalOpen}
          customers={customersData?.items}
          products={productsData?.items}
          onSubmit={onSubmit}
          isSubmitting={createOrderMutation.isPending}
        />

        {/* Cancel Order Confirmation Alert-dialog */}
        <OrderCancelDialog
          order={cancelOrderTarget}
          onClose={() => setCancelOrderTarget(null)}
          onConfirm={(order) => cancelOrderMutation.mutate(order.id)}
        />
      </div>
    </SidebarLayout>
  );
}
