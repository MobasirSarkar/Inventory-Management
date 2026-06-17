"use client";

import React from "react";
import { Edit2, Trash2 } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Product } from "@/schemas/product";
import { ProductStatusBadge } from "@/components/shared/ProductStatusBadge";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";

interface ProductTableProps {
  products: Product[] | undefined;
  isLoading: boolean;
  isFetching?: boolean;
  isError: boolean;
  limit: number;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  pagination?: {
    page: number;
    pages: number;
    total: number;
    onPageChange: (page: number) => void;
    onLimitChange?: (limit: number) => void;
  };
}

export function ProductTable({
  products,
  isLoading,
  isFetching = false,
  isError,
  limit,
  onEdit,
  onDelete,
  pagination,
}: ProductTableProps) {
  const columns = React.useMemo<ColumnDef<Product, unknown>[]>(
    () => [
      {
        accessorKey: "sku",
        header: "SKU",
        cell: ({ row }) => (
          <span className="font-mono text-muted-foreground group-hover:text-foreground font-medium">
            {row.original.sku}
          </span>
        ),
      },
      {
        accessorKey: "name",
        header: "Product Name",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {row.original.name}
          </span>
        ),
      },
      {
        accessorKey: "category",
        header: "Category",
      },
      {
        accessorKey: "stock_quantity",
        header: () => <div className="text-right">Quantity</div>,
        cell: ({ row }) => (
          <div className="text-right font-medium">
            {row.original.stock_quantity.toLocaleString()}
          </div>
        ),
      },
      {
        accessorKey: "reorder_point",
        header: () => <div className="text-right">Reorder Point</div>,
        cell: ({ row }) => (
          <div className="text-right text-muted-foreground">
            {row.original.reorder_point.toLocaleString()}
          </div>
        ),
      },
      {
        accessorKey: "price",
        header: () => <div className="text-right">Price</div>,
        cell: ({ row }) => (
          <div className="text-right font-semibold text-foreground">
            {formatCurrency(row.original.price)}
          </div>
        ),
      },
      {
        accessorKey: "supplier",
        header: "Supplier",
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.supplier}</span>
        ),
      },
      {
        accessorKey: "created_at",
        header: "Created At",
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {formatDate(row.original.created_at)}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <ProductStatusBadge
            stockQuantity={row.original.stock_quantity}
            reorderPoint={row.original.reorder_point}
          />
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(row.original)}
              className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground active:scale-90"
              title="Edit product"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(row.original)}
              className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive active:scale-90"
              title="Delete product"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [onEdit, onDelete]
  );

  return (
    <DataTable
      columns={columns}
      data={products}
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      limit={limit}
      pagination={pagination}
    />
  );
}
