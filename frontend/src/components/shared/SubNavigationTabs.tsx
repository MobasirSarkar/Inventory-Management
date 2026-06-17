"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SubNavigationTabs() {
  const pathname = usePathname();

  const tabs = [
    { name: "Dashboard", href: "/" },
    { name: "Inventory", href: "/products" },
    { name: "Orders", href: "/orders" },
  ];

  return (
    <div className="flex items-center gap-1.5 border-b border-border/60 pb-3 select-none">
      {tabs.map((tab) => {
        const isActive = pathname === tab.href;
        return (
          <Link key={tab.href} href={tab.href}>
            <Button
              variant={isActive ? "default" : "ghost"}
              className={
                isActive
                  ? "text-xs font-semibold px-4.5 py-2 rounded-lg bg-card text-foreground border border-border shadow-sm hover:bg-muted active:scale-98 transition-all duration-300"
                  : "text-xs font-medium px-4.5 py-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-300"
              }
            >
              {tab.name}
            </Button>
          </Link>
        );
      })}
    </div>
  );
}
