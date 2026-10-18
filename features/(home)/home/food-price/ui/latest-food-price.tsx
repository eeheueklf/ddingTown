"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { useLatestFoodPrice } from "../hooks/use-latest-food-price";
import { useUser } from "@/features/_layouts/hooks/useUser";

function formatPrice(price: number) {
  return price.toLocaleString("ko-KR") + "원";
}

export function LatestFoodPrice() {
  const { user } = useUser();
  const { data, isLoading } = useLatestFoodPrice();

  if (user?.primary_job !== "farmer") return null;

  if (isLoading) {
    return (
      <Link href="/farmer/seed/price">
        <section className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl px-4 py-3 shadow-sm hover:bg-card/60 transition-colors">
          <div className="flex-1 grid grid-cols-2 gap-3">
            {[0, 1].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="h-3 w-20 bg-secondary/50 rounded animate-pulse" />
                <div className="h-4 w-32 bg-secondary/50 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </section>
      </Link>
    );
  }

  if (!data?.all && !data?.epic) return null;

  return (
    <Link href="/farmer/seed/price">
      <section className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl px-4 py-3 shadow-sm hover:bg-card/60 transition-colors group">
        <div className="flex-1 min-w-0 grid grid-cols-2 gap-3">
          {data.all && (
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground leading-none mb-1">일반 최고 시세</p>
              <div className="flex items-center gap-1.5 flex-wrap">
                <Image src={data.all.image} alt={data.all.name} width={20} height={20} className="rounded size-5 object-contain shrink-0" />
                <span className="text-sm font-semibold truncate">{data.all.name}</span>
                <span className="text-sm font-bold text-green-400 shrink-0">{formatPrice(data.all.price)}</span>
                <span className="text-xs text-muted-foreground shrink-0">({(data.all.ratio * 100).toFixed(0)}%)</span>
              </div>
            </div>
          )}
          {data.epic && (
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground leading-none mb-1">에픽 최고 시세</p>
              <div className="flex items-center gap-1.5 flex-wrap">
                <Image src={data.epic.image} alt={data.epic.name} width={20} height={20} className="rounded size-5 object-contain shrink-0" />
                <span className="text-sm font-semibold truncate">{data.epic.name}</span>
                <span className="text-sm font-bold text-purple-400 shrink-0">{formatPrice(data.epic.price)}</span>
                <span className="text-xs text-muted-foreground shrink-0">({(data.epic.ratio * 100).toFixed(0)}%)</span>
              </div>
            </div>
          )}
        </div>
        <ChevronRight className="size-4 text-muted-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
      </section>
    </Link>
  );
}
