"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { useLatestFoodPrice, type TopFoodItem } from "../hooks/use-latest-food-price";
import { useUser } from "@/features/_layouts/hooks/useUser";
import { cn } from "@/lib/utils/format";
import { formatCookUpdateLabel } from "@/lib/utils/something";

function FoodChip({ item, epic }: { item: TopFoodItem; epic: boolean }) {
  const percent = Math.floor(item.ratio * 100);
  return (
    <span className="inline-flex items-center gap-1.5">
      <Image src={item.image} alt={item.name} width={20} height={20} className="rounded size-5 object-contain shrink-0 [image-rendering:pixelated]" />
      <span className="text-sm font-semibold truncate">{item.name}</span>
      <span className={cn("text-sm font-bold shrink-0 font-mono tabular-nums", epic ? "text-purple-400" : "text-green-400")}>{percent}%</span>
    </span>
  );
}

export function LatestFoodPrice() {
  const { user, isLoading: isUserLoading } = useUser();
  const isVisible = !isUserLoading && (!user?.primary_job || user.primary_job === "farmer");
  const { data, isLoading } = useLatestFoodPrice(isVisible);

  if (!isVisible) return null;
  if (isLoading) return null;
  if (!data) return null;
  const hasNonEpic = data.nonEpic.length > 0;
  const hasEpic = data.epic.length > 0;
  if (!hasNonEpic && !hasEpic) return null;

  return (
    <Link href="/farmer/seed/price" className="block">
      <section className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl px-4 py-3 shadow-sm hover:bg-card/60 transition-colors group">
        <div className="flex-1 min-w-0 space-y-1.5">
          <p className="text-[11px] text-muted-foreground leading-none">요리 시세 · {formatCookUpdateLabel(data.updatedAt)}</p>
          {hasNonEpic && (
            <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap">
              <span className="text-[10px] font-bold tracking-wider text-green-500/80 shrink-0">일반</span>
              {data.nonEpic.map((item) => (
                <FoodChip key={item.name} item={item} epic={false} />
              ))}
            </div>
          )}
          {hasEpic && (
            <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap">
              <span className="text-[10px] font-bold tracking-wider text-purple-500/80 shrink-0">에픽</span>
              {data.epic.map((item) => (
                <FoodChip key={item.name} item={item} epic={true} />
              ))}
            </div>
          )}
        </div>
        <ChevronRight className="size-4 text-muted-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
      </section>
    </Link>
  );
}
