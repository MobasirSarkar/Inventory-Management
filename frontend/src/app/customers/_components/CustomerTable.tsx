"use client";

import React from "react";
import { Trash2, User, Mail, Phone } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Customer } from "@/schemas/customer";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

interface CustomerTableProps {
  customers: Customer[] | undefined;
  isLoading: boolean;
  isFetching?: boolean;
  isError: boolean;
  limit?: number;
  onDelete: (customer: Customer) => void;
  pagination?: {
    page: number;
    pages: number;
    total: number;
    onPageChange: (page: number) => void;
    onLimitChange?: (limit: number) => void;
  };
}

export function CustomerTable({
  customers,
  isLoading,
  isFetching = false,
  isError,
  limit,
  onDelete,
  pagination,
}: CustomerTableProps) {
  const columns = React.useMemo<ColumnDef<Customer, unknown>[]>(
    () => [
      {
        accessorKey: "full_name",
        header: "Full Name",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-full bg-primary/10 text-primary">
              <User className="h-3.5 w-3.5" />
            </div>
            <span className="font-semibold text-xs text-foreground">
              {row.original.full_name}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: "Email Address",
        cell: ({ row }) => (
          <span className="flex items-center gap-1.5 text-muted-foreground group-hover:text-foreground transition-colors">
            <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground/65" />
            {row.original.email}
          </span>
        ),
      },
      {
        accessorKey: "phone",
        header: "Phone Number",
        cell: ({ row }) =>
          row.original.phone ? (
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground/65" />
              {row.original.phone}
            </span>
          ) : (
            <span className="italic text-muted-foreground/50">
              Not provided
            </span>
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
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="opacity-60 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(row.original)}
              className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive active:scale-90"
              title="Delete customer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [onDelete]
  );

  return (
    <DataTable
      columns={columns}
      data={customers}
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      limit={limit}
      pagination={pagination}
    />
  );
}
