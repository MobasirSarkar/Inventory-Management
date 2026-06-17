"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  AlertTriangle, 
  CheckCircle,
  XCircle,
  DollarSign,
  TrendingUp,
  Package,
  Layers,
  Award,
  Clock,
  RefreshCw,
  Users,
  ShoppingCart
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SidebarLayout } from "@/components/shared/SidebarLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { SubNavigationTabs } from "@/components/shared/SubNavigationTabs";
import { MetricsCard } from "@/components/shared/MetricsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiService } from "@/services/apiService";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  // Dynamically set page title
  React.useEffect(() => {
    document.title = "Dashboard | NexusFlow";
  }, []);

  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Fetch dashboard metrics (Valkey cached/live sync)
  const { data: metrics, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["dashboardMetrics"],
    queryFn: () => apiService.getDashboardMetrics(),
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const startTime = Date.now();
    await refetch();
    const elapsed = Date.now() - startTime;
    const minimumDelay = 700; // 700ms minimum for visible animation
    const remainingTime = Math.max(0, minimumDelay - elapsed);
    setTimeout(() => {
      setIsRefreshing(false);
    }, remainingTime);
  };

  const cards = [
    {
      title: "Total Products",
      value: metrics?.total_products,
      description: "Unique items in catalog",
      icon: Package,
      color: "text-foreground",
      bg: "bg-muted/40",
      border: "border-border",
    },
    {
      title: "Total Customers",
      value: metrics?.total_customers,
      description: "Registered directory size",
      icon: Users,
      color: "text-foreground",
      bg: "bg-muted/40",
      border: "border-border",
    },
    {
      title: "Total Orders",
      value: metrics?.total_orders,
      description: "Lifetime order count",
      icon: ShoppingCart,
      color: "text-foreground",
      bg: "bg-muted/40",
      border: "border-border",
    },
    {
      title: "Total Value",
      value: metrics?.total_value !== undefined 
        ? `$${metrics.total_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : "$0.00",
      description: "Current catalog valuation",
      icon: DollarSign,
      color: "text-foreground",
      bg: "bg-muted/40",
      border: "border-border",
    },
    {
      title: "Low Stock Alerts",
      value: metrics?.low_stock_alerts,
      description: "Items below reorder threshold",
      icon: AlertTriangle,
      color: "text-warning",
      bg: "bg-warning/10",
      border: "border-warning/30",
    },
    {
      title: "Out of Stock",
      value: metrics?.out_of_stock,
      description: "Items needing urgent restocking",
      icon: XCircle,
      color: "text-destructive",
      bg: "bg-destructive/10",
      border: "border-destructive/30",
    },
    {
      title: "Stock Health",
      value: metrics?.stock_health !== undefined ? `${metrics.stock_health}%` : "0%",
      description: "Percentage in healthy stock",
      icon: CheckCircle,
      color: "text-success",
      bg: "bg-success/10",
      border: "border-success/30",
    },
    {
      title: "Reorder Cost",
      value: metrics?.reorder_cost !== undefined 
        ? `$${metrics.reorder_cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : "$0.00",
      description: "Estimated restock expenses",
      icon: DollarSign,
      color: "text-foreground",
      bg: "bg-muted/40",
      border: "border-border",
    },
  ];

  // Maximum value for category bar widths
  const maxCategoryValue = metrics?.categories 
    ? Math.max(...metrics.categories.map((c) => c.total_value), 1)
    : 1;

  // Stock health status counts
  const totalItems = metrics?.total_products || 0;
  const lowStock = metrics?.low_stock_alerts || 0;
  const outOfStock = metrics?.out_of_stock || 0;
  const healthy = Math.max(0, totalItems - lowStock - outOfStock);

  const healthyPct = totalItems > 0 ? Math.round((healthy / totalItems) * 100) : 0;
  const lowStockPct = totalItems > 0 ? Math.round((lowStock / totalItems) * 100) : 0;
  const outOfStockPct = totalItems > 0 ? Math.round((outOfStock / totalItems) * 100) : 0;

  return (
    <SidebarLayout>
      <div className={cn("space-y-8 animate-in fade-in duration-500 pb-12 transition-all duration-300", (isRefreshing || isFetching) && "opacity-75 duration-200")}>
        
        {/* Header Block */}
        <PageHeader>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || isFetching}
            className="text-xs active:scale-95 border-border bg-card hover:bg-accent text-foreground transition-all duration-300 flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", (isRefreshing || isFetching) && "animate-spin")} />
            Refresh Data
          </Button>
        </PageHeader>

        {/* Sub Navigation Tabs */}
        <SubNavigationTabs />

        {/* 8-Card metrics grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="border-border bg-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-7 w-7 rounded-full" />
                  </CardHeader>
                  <CardContent className="space-y-1.5">
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-3 w-32" />
                  </CardContent>
                </Card>
              ))
            : cards.map((card) => (
                <MetricsCard
                  key={card.title}
                  title={card.title}
                  value={card.value}
                  description={card.description}
                  icon={card.icon}
                  color={card.color}
                  bg={card.bg}
                  border={card.border}
                />
              ))}
        </div>

        {/* Middle Visual Section: Category breakdown and Stock Status */}
        <div className="grid gap-6 md:grid-cols-2">
          
          {/* Left Card: Inventory by Category */}
          <Card className="border-border bg-card shadow-sm">
            <CardHeader className="pb-3 border-b border-border/40 select-none">
              <CardTitle className="text-[16px] font-bold tracking-tight flex items-center gap-2">
                <Layers className="h-4.5 w-4.5 text-primary" />
                Inventory by Category
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-5">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between"><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-16" /></div>
                    <Skeleton className="h-2 w-full rounded" />
                  </div>
                ))
              ) : !metrics?.categories.length ? (
                <div className="text-center py-8 text-xs text-muted-foreground select-none">No categories data.</div>
              ) : (
                metrics.categories.map((cat) => {
                  const percentWidth = (cat.total_value / maxCategoryValue) * 100;
                  return (
                    <div key={cat.category} className="space-y-1.5 group">
                      <div className="flex justify-between items-baseline text-xs font-semibold">
                        <div className="flex items-center gap-2">
                          <span className="text-foreground text-[13px]">{cat.category}</span>
                          <span className="text-[10px] font-medium bg-muted text-muted-foreground px-1.5 py-0.5 rounded-md">
                            {cat.count} items
                          </span>
                        </div>
                        <span className="text-foreground text-[13px]">
                          ${cat.total_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      {/* Bar indicator */}
                      <div className="h-2 w-full bg-secondary/60 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-1000 ease-out group-hover:brightness-105"
                          style={{ width: `${percentWidth}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-muted-foreground select-none">
                        Total quantity: {cat.total_quantity} units
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Right Card: Stock Status Distribution */}
          <Card className="border-border bg-card shadow-sm">
            <CardHeader className="pb-3 border-b border-border/40 select-none">
              <CardTitle className="text-[16px] font-bold tracking-tight flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-primary" />
                Stock Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-6">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-6 w-full rounded" />
                  <Skeleton className="h-12 w-full rounded" />
                  <div className="grid grid-cols-3 gap-3"><Skeleton className="h-16 rounded" /><Skeleton className="h-16 rounded" /><Skeleton className="h-16 rounded" /></div>
                </div>
              ) : (
                <>
                  {/* Segmented Progress Bar */}
                  <div className="h-5.5 w-full bg-muted rounded-lg overflow-hidden flex select-none">
                    {healthyPct > 0 && (
                      <div 
                        className="bg-success text-[10px] font-bold text-success-foreground flex items-center justify-center transition-all duration-500"
                        style={{ width: `${healthyPct}%` }}
                        title={`Healthy: ${healthyPct}%`}
                      >
                        {healthyPct >= 10 ? `${healthyPct}%` : ""}
                      </div>
                    )}
                    {lowStockPct > 0 && (
                      <div 
                        className="bg-warning text-[10px] font-bold text-warning-foreground flex items-center justify-center transition-all duration-500"
                        style={{ width: `${lowStockPct}%` }}
                        title={`Low Stock: ${lowStockPct}%`}
                      >
                        {lowStockPct >= 10 ? `${lowStockPct}%` : ""}
                      </div>
                    )}
                    {outOfStockPct > 0 && (
                      <div 
                        className="bg-destructive text-[10px] font-bold text-destructive-foreground flex items-center justify-center transition-all duration-500"
                        style={{ width: `${outOfStockPct}%` }}
                        title={`Out of Stock: ${outOfStockPct}%`}
                      >
                        {outOfStockPct >= 10 ? `${outOfStockPct}%` : ""}
                      </div>
                    )}
                  </div>

                  {/* Distribution labels */}
                  <div className="space-y-2 text-xs font-semibold border-b border-border/30 pb-4 select-none">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <span className="h-2.5 w-2.5 rounded-full bg-success" />
                        <span>In Stock</span>
                      </div>
                      <span className="text-foreground">{healthy} products <span className="text-muted-foreground font-normal ml-1">({healthyPct}%)</span></span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <span className="h-2.5 w-2.5 rounded-full bg-warning" />
                        <span>Low Stock</span>
                      </div>
                      <span className="text-foreground">{lowStock} products <span className="text-muted-foreground font-normal ml-1">({lowStockPct}%)</span></span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <span className="h-2.5 w-2.5 rounded-full bg-destructive" />
                        <span>Out of Stock</span>
                      </div>
                      <span className="text-foreground">{outOfStock} products <span className="text-muted-foreground font-normal ml-1">({outOfStockPct}%)</span></span>
                    </div>
                  </div>

                  {/* Metrics Icons panels */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-muted/20 border border-border/40 rounded-lg flex flex-col items-center justify-center text-center">
                      <CheckCircle className="h-5 w-5 text-success mb-1" />
                      <span className="text-[16px] font-bold text-foreground">{healthy}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">Healthy Stock</span>
                    </div>
                    <div className="p-3 bg-muted/20 border border-border/40 rounded-lg flex flex-col items-center justify-center text-center">
                      <AlertTriangle className="h-5 w-5 text-warning mb-1" />
                      <span className="text-[16px] font-bold text-foreground">{lowStock}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">Need Attention</span>
                    </div>
                    <div className="p-3 bg-muted/20 border border-border/40 rounded-lg flex flex-col items-center justify-center text-center">
                      <XCircle className="h-5 w-5 text-destructive mb-1" />
                      <span className="text-[16px] font-bold text-foreground">{outOfStock}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">Urgent</span>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Bottom Section: Top Suppliers and Recently Restocked */}
        <div className="grid gap-6 md:grid-cols-2">
          
          {/* Left Card: Top Suppliers by Value */}
          <Card className="border-border bg-card shadow-sm">
            <CardHeader className="pb-3 border-b border-border/40 select-none">
              <CardTitle className="text-[16px] font-bold tracking-tight flex items-center gap-2">
                <Award className="h-4.5 w-4.5 text-primary" />
                Top Suppliers by Value
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded-full" /><div className="space-y-1 flex-1"><Skeleton className="h-4 w-28" /><Skeleton className="h-3 w-16" /></div><Skeleton className="h-4 w-12" /></div>
                ))
              ) : !metrics?.suppliers.length ? (
                <div className="text-center py-8 text-xs text-muted-foreground select-none">No supplier data found.</div>
              ) : (
                metrics.suppliers.slice(0, 5).map((sup, idx) => {
                  const colors = [
                    "bg-amber-500/10 text-amber-600 border-amber-500/20",
                    "bg-slate-500/10 text-slate-600 border-slate-500/20",
                    "bg-orange-500/10 text-orange-600 border-orange-500/20",
                    "bg-muted text-muted-foreground border-border",
                    "bg-muted text-muted-foreground border-border"
                  ];
                  return (
                    <div key={sup.supplier} className="flex items-center justify-between py-1 border-b border-border/20 last:border-0 group">
                      <div className="flex items-center gap-3">
                        <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border ${colors[idx] || "bg-muted text-muted-foreground"}`}>
                          {idx + 1}
                        </div>
                        <div>
                          <div className="font-semibold text-xs text-foreground group-hover:text-primary transition-colors">
                            {sup.supplier}
                          </div>
                          <div className="text-[10px] text-muted-foreground select-none">
                            {sup.count} products
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-xs text-foreground">
                          ${sup.total_value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </span>
                        <span className="text-[10px] font-bold bg-muted text-muted-foreground px-2 py-0.5 rounded-full select-none">
                          {sup.percentage}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Right Card: Recently Restocked */}
          <Card className="border-border bg-card shadow-sm">
            <CardHeader className="pb-3 border-b border-border/40 select-none">
              <CardTitle className="text-[16px] font-bold tracking-tight flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-primary" />
                Recently Restocked
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded" /><div className="space-y-1 flex-1"><Skeleton className="h-4 w-28" /><Skeleton className="h-3 w-16" /></div><Skeleton className="h-4 w-12" /></div>
                ))
              ) : !metrics?.recent_restocked.length ? (
                <div className="text-center py-8 text-xs text-muted-foreground select-none">No restocked items found.</div>
              ) : (
                metrics.recent_restocked.map((prod) => (
                  <div key={prod.id} className="flex items-center justify-between py-1 border-b border-border/20 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded bg-muted/50 border border-border/40 text-muted-foreground shrink-0">
                        <Package className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-foreground">
                          {prod.name}
                        </div>
                        <div className="text-[10px] text-muted-foreground select-none">
                          {prod.sku} • {prod.category}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold bg-success/15 text-success border border-success/20 px-2 py-0.5 rounded-md select-none">
                        OK
                      </span>
                      <span className="font-bold text-xs text-foreground">
                        {prod.quantity} units
                      </span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

        </div>

      </div>
    </SidebarLayout>
  );
}
