"use client";

import {
  INSCRIPTION_JOBS,
  STONE_GRADES,
  STONE_STATS,
  inscriptionStoneImage,
  inscriptionStoneKey,
  type InscriptionJob,
} from "@/lib/data/inscription";
import type { StoneCounts } from "../lib/calculate-stone-revenue";

type Props = {
  jobId: InscriptionJob;
  counts: StoneCounts;
  onChange: (itemKey: string, count: number) => void;
};

const GRID = "grid grid-cols-[minmax(0,1fr)_repeat(3,56px)] sm:grid-cols-[minmax(0,1fr)_repeat(3,64px)] gap-2 sm:gap-3 items-center";

export function StoneInputSection({ jobId, counts, onChange }: Props) {
  const job = INSCRIPTION_JOBS.find((j) => j.id === jobId)!;

  return (
    <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">
      <h2 className="text-sm font-bold text-foreground">보유 각인석</h2>
      <div className="space-y-2">
        <div className={GRID}>
          <div />
          {STONE_GRADES.map((grade) => (
            <div key={grade} className="flex flex-col items-center gap-0.5">
              <img
                src={inscriptionStoneImage(jobId, grade)}
                alt=""
                width={18}
                height={18}
                className="object-contain [image-rendering:pixelated]"
              />
              <span className="text-[10px] font-semibold text-muted-foreground">{STONE_STATS[grade].label}</span>
            </div>
          ))}
        </div>
        {Object.entries(job.meta).map(([engraving, meta]) => (
          <div key={engraving} className={GRID}>
            <span className="text-xs font-medium text-foreground truncate">{meta.name}</span>
            {STONE_GRADES.map((grade) => {
              const key = inscriptionStoneKey(jobId, engraving, grade);
              return (
                <input
                  key={key}
                  type="number"
                  min={0}
                  placeholder="0"
                  aria-label={`${STONE_STATS[grade].label} ${meta.name} 각인석 개수`}
                  value={counts[key] ?? ""}
                  onChange={(e) => onChange(key, Number(e.target.value))}
                  className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
