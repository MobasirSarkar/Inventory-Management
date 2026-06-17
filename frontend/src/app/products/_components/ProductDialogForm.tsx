"use client";

import React, { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { ProductFormSchema, ProductFormData, Product } from "@/schemas/product";
import { cn } from "@/lib/utils";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BaseDialog } from "@/components/shared/BaseDialog";
import { DialogFooter, DialogClose } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIES = [
  "Electronics",
  "Furniture",
  "Office Supplies",
  "Clothing",
  "Food & Beverage",
  "Tools",
];

const SUPPLIERS = [
  "Tech Distributors",
  "Acme Corp",
  "Premium Goods",
  "Global Supplies",
  "Import Export Co",
];

interface ProductDialogFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct: Product | null;
  onSubmit: (data: ProductFormData) => void;
  isSubmitting: boolean;
}

export function ProductDialogForm({
  open,
  onOpenChange,
  editingProduct,
  onSubmit,
  isSubmitting,
}: ProductDialogFormProps) {
  // Setup react-hook-form
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(ProductFormSchema),
    defaultValues: {
      sku: "",
      name: "",
      price: 0.01,
      stockQuantity: 0,
      category: "",
      reorderPoint: 10,
      supplier: "",
    },
  });

  // Watch fields to trigger select input styles
  const selectedCategory = useWatch({ control, name: "category" });
  const selectedSupplier = useWatch({ control, name: "supplier" });

  // Reset form values on open changes
  useEffect(() => {
    if (open) {
      if (editingProduct) {
        reset({
          sku: editingProduct.sku,
          name: editingProduct.name,
          price: editingProduct.price,
          stockQuantity: editingProduct.stock_quantity,
          category: editingProduct.category,
          reorderPoint: editingProduct.reorder_point,
          supplier: editingProduct.supplier,
        });
      } else {
        reset({
          sku: "",
          name: "",
          price: 0.01,
          stockQuantity: 0,
          category: "",
          reorderPoint: 10,
          supplier: "",
        });
      }
    }
  }, [open, editingProduct, reset]);

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editingProduct ? "Edit Product" : "Add Product"}
      description={
        editingProduct
          ? "Update this product's properties. All changes are validated."
          : "Create a new product record in the catalog database."
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {/* SKU */}
          <div className="space-y-1">
            <Label htmlFor="sku" className="text-xs font-semibold text-foreground">
              SKU Code
            </Label>
            <Input
              id="sku"
              type="text"
              disabled={!!editingProduct} // SKU locked on edit
              placeholder="e.g. ELC-011"
              {...register("sku")}
              className={cn(
                "border-border bg-background text-sm focus-visible:ring-primary font-mono",
                errors.sku && "border-destructive focus-visible:ring-destructive"
              )}
            />
            {errors.sku && (
              <p className="text-[11px] font-medium text-destructive">
                {errors.sku.message}
              </p>
            )}
          </div>

          {/* Name */}
          <div className="space-y-1">
            <Label htmlFor="name" className="text-xs font-semibold text-foreground">
              Product Name
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="e.g. Ergonomic Keyboard"
              {...register("name")}
              className={cn(
                "border-border bg-background text-sm focus-visible:ring-primary",
                errors.name && "border-destructive focus-visible:ring-destructive"
              )}
            />
            {errors.name && (
              <p className="text-[11px] font-medium text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1">
            <Label htmlFor="category" className="text-xs font-semibold text-foreground">
              Category
            </Label>
            <Select
              value={selectedCategory || ""}
              onValueChange={(val) => setValue("category", val, { shouldValidate: true })}
            >
              <SelectTrigger
                className={cn(
                  "border-border bg-background text-smTrigger w-full h-10 border-border bg-background text-sm text-left flex justify-between items-center px-3 rounded-md",
                  errors.category && "border-destructive"
                )}
              >
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat} className="text-sm">
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && (
              <p className="text-[11px] font-medium text-destructive">
                {errors.category.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Price */}
            <div className="space-y-1">
              <Label htmlFor="price" className="text-xs font-semibold text-foreground">
                Price ($)
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register("price", { valueAsNumber: true })}
                className={cn(
                  "border-border bg-background text-sm focus-visible:ring-primary",
                  errors.price && "border-destructive focus-visible:ring-destructive"
                )}
              />
              {errors.price && (
                <p className="text-[11px] font-medium text-destructive">
                  {errors.price.message}
                </p>
              )}
            </div>

            {/* Stock Quantity */}
            <div className="space-y-1">
              <Label htmlFor="stockQuantity" className="text-xs font-semibold text-foreground">
                Stock Count
              </Label>
              <Input
                id="stockQuantity"
                type="number"
                placeholder="0"
                {...register("stockQuantity", { valueAsNumber: true })}
                className={cn(
                  "border-border bg-background text-sm focus-visible:ring-primary",
                  errors.stockQuantity && "border-destructive focus-visible:ring-destructive"
                )}
              />
              {errors.stockQuantity && (
                <p className="text-[11px] font-medium text-destructive">
                  {errors.stockQuantity.message}
                </p>
              )}
            </div>

            {/* Reorder Point */}
            <div className="space-y-1">
              <Label htmlFor="reorderPoint" className="text-xs font-semibold text-foreground">
                Reorder Point
              </Label>
              <Input
                id="reorderPoint"
                type="number"
                placeholder="10"
                {...register("reorderPoint", { valueAsNumber: true })}
                className={cn(
                  "border-border bg-background text-sm focus-visible:ring-primary",
                  errors.reorderPoint && "border-destructive focus-visible:ring-destructive"
                )}
              />
              {errors.reorderPoint && (
                <p className="text-[11px] font-medium text-destructive">
                  {errors.reorderPoint.message}
                </p>
              )}
            </div>
          </div>

          {/* Supplier Dropdown */}
          <div className="space-y-1">
            <Label htmlFor="supplier" className="text-xs font-semibold text-foreground">
              Supplier
            </Label>
            <Select
              value={selectedSupplier || ""}
              onValueChange={(val) => setValue("supplier", val, { shouldValidate: true })}
            >
              <SelectTrigger
                className={cn(
                  "border-border bg-background text-smTrigger w-full h-10 border-border bg-background text-sm text-left flex justify-between items-center px-3 rounded-md",
                  errors.supplier && "border-destructive"
                )}
              >
                <SelectValue placeholder="Select a supplier" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {SUPPLIERS.map((sup) => (
                  <SelectItem key={sup} value={sup} className="text-sm">
                    {sup}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.supplier && (
              <p className="text-[11px] font-medium text-destructive">
                {errors.supplier.message}
              </p>
            )}
          </div>

          <DialogFooter className="pt-4 gap-2 sm:gap-0">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="border-border hover:bg-accent text-xs font-semibold px-4 py-2"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary text-primary-foreground hover:brightness-105 active:brightness-95 text-xs font-semibold flex items-center gap-2 px-4 py-2"
            >
              {isSubmitting && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              {editingProduct ? "Save Changes" : "Create Product"}
            </Button>
          </DialogFooter>
        </form>
    </BaseDialog>
  );
}
