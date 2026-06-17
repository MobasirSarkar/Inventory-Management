"use client";

import React, { useEffect } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Loader2, AlertCircle } from "lucide-react";
import { OrderFormSchema, OrderFormData } from "@/schemas/order";
import { Customer } from "@/schemas/customer";
import { Product } from "@/schemas/product";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  // DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

interface OrderDialogFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customers: Customer[] | undefined;
  products: Product[] | undefined;
  onSubmit: (data: OrderFormData) => void;
  isSubmitting: boolean;
}

export function OrderDialogForm({
  open,
  onOpenChange,
  customers,
  products,
  onSubmit,
  isSubmitting,
}: OrderDialogFormProps) {
  // React Hook Form for order checkout
  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<OrderFormData>({
    resolver: zodResolver(OrderFormSchema),
    defaultValues: {
      customerId: "",
      items: [{ productId: "", quantity: 1 }],
    },
  });

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      reset({
        customerId: "",
        items: [{ productId: "", quantity: 1 }],
      });
    }
  }, [open, reset]);

  // Field array for multi-product selection rows
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  // Watch form fields for live price totals calculation
  const watchedItems = useWatch({
    control,
    name: "items",
  });

  // Dynamic Total Amount Calculation
  const calculateTotal = () => {
    if (!watchedItems || !products) return 0;

    return watchedItems.reduce((acc, item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return acc;

      const qty = Number(item.quantity) || 0;
      return acc + product.price * qty;
    }, 0);
  };

  const selectedCustomerId = watch("customerId");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-137.5 bg-card border-border max-h-[85vh] flex flex-col p-0 shadow-lg">
        <DialogHeader className="p-5 pb-2 border-b border-border/40 shrink-0">
          <DialogTitle className="text-base font-semibold">
            New Checkout Order
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Assign client profile and select items. Available stock limits are
            checked dynamically.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          {/* Customer select */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">
              Customer
            </Label>
            <Select
              value={selectedCustomerId || ""}
              onValueChange={(val) =>
                setValue("customerId", val, { shouldValidate: true })
              }
            >
              <SelectTrigger className="text-smTrigger w-full h-10 border-border bg-background text-sm text-left flex justify-between items-center px-3 rounded-md">
                <SelectValue placeholder="Select a Customer Profile..." />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {customers?.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="text-sm">
                    {c.full_name} ({c.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.customerId && (
              <p className="text-[11px] font-medium text-destructive">
                {errors.customerId.message}
              </p>
            )}
          </div>

          <Separator className="border-border/40" />

          {/* Items Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground select-none">
                Cart Items
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ productId: "", quantity: 1 })}
                className="h-7 border-border hover:bg-accent text-xs flex items-center gap-1 active:scale-95 px-2.5 py-1"
              >
                <Plus className="h-3 w-3" /> Add Item
              </Button>
            </div>

            {fields.map((field, index) => {
              const selectedProdId = watchedItems?.[index]?.productId;
              const selectedProduct = products?.find(
                (p) => p.id === selectedProdId,
              );

              return (
                <div
                  key={field.id}
                  className="space-y-2 bg-muted/10 p-3 rounded-lg border border-border/30 relative"
                >
                  <div className="grid grid-cols-12 gap-3 items-end">
                    {/* Product selection */}
                    <div className="col-span-8 space-y-1">
                      <Label className="text-[11px] font-semibold text-muted-foreground">
                        Product
                      </Label>
                      <Select
                        value={selectedProdId || ""}
                        onValueChange={(val) => {
                          setValue(`items.${index}.productId`, val, {
                            shouldValidate: true,
                          });
                          setValue(`items.${index}.quantity`, 1); // Reset qty to 1 on product swap
                        }}
                      >
                        <SelectTrigger className="text-xsTrigger w-full h-9 border-border bg-background text-xs text-left flex justify-between items-center px-3 rounded-md">
                          <SelectValue placeholder="Select product..." />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {products?.map((p) => (
                            <SelectItem
                              key={p.id}
                              value={p.id}
                              disabled={p.stock_quantity <= 0}
                              className="text-xs"
                            >
                              {p.name} - ${p.price.toFixed(2)} (Stock:{" "}
                              {p.stock_quantity})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Quantity input */}
                    <div className="col-span-3 space-y-1">
                      <Label className="text-[11px] font-semibold text-muted-foreground">
                        Qty
                      </Label>
                      <Input
                        type="number"
                        min="1"
                        max={
                          selectedProduct
                            ? selectedProduct.stock_quantity
                            : undefined
                        }
                        placeholder="1"
                        {...register(`items.${index}.quantity`, {
                          valueAsNumber: true,
                        })}
                        className="border-border bg-background text-xs h-9"
                      />
                    </div>

                    {/* Remove Row Button */}
                    <div className="col-span-1 pb-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={fields.length === 1}
                        onClick={() => remove(index)}
                        className="h-8.5 w-8.5 rounded-full text-muted-foreground hover:text-destructive active:scale-95"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Item Pricing Summary and Stock warnings */}
                  {selectedProduct && (
                    <div className="flex items-center justify-between text-[11px] pt-1 text-muted-foreground select-none">
                      <span>
                        Unit Price: ${selectedProduct.price.toFixed(2)} |
                        Subtotal: $
                        {(
                          selectedProduct.price *
                          (Number(watchedItems?.[index]?.quantity) || 0)
                        ).toFixed(2)}
                      </span>

                      {Number(watchedItems?.[index]?.quantity) >
                        selectedProduct.stock_quantity && (
                        <span className="text-destructive font-semibold flex items-center gap-0.5">
                          <AlertCircle className="h-3 w-3" /> Exceeds stock (
                          {selectedProduct.stock_quantity})
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {errors.items && (
              <p className="text-[11px] font-medium text-destructive">
                {errors.items.message}
              </p>
            )}
          </div>

          {/* Total Summary Footer */}
          <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg flex items-center justify-between select-none">
            <span className="font-semibold text-sm">
              Estimated Total Amount:
            </span>
            <span className="text-lg font-bold text-primary">
              $
              {calculateTotal().toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          <div className="pt-3 border-t border-border/40 flex items-center justify-end gap-2 shrink-0">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="border-border hover:bg-accent text-xs px-4 py-2 font-semibold"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary text-primary-foreground hover:brightness-105 active:brightness-95 text-xs font-semibold flex items-center gap-2 px-4 py-2"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Place Order
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
