"use client";

import React from "react";
import { Product } from "@/schemas/product";
import { BaseAlertDialog } from "@/components/shared/BaseAlertDialog";

interface ProductDeleteDialogProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: (product: Product) => void;
}

export function ProductDeleteDialog({
  product,
  onClose,
  onConfirm,
}: ProductDeleteDialogProps) {
  return (
    <BaseAlertDialog
      open={!!product}
      onOpenChange={(open) => !open && onClose()}
      title="Remove Product?"
      description={
        <>
          This will soft-delete the product{" "}
          <span className="font-semibold text-foreground">
            &#34;{product?.name}&#34;
          </span>
          . It will be hidden from listings, but historical orders remain
          intact.
        </>
      }
      cancelText="Cancel"
      confirmText="Confirm Delete"
      onCancel={onClose}
      onConfirm={() => product && onConfirm(product)}
      isConfirmDestructive={true}
    />
  );
}
