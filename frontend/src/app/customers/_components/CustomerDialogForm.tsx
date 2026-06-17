"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { CustomerFormSchema, CustomerFormData } from "@/schemas/customer";
import { cn } from "@/lib/utils";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BaseDialog } from "@/components/shared/BaseDialog";
import { DialogFooter, DialogClose } from "@/components/ui/dialog";

interface CustomerDialogFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CustomerFormData) => void;
  isSubmitting: boolean;
}

export function CustomerDialogForm({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: CustomerDialogFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(CustomerFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
    },
  });

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      reset({
        fullName: "",
        email: "",
        phone: "",
      });
    }
  }, [open, reset]);

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add Customer"
      description="Register a new client profile. Email address must be globally unique."
      className="sm:max-w-100"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
        {/* Full Name */}
        <div className="space-y-1">
          <Label
            htmlFor="fullName"
            className="text-xs font-semibold text-foreground"
          >
            Customer Full Name
          </Label>
          <Input
            id="fullName"
            type="text"
            placeholder="e.g. Alice Cooper"
            {...register("fullName")}
            className={cn(
              "border-border bg-background text-sm focus-visible:ring-primary",
              errors.fullName &&
                "border-destructive focus-visible:ring-destructive",
            )}
          />
          {errors.fullName && (
            <p className="text-[11px] font-medium text-destructive">
              {errors.fullName.message}
            </p>
          )}
        </div>

        {/* Email Address */}
        <div className="space-y-1">
          <Label
            htmlFor="email"
            className="text-xs font-semibold text-foreground"
          >
            Email Address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="e.g. alice@example.com"
            {...register("email")}
            className={cn(
              "border-border bg-background text-sm focus-visible:ring-primary",
              errors.email &&
                "border-destructive focus-visible:ring-destructive",
            )}
          />
          {errors.email && (
            <p className="text-[11px] font-medium text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div className="space-y-1">
          <Label
            htmlFor="phone"
            className="text-xs font-semibold text-foreground"
          >
            Phone Number
          </Label>
          <Input
            id="phone"
            type="text"
            placeholder="e.g. +1-555-0199 (Optional)"
            {...register("phone")}
            className={cn(
              "border-border bg-background text-sm focus-visible:ring-primary",
              errors.phone &&
                "border-destructive focus-visible:ring-destructive",
            )}
          />
          {errors.phone && (
            <p className="text-[11px] font-medium text-destructive">
              {errors.phone.message}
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
            {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Add Customer
          </Button>
        </DialogFooter>
      </form>
    </BaseDialog>
  );
}
