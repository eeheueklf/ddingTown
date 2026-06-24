"use client";

import { RevenueClient } from "@/features/(fisher)/fisher/revenue/ui/revenue-client";

export function RevenueTabsPage() {
  return (
    <div className="min-h-screen text-foreground font-sans">
      <div className="px-4 md:px-8 pt-6 md:pt-8 pb-8">
        <div className="max-w-5xl mx-auto">
          <RevenueClient />
        </div>
      </div>
    </div>
  );
}
