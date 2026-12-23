import {
  INSCRIPTION_JOBS,
  STONE_GRADES,
  inscriptionStoneImage,
  inscriptionStoneKey,
  type InscriptionJob,
  type StoneGrade,
} from "@/lib/data/inscription";

export type StoneCounts = Record<string, number>;

export type StoneRevenueRow = {
  key: string;
  name: string;
  image: string;
  count: number;
  revenue: number | null;
};

export type StoneRevenueGroup = {
  grade: StoneGrade;
  rows: StoneRevenueRow[];
  revenue: number;
};

export type StoneRevenueResult = {
  groups: StoneRevenueGroup[];
  totalRevenue: number;
  unpricedCount: number;
};

export function calculateStoneRevenue(
  counts: StoneCounts,
  prices: Record<string, { price: number }>,
  onlyJob: InscriptionJob | null = null,
): StoneRevenueResult {
  const jobs = onlyJob ? INSCRIPTION_JOBS.filter((job) => job.id === onlyJob) : INSCRIPTION_JOBS;
  const groups = STONE_GRADES.map((grade): StoneRevenueGroup => {
    const rows = jobs.flatMap((job) =>
      Object.entries(job.meta).flatMap(([engraving, meta]): StoneRevenueRow[] => {
        const key = inscriptionStoneKey(job.id, engraving, grade);
        const count = counts[key] ?? 0;
        if (count <= 0) return [];
        const price = prices[key]?.price;
        return [{
          key,
          name: meta.name,
          image: inscriptionStoneImage(job.id, grade),
          count,
          revenue: price === undefined ? null : price * count,
        }];
      }),
    );
    return {
      grade,
      rows,
      revenue: rows.reduce((sum, row) => sum + (row.revenue ?? 0), 0),
    };
  }).filter((group) => group.rows.length > 0);

  return {
    groups,
    totalRevenue: groups.reduce((sum, group) => sum + group.revenue, 0),
    unpricedCount: groups
      .flatMap((group) => group.rows)
      .reduce((sum, row) => sum + (row.revenue === null ? row.count : 0), 0),
  };
}
