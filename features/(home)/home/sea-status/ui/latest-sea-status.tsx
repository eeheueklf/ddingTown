"use client";

import Link from "next/link";
import { useLatestSeaStatus } from "../hooks/use-latest-sea-status";
import { BOAT_FISHING_AREAS, SEA_STATUS_NORMAL } from "@/lib/data/fisher_boat_fishing";
import { formatDailyUpdateLabel } from "@/lib/utils/something";

export function LatestSeaStatus() {
  const { data, isLoading } = useLatestSeaStatus(true);

  if (isLoading) return null;
  if (!data || data.length === 0) return null;

  const available = data
    .filter((r) => r.status === SEA_STATUS_NORMAL)
    .map((r) => BOAT_FISHING_AREAS.find((a) => a.id === r.areaId))
    .filter((a): a is NonNullable<typeof a> => !!a);

  if (available.length === 0) return null;

  const oldestDetectedAt = data.reduce(
    (oldest, r) => (new Date(r.detectedAt) < new Date(oldest) ? r.detectedAt : oldest),
    data[0].detectedAt,
  );

  return (
    <section className="w-full rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl px-4 py-3 shadow-sm mt-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[11px] text-muted-foreground leading-none">열린 해역 · {formatDailyUpdateLabel(oldestDetectedAt)}</p>
        <Link
          href="/fisher/boat-fishing"
          className="text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          자세히 →
        </Link>
      </div>
      <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap">
        {available.map((area) => (
          <span key={area.id} className="inline-flex items-center gap-1.5">
            <span className="text-base shrink-0 w-5 text-center leading-none" aria-hidden>
              {area.emoji}
            </span>
            <span className="text-sm font-semibold truncate">{area.label}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
