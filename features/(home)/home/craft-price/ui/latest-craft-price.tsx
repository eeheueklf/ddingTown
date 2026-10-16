"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { useLatestCraftPrice } from "../hooks/use-latest-craft-price";
import { useUser } from "@/features/_layouts/hooks/useUser";
import { ITEM_IMAGES } from "@/lib/data/fisher_crafts";

function formatPrice(price: number) {
  return price.toLocaleString("ko-KR") + "원";
}

export function LatestCraftPrice() {
  const { user } = useUser();
  const { data: top, isLoading } = useLatestCraftPrice();

  if (user?.primary_job !== 'fisher') return null;

  if (isLoading) {
    return (
      <Link href="/fisher/craft/price">
        <section className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl px-4 py-3 shadow-sm hover:bg-card/60 transition-colors">
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-20 bg-secondary/50 rounded animate-pulse" />
            <div className="h-4 w-32 bg-secondary/50 rounded animate-pulse" />
          </div>
        </section>
      </Link>
    );
  }

  if (!top) return null;

  const imgSrc = ITEM_IMAGES[top.name];

  return (
    <Link href="/fisher/craft/price">
      <section className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl px-4 py-3 shadow-sm hover:bg-card/60 transition-colors group">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-muted-foreground leading-none mb-1">공예품 최고 시세</p>
          <div className="flex items-center gap-1.5">
            {imgSrc && (
              <Image src={imgSrc} alt={top.name} width={20} height={20} className="rounded size-5 object-contain" />
            )}
            <span className="text-sm font-semibold truncate">{top.name}</span>
            <span className="text-sm font-bold text-blue-400 shrink-0">{formatPrice(top.price)}</span>
            <span className="text-xs text-muted-foreground shrink-0">({(top.ratio * 100).toFixed(0)}%)</span>
          </div>
        </div>

        <ChevronRight className="size-4 text-muted-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
      </section>
    </Link>
  );
}
