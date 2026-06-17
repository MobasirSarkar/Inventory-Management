"use client";

import React from "react";
import { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MetricsCardProps {
  title: string;
  value: string | number | undefined;
  description: string;
  icon: LucideIcon;
  color?: string;
  bg?: string;
  border?: string;
}

export function MetricsCard({
  title,
  value,
  description,
  icon: Icon,
  color = "text-foreground",
  bg = "bg-muted/40",
  border = "border-border",
}: MetricsCardProps) {
  return (
    <Card
      className={`bg-card ${border} transition-all duration-300 hover:shadow-md group relative overflow-hidden`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
        <CardTitle className="text-[13px] font-medium text-muted-foreground select-none">
          {title}
        </CardTitle>
        <div
          className={`p-1.5 rounded-lg ${bg} ${color} transition-transform duration-300 group-hover:scale-105`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent className="space-y-0.5">
        <div className="text-[22px] md:text-2xl font-bold tracking-tight text-foreground">
          {value ?? 0}
        </div>
        <p className="text-[11px] text-muted-foreground select-none">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
