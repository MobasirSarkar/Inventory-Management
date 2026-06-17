"use client";

import React from "react";
import { Info, XCircle } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Order } from "@/schemas/order";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";

interface OrderTableProps {
  orders: Order[] | undefined;
  isLoading: boolean;
  isFetching?: boolean;
  limit?: number;
  onViewDetails: (order: Order) => void;
  onCancel: (order: Order) => void;
  pagination?: {
    page: number;
    pages: number;
    total: number;
    onPageChange: (page: number) => void;
    onLimitChange?: (limit: number) => void;
  };
}

export function OrderTable({
  orders,
  isLoading,
  isFetching = false,
  limit,
  onViewDetails,
  onCancel,
  pagination,
}: OrderTableProps) {
  const columns = React.useMemo<ColumnDef<Order, unknown>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Order ID",
        cell: ({ row }) => (
          <span className="font-mono text-muted-foreground group-hover:text-foreground font-medium">
            {row.original.id.slice(0, 8)}...
          </span>
        ),
      },
      {
        accessorKey: "customer_name",
        header: "Customer",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {row.original.customer_name}
          </span>
        ),
      },
      {
        accessorKey: "total_amount",
        header: () => <div className="text-right">Total Amount</div>,
        cell: ({ row }) => (
          <div className="text-right font-semibold text-foreground">
            {formatCurrency(row.original.total_amount)}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: () => <div className="text-center">Status</div>,
        cell: ({ row }) => {
          const status = row.original.status;
          return (
            <div className="text-center">
              {status === "COMPLETED" && (
                <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-md select-none inline-block text-center min-w-24 bg-success/15 text-success border border-success/20">
                  COMPLETED
                </span>
              )}
              {status === "CANCELLED" && (
                <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-md select-none inline-block text-center min-w-24 bg-destructive/15 text-destructive border border-destructive/20">
                  CANCELLED
                </span>
              )}
              {status === "PENDING" && (
                <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-md select-none inline-block text-center min-w-24 bg-warning/15 text-warning border border-warning/20 animate-pulse">
                  PENDING
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "created_at",
        header: "Created At",
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {formatDate(row.original.created_at, true)}
          </span>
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
              onClick={() => onViewDetails(row.original)}
              className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground active:scale-90"
              title="View order details"
            >
              <Info className="h-3.5 w-3.5" />
            </Button>
            {row.original.status !== "CANCELLED" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onCancel(row.original)}
                className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive active:scale-90"
                title="Cancel order"
              >
                <XCircle className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [onViewDetails, onCancel]
  );

  return (
    <DataTable
      columns={columns}
      data={orders}
      isLoading={isLoading}
      isFetching={isFetching}
      limit={limit}
      pagination={pagination}
    />
  );
}
