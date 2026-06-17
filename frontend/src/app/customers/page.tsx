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
import { CustomerFormData, Customer } from "@/schemas/customer";
import { useUIStore } from "@/store/uiStore";
import { cn } from "@/lib/utils";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// Customer-specific components
import { CustomerTable } from "./_components/CustomerTable";
import { CustomerDialogForm } from "./_components/CustomerDialogForm";
import { CustomerDeleteDialog } from "./_components/CustomerDeleteDialog";

export default function CustomersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Dynamically set page title
  useEffect(() => {
    document.title = "Customers Directory | NexusFlow";
  }, []);

  // UI Store bindings
  const { customerModalOpen, setCustomerModalOpen } = useUIStore();
  const [deleteCustomerTarget, setDeleteCustomerTarget] =
    useState<Customer | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const startTime = Date.now();
    await queryClient.invalidateQueries({ queryKey: ["customers"] });
    const elapsed = Date.now() - startTime;
    const minimumDelay = 700; // 700ms minimum for visible animation
    const remainingTime = Math.max(0, minimumDelay - elapsed);
    setTimeout(() => {
      setIsRefreshing(false);
    }, remainingTime);
  };

  // React Query: Fetch customers
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ["customers", page, limit],
    queryFn: () => apiService.getCustomers({ page, limit }),
  });

  // Open modal
  const handleOpenCreateModal = () => {
    setCustomerModalOpen(true);
  };

  // Mutations
  const createCustomerMutation = useMutation({
    mutationFn: (newData: CustomerFormData) =>
      apiService.createCustomer({
        full_name: newData.fullName,
        email: newData.email,
        phone: newData.phone || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardMetrics"] });
      toast.success("Customer registered successfully");
      setCustomerModalOpen(false);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || "Failed to register customer");
    },
  });

  const deleteCustomerMutation = useMutation({
    mutationFn: (id: string) => apiService.deleteCustomer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardMetrics"] });
      toast.success("Customer soft-deleted successfully");
      setDeleteCustomerTarget(null);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || "Failed to delete customer");
    },
  });

  const onSubmit = (formData: CustomerFormData) => {
    createCustomerMutation.mutate(formData);
  };

  // Pagination bounds calculation
  const total = data?.pagination.total || 0;
  const pages = data?.pagination.pages || 1;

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
              disabled={isRefreshing || isFetching}
              className="h-9 w-9 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer"
              title="Refresh customers list"
            >
              <RefreshCw className={`h-4 w-4 ${(isRefreshing || isFetching) ? "animate-spin" : ""}`} />
            </Button>
            <Button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 active:scale-95 bg-primary text-primary-foreground hover:brightness-105 active:brightness-95 transition-all text-xs font-semibold px-4.5 py-2 rounded-lg"
            >
              <Plus className="h-4 w-4" />
              Add Customer
            </Button>
          </div>
        </PageHeader>

        {/* Sub Navigation Tabs */}
        <SubNavigationTabs />

        {/* Card wrapper with no borders or padding on X axis */}
        <Card className="border border-border bg-card shadow-xs rounded-sm overflow-hidden">
          <CardContent className="p-0">
            {/* Customer Table */}
            <CustomerTable
              customers={data?.items}
              isLoading={isLoading}
              isFetching={
                isRefreshing ||
                isFetching ||
                createCustomerMutation.isPending ||
                deleteCustomerMutation.isPending
              }
              isError={isError}
              limit={limit}
              onDelete={setDeleteCustomerTarget}
              pagination={
                data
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

        {/* Add Customer Dialog Form */}
        <CustomerDialogForm
          open={customerModalOpen}
          onOpenChange={setCustomerModalOpen}
          onSubmit={onSubmit}
          isSubmitting={createCustomerMutation.isPending}
        />

        {/* Delete Customer Dialog */}
        <CustomerDeleteDialog
          customer={deleteCustomerTarget}
          onClose={() => setDeleteCustomerTarget(null)}
          onConfirm={(customer) => deleteCustomerMutation.mutate(customer.id)}
        />
      </div>
    </SidebarLayout>
  );
}
