"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Receipt,
  Menu,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";

interface SidebarLayoutProps {
  children: React.ReactNode;
}

export function SidebarLayout({ children }: SidebarLayoutProps) {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navigationItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Products", href: "/products", icon: ShoppingBag },
    { name: "Customers", href: "/customers", icon: Users },
    { name: "Orders", href: "/orders", icon: Receipt },
  ];

  const getPageTitle = () => {
    const activeItem = navigationItems.find(
      (item) =>
        item.href === pathname || (item.href !== "/" && pathname.startsWith(item.href))
    );
    return activeItem ? activeItem.name : "System";
  };

  const navLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1.5 px-3 py-4">
      {navigationItems.map((item) => {
        const isActive =
          item.href === pathname ||
          (item.href !== "/" && pathname.startsWith(item.href));
        
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => isMobile && setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3.5 px-3.5 py-3 rounded-lg text-[14px] font-medium transition-all duration-300 relative group active:scale-98",
              isActive
                ? "bg-primary text-primary-foreground font-semibold shadow-md shadow-primary/20"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <item.icon className="h-[18px] w-[18px] shrink-0" />
            <span
              className={cn(
                "transition-opacity duration-300",
                !sidebarOpen && !isMobile ? "md:opacity-0 md:w-0 md:pointer-events-none" : "opacity-100"
              )}
            >
              {item.name}
            </span>
            {/* Tooltip for collapsed sidebar */}
            {!sidebarOpen && !isMobile && (
              <span className="absolute left-16 bg-card text-card-foreground border border-border text-xs px-2.5 py-1.5 rounded-md shadow-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50 whitespace-nowrap">
                {item.name}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground transition-colors duration-300">
      
      {/* Desktop Sidebar (30% Secondary color context) */}
      <aside
        className={cn(
          "hidden md:flex flex-col bg-card border-r border-border transition-all duration-300 ease-in-out shrink-0 relative",
          sidebarOpen ? "w-[240px]" : "w-[68px]"
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center gap-2.5 px-5 border-b border-border select-none">
          <Logo className="h-6 w-6 shrink-0 transition-transform hover:rotate-12 duration-200" />
          <span
            className={cn(
              "font-bold text-[15px] tracking-wide transition-opacity duration-200 whitespace-nowrap",
              !sidebarOpen ? "opacity-0 w-0 pointer-events-none" : "opacity-100"
            )}
          >
            NEXUS<span className="text-primary">FLOW</span>
          </span>
        </div>

        {/* Sidebar Nav Links */}
        {navLinks(false)}

        {/* Collapse Button */}
        <Button
          variant="outline"
          size="icon"
          onClick={toggleSidebar}
          className="absolute -right-3.5 top-1/2 -translate-y-1/2 rounded-full h-7 w-7 border border-border bg-card shadow-sm hover:bg-accent active:scale-95"
        >
          {sidebarOpen ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
      </aside>

      {/* Mobile Drawer (Uses Sheet primitive) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[240px] p-0 bg-card border-r border-border">
          <div className="h-16 flex items-center gap-2.5 px-5 border-b border-border">
            <Logo className="h-6 w-6 shrink-0" />
            <span className="font-bold text-[15px] tracking-wide">
              NEXUS<span className="text-primary">FLOW</span>
            </span>
          </div>
          {navLinks(true)}
        </SheetContent>
      </Sheet>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header (30% Secondary color context) */}
        <header className="h-16 flex items-center justify-between px-5 md:px-6 bg-card border-b border-border transition-colors duration-300">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-[16px] md:text-[18px] font-semibold tracking-tight text-foreground select-none">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        {/* Page Content Body (60% Background color context) */}
        <main className="flex-1 overflow-y-auto p-5 md:p-8 bg-background transition-colors duration-300">
          <div className="max-w-[1400px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
