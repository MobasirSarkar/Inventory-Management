"use client";

import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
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

interface ProductFilterBarProps {
  search: string;
  setSearch: (search: string) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
}

export function ProductFilterBar({
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  statusFilter,
  setStatusFilter,
}: ProductFilterBarProps) {
  return (
    <div className="py-4 px-5 bg-transparent flex flex-col md:flex-row items-center gap-3 border-b border-border/40">
      {/* Search */}
      <div className="relative w-full md:flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-10 border-border bg-background focus-visible:ring-primary text-sm placeholder:text-muted-foreground/70"
        />
      </div>

      {/* Category Dropdown */}
      <div className="w-full md:w-56">
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full h-10 border-border bg-background text-sm">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all" className="text-sm">
              All Categories
            </SelectItem>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat} className="text-sm">
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Status Dropdown */}
      <div className="w-full md:w-48">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full h-10 border-border bg-background text-sm">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all" className="text-sm">
              All Status
            </SelectItem>
            <SelectItem value="in_stock" className="text-sm">
              In Stock
            </SelectItem>
            <SelectItem value="low_stock" className="text-sm">
              Low Stock
            </SelectItem>
            <SelectItem value="out_of_stock" className="text-sm">
              Out of Stock
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
