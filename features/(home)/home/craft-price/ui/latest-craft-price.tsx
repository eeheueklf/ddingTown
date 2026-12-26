"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { useLatestCraftPrice } from "../hooks/use-latest-craft-price";
import { useUser } from "@/features/_layouts/hooks/useUser";
import { ITEM_IMAGES } from "@/lib/data/fisher_crafts";
import { formatDailyUpdateLabel } from "@/lib/utils/something";

export function LatestCraftPrice() {
  const { user, isLoading: isUserLoading } = useUser();
  const isVisible = !isUserLoading && (!user?.primary_job || user.primary_job === "fisher");
  const { data: items, isLoading } = useLatestCraftPrice(isVisible);

  if (!isVisible) return null;
  if (isLoading) return null;
  if (!items || items.length === 0) return null;

  return (
    <Link href="/fisher/craft/price" className="block">
      <section className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl px-4 py-3 shadow-sm hover:bg-card/60 transition-colors group">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-muted-foreground leading-none mb-2">공예품 시세 · {formatDailyUpdateLabel(items[0].updatedAt)}</p>
          <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap">
            {items.map((item) => {
              const imgSrc = ITEM_IMAGES[item.name];
              const percent = Math.floor(item.ratio * 100);
              return (
                <span key={item.name} className="inline-flex items-center gap-1.5">
                  {imgSrc && (
                    <Image src={imgSrc} alt={item.name} width={20} height={20} className="rounded size-5 object-contain shrink-0 [image-rendering:pixelated]" />
                  )}
                  <span className="text-sm font-semibold truncate">{item.name}</span>
                  <span className="text-sm font-bold text-blue-400 shrink-0 font-mono tabular-nums">{percent}%</span>
                </span>
              );
            })}
          </div>
        </div>
        <ChevronRight className="size-4 text-muted-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
      </section>
    </Link>
  );
}
