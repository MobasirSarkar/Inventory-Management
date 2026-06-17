"use client";

import { cn } from "@/lib/utils";

interface ProductStatusBadgeProps {
  stockQuantity: number;
  reorderPoint: number;
  className?: string;
}

export function ProductStatusBadge({
  stockQuantity,
  reorderPoint,
  className,
}: ProductStatusBadgeProps) {
  let statusText = "In Stock";
  let badgeStyle = "bg-success/15 text-success border border-success/20";

  if (stockQuantity === 0) {
    statusText = "Out of Stock";
    badgeStyle = "bg-destructive/15 text-destructive border border-destructive/20";
  } else if (stockQuantity <= reorderPoint) {
    statusText = "Low Stock";
    badgeStyle = "bg-warning/15 text-warning border border-warning/20";
  }

  return (
    <span
      className={cn(
        "px-2 py-0.5 text-[10px] font-bold rounded-md select-none inline-block text-center min-w-20",
        badgeStyle,
        className
      )}
    >
      {statusText}
    </span>
  );
}
