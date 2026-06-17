"use client";

import React from "react";
import { Customer } from "@/schemas/customer";
import { BaseAlertDialog } from "@/components/shared/BaseAlertDialog";

interface CustomerDeleteDialogProps {
  customer: Customer | null;
  onClose: () => void;
  onConfirm: (customer: Customer) => void;
}

export function CustomerDeleteDialog({
  customer,
  onClose,
  onConfirm,
}: CustomerDeleteDialogProps) {
  return (
    <BaseAlertDialog
      open={!!customer}
      onOpenChange={(open) => !open && onClose()}
      title="Remove Customer?"
      description={
        <>
          This will soft-delete the customer profile for{" "}
          <span className="font-semibold text-foreground">
            &#34;{customer?.full_name}&#34;
          </span>
          . They will be hidden from listings, but historical order transactions
          remain intact.
        </>
      }
      cancelText="Cancel"
      confirmText="Confirm Delete"
      onCancel={onClose}
      onConfirm={() => customer && onConfirm(customer)}
      isConfirmDestructive={true}
    />
  );
}
