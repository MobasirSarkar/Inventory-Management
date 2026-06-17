"use client";

import React from "react";
import { Order } from "@/schemas/order";
import { BaseAlertDialog } from "@/components/shared/BaseAlertDialog";

interface OrderCancelDialogProps {
  order: Order | null;
  onClose: () => void;
  onConfirm: (order: Order) => void;
}

export function OrderCancelDialog({
  order,
  onClose,
  onConfirm,
}: OrderCancelDialogProps) {
  return (
    <BaseAlertDialog
      open={!!order}
      onOpenChange={(open) => !open && onClose()}
      title="Cancel Order?"
      description={
        <>
          This will cancel order{" "}
          <span className="font-semibold font-mono text-foreground">
            {order?.id.slice(0, 8)}
          </span>{" "}
          and refund all associated quantities back to the product stock
          inventory.
        </>
      }
      cancelText="Close"
      confirmText="Confirm Cancellation"
      onCancel={onClose}
      onConfirm={() => order && onConfirm(order)}
      isConfirmDestructive={true}
      className="sm:max-w-[400px]"
    />
  );
}
