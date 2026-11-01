"use client";

import Link from "next/link";
import Image from "next/image";
import { useLatestCraftPrice } from "../hooks/use-latest-craft-price";
import { useUser } from "@/features/_layouts/hooks/useUser";
import { ITEM_IMAGES } from "@/lib/data/fisher_crafts";

export function LatestCraftPrice() {
  const { user } = useUser();
  const isFisher = user?.primary_job === 'fisher';
  const { data: items, isLoading } = useLatestCraftPrice(isFisher);

  if (!isFisher) return null;
  if (isLoading) return null;
  if (!items || items.length === 0) return null;

  return (
    <Link
      href="/fisher/craft/price"
      className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-card/80 backdrop-blur-md px-2.5 py-1 shadow-sm hover:bg-card hover:border-blue-400/50 transition-colors"
      title="공예품 최고 시세"
    >
      {items.map((item) => {
        const imgSrc = ITEM_IMAGES[item.name];
        return (
          <span key={item.name} className="inline-flex items-center gap-1">
            {imgSrc && (
              <Image src={imgSrc} alt={item.name} width={16} height={16} className="rounded size-4 object-contain" />
            )}
            <span className="text-xs font-bold text-blue-400">{Math.floor(item.ratio * 100)}%</span>
          </span>
        );
      })}
    </Link>
  );
}
