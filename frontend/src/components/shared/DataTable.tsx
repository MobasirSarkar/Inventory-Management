"use client";
"use no memo";

import React from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[] | undefined;
  isLoading?: boolean;
  isFetching?: boolean;
  isError?: boolean;
  limit?: number;
  pagination?: {
    page: number;
    pages: number;
    total: number;
    onPageChange: (page: number) => void;
    onLimitChange?: (limit: number) => void;
    itemName?: string;
  };
}

export function DataTable<TData>({
  columns,
  data = [],
  isLoading = false,
  isFetching = false,
  isError = false,
  limit = 10,
  pagination,
}: DataTableProps<TData>) {
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const from = pagination ? (pagination.page - 1) * limit + 1 : 0;
  const to = pagination ? Math.min(pagination.page * limit, pagination.total) : 0;

  return (
    <div className="w-full relative">
      {isFetching && (
        <div className="absolute inset-0 bg-background/40 backdrop-blur-[1px] flex items-center justify-center z-50 transition-opacity duration-200">
          <div className="flex flex-col items-center gap-2 bg-card p-3 rounded-sm border border-border shadow-xs select-none">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span className="text-[11px] font-semibold text-muted-foreground">Processing...</span>
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-border">
                {headerGroup.headers.map((header, index) => {
                  const isFirst = index === 0;
                  const isLast = index === headerGroup.headers.length - 1;
                  return (
                    <TableHead
                      key={header.id}
                      className={cn(
                        "font-semibold text-xs text-muted-foreground py-3.5",
                        isFirst && "pl-5",
                        isLast && "pr-5 text-right"
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: limit }).map((_, idx) => (
                <TableRow key={idx} className="border-border">
                  {columns.map((_, colIdx) => {
                    const isFirst = colIdx === 0;
                    const isLast = colIdx === columns.length - 1;
                    return (
                      <TableCell
                        key={colIdx}
                        className={cn(
                          "py-4",
                          isFirst && "pl-5",
                          isLast && "pr-5 text-right"
                        )}
                      >
                        <Skeleton className={cn(
                          "h-4 rounded-sm",
                          isFirst ? "w-28" : isLast ? "w-16 ml-auto" : "w-20"
                        )} />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : isError ? (
              <TableRow className="hover:bg-transparent border-border">
                <TableCell
                  colSpan={columns.length}
                  className="text-center py-12 text-sm text-destructive font-medium"
                >
                  Error loading records. Please reload or check your connection.
                </TableCell>
              </TableRow>
            ) : !data.length ? (
              <TableRow className="hover:bg-transparent border-border">
                <TableCell
                  colSpan={columns.length}
                  className="text-center py-12 text-sm text-muted-foreground font-medium"
                >
                  No records found matching criteria.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="border-border hover:bg-muted/5 group transition-colors duration-150"
                >
                  {row.getVisibleCells().map((cell, index) => {
                    const isFirst = index === 0;
                    const isLast = index === row.getVisibleCells().length - 1;
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          "py-3 text-xs text-foreground",
                          isFirst && "pl-5 font-medium",
                          isLast && "pr-5 text-right"
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Section */}
      {pagination && pagination.pages > 0 && (
        <div className="py-4 px-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/40 bg-transparent select-none text-xs">
          <div className="flex flex-wrap items-center gap-4.5">
            <span className="font-semibold text-muted-foreground">
              Showing {from} to {to} of {pagination.total}{" "}
              {pagination.itemName || "items"}
            </span>
            {pagination.onLimitChange && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <span className="font-semibold">Rows per page:</span>
                <select
                  value={limit}
                  onChange={(e) => {
                    const newLimit = Number(e.target.value);
                    pagination.onLimitChange?.(newLimit);
                  }}
                  className="bg-card border border-border/60 rounded px-1.5 py-0.5 font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-xs cursor-pointer hover:bg-accent transition-colors"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            )}
          </div>
          {pagination.pages > 1 && (
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === 1}
                onClick={() => pagination.onPageChange(pagination.page - 1)}
                className="h-8.5 px-3 border-border bg-card hover:bg-accent text-foreground disabled:opacity-50 active:scale-95 transition-all text-xs font-semibold flex items-center gap-1"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <span className="font-semibold text-foreground">
                Page {pagination.page} of {pagination.pages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === pagination.pages}
                onClick={() => pagination.onPageChange(pagination.page + 1)}
                className="h-8.5 px-3 border-border bg-card hover:bg-accent text-foreground disabled:opacity-50 active:scale-95 transition-all text-xs font-semibold flex items-center gap-1"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
