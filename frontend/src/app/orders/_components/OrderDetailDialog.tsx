"use client";

import React from "react";
import { Receipt, User, Calendar, DollarSign } from "lucide-react";
import { Order } from "@/schemas/order";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BaseDialog } from "@/components/shared/BaseDialog";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface OrderDetailDialogProps {
  order: Order | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OrderDetailDialog({
  order,
  open,
  onOpenChange,
}: OrderDetailDialogProps) {
  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        <span className="flex items-center gap-2">
          <Receipt className="h-5 w-5 text-primary" />
          Order Detail Summary
        </span>
      }
      description="Detailed transaction records and product items checkout values."
      className="sm:max-w-[500px]"
    >
      {order && (
        <div className="space-y-4 pt-2.5">
            <div className="grid grid-cols-2 gap-4 text-sm bg-muted/20 p-3.5 rounded-lg border border-border/30">
              <div className="space-y-1 select-none">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <User className="h-3 w-3" /> Customer
                </span>
                <p className="font-semibold">{order.customer_name}</p>
              </div>
              <div className="space-y-1 select-none">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Date Placed
                </span>
                <p className="font-semibold text-xs">
                  {formatDate(order.created_at, true)}
                </p>
              </div>
              <div className="space-y-1 select-none">
                <span className="text-xs text-muted-foreground">Status</span>
                <div>
                  {order.status === "COMPLETED" ? (
                    <Badge
                      variant="secondary"
                      className="bg-success/15 text-success border border-success/20 text-[10px] font-bold"
                    >
                      COMPLETED
                    </Badge>
                  ) : (
                    <Badge
                      variant="destructive"
                      className="bg-destructive/15 text-destructive border border-destructive/20 text-[10px] font-bold"
                    >
                      CANCELLED
                    </Badge>
                  )}
                </div>
              </div>
              <div className="space-y-1 select-none">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <DollarSign className="h-3 w-3" /> Total Invoice
                </span>
                <p className="font-bold text-primary">
                  {formatCurrency(order.total_amount)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-muted-foreground select-none">
                Line Items
              </span>
              <div className="border border-border/40 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/10">
                    <TableRow className="border-border">
                      <TableHead className="text-xs font-semibold text-muted-foreground py-2.5">
                        Product
                      </TableHead>
                      <TableHead className="w-[80px] text-center text-xs font-semibold text-muted-foreground py-2.5">
                        Qty
                      </TableHead>
                      <TableHead className="w-[100px] text-right text-xs font-semibold text-muted-foreground py-2.5">
                        Unit Price
                      </TableHead>
                      <TableHead className="w-[110px] text-right text-xs font-semibold text-muted-foreground py-2.5">
                        Subtotal
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.items.map((item) => (
                      <TableRow
                        key={item.id}
                        className="border-border hover:bg-transparent"
                      >
                        <TableCell className="font-medium text-xs py-2">
                          {item.product_name}
                        </TableCell>
                        <TableCell className="text-center text-xs py-2">
                          {item.quantity}
                        </TableCell>
                        <TableCell className="text-right text-xs py-2">
                          {formatCurrency(item.unit_price)}
                        </TableCell>
                        <TableCell className="text-right text-xs py-2 font-semibold">
                          {formatCurrency(item.subtotal)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <DialogClose asChild>
                <Button
                  variant="outline"
                  className="border-border hover:bg-accent text-xs px-4 py-2"
                >
                  Close
                </Button>
              </DialogClose>
            </DialogFooter>
        </div>
      )}
    </BaseDialog>
  );
}
