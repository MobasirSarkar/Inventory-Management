"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { SidebarLayout } from "@/components/shared/SidebarLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { SubNavigationTabs } from "@/components/shared/SubNavigationTabs";
import { apiService } from "@/services/apiService";
import { ProductFormData, Product } from "@/schemas/product";
import { useUIStore } from "@/store/uiStore";
import { ApiError } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/lib/utils";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// Product-specific sub-components
import { ProductFilterBar } from "./_components/ProductFilterBar";
import { ProductTable } from "./_components/ProductTable";
import { ProductDialogForm } from "./_components/ProductDialogForm";
import { ProductDeleteDialog } from "./_components/ProductDeleteDialog";

export default function ProductsPage() {
  const queryClient = useQueryClient();

  // Dynamically set page title
  useEffect(() => {
    document.title = "Products Catalog | NexusFlow";
  }, []);

  // Local state for table pagination and filtering
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Zustand UI Store bindings
  const {
    productModalOpen,
    setProductModalOpen,
    editingProduct,
    setEditingProduct,
  } = useUIStore();

  const [deleteProductTarget, setDeleteProductTarget] =
    useState<Product | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const startTime = Date.now();
    await queryClient.invalidateQueries({ queryKey: ["products"] });
    const elapsed = Date.now() - startTime;
    const minimumDelay = 700; // 700ms minimum for visible animation
    const remainingTime = Math.max(0, minimumDelay - elapsed);
    setTimeout(() => {
      setIsRefreshing(false);
    }, remainingTime);
  };

  // Reset page when search term changes or category/status filters change is handled in custom setters passed to ProductFilterBar below

  // React Query: Fetch products listing (automatically depends on search, filters, and page)
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ["products", debouncedSearch, categoryFilter, statusFilter, page, limit],
    queryFn: () =>
      apiService.getProducts({
        search: debouncedSearch || undefined,
        category: categoryFilter !== "all" ? categoryFilter : undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
        page,
        limit,
      }),
  });

  // Open modal for creating new product
  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  // Open modal for editing product
  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setProductModalOpen(true);
  };

  // TanStack Query Mutations
  const createProductMutation = useMutation({
    mutationFn: (newData: ProductFormData) =>
      apiService.createProduct({
        sku: newData.sku,
        name: newData.name,
        price: newData.price,
        stock_quantity: newData.stockQuantity,
        category: newData.category,
        reorder_point: newData.reorderPoint,
        supplier: newData.supplier,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardMetrics"] });
      toast.success("Product created successfully");
      setProductModalOpen(false);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || "Failed to create product");
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProductFormData }) =>
      apiService.updateProduct(id, {
        name: data.name,
        price: data.price,
        stock_quantity: data.stockQuantity,
        category: data.category,
        reorder_point: data.reorderPoint,
        supplier: data.supplier,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardMetrics"] });
      toast.success("Product updated successfully");
      setProductModalOpen(false);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || "Failed to update product");
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id: string) => apiService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardMetrics"] });
      toast.success("Product soft-deleted successfully");
      setDeleteProductTarget(null);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || "Failed to delete product");
    },
  });

  // Submit Handler for Form
  const onSubmit = (formData: ProductFormData) => {
    if (editingProduct) {
      updateProductMutation.mutate({ id: editingProduct.id, data: formData });
    } else {
      createProductMutation.mutate(formData);
    }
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
              title="Refresh catalog list"
            >
              <RefreshCw className={`h-4 w-4 ${(isRefreshing || isFetching) ? "animate-spin" : ""}`} />
            </Button>
            <Button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 active:scale-95 bg-primary text-primary-foreground hover:brightness-105 active:brightness-95 transition-all text-xs font-semibold px-4.5 py-2 rounded-lg"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </div>
        </PageHeader>

        {/* Sub Navigation Tabs */}
        <SubNavigationTabs />

        {/* Product Inventory Card containing Filter bar and Table */}
        <Card className="border border-border bg-card shadow-xs rounded-sm overflow-hidden">
          <CardContent className="p-0">
            {/* Filter controls */}
            <ProductFilterBar
              search={search}
              setSearch={(val) => {
                setSearch(val);
                setPage(1);
              }}
              categoryFilter={categoryFilter}
              setCategoryFilter={(val) => {
                setCategoryFilter(val);
                setPage(1);
              }}
              statusFilter={statusFilter}
              setStatusFilter={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
            />

            {/* Data Table */}
            <ProductTable
              products={data?.items}
              isLoading={isLoading}
              isFetching={
                isRefreshing ||
                isFetching ||
                createProductMutation.isPending ||
                updateProductMutation.isPending ||
                deleteProductMutation.isPending
              }
              isError={isError}
              limit={limit}
              onEdit={handleOpenEditModal}
              onDelete={setDeleteProductTarget}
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

        {/* Create / Edit Dialog Form */}
        <ProductDialogForm
          open={productModalOpen}
          onOpenChange={setProductModalOpen}
          editingProduct={editingProduct}
          onSubmit={onSubmit}
          isSubmitting={createProductMutation.isPending || updateProductMutation.isPending}
        />

        {/* Delete Confirmation Alert-dialog */}
        <ProductDeleteDialog
          product={deleteProductTarget}
          onClose={() => setDeleteProductTarget(null)}
          onConfirm={(product) => deleteProductMutation.mutate(product.id)}
        />
      </div>
    </SidebarLayout>
  );
}
