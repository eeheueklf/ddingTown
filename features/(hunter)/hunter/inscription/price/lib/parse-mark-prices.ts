import {
  INSCRIPTION_JOBS,
  STONE_GRADES,
  STONE_STATS,
  inscriptionStoneKey,
} from "@/lib/data/inscription";

export type ParsedMarkPrice = { itemKey: string; name: string; price: number };

export type MarkPricesParseResult = {
  savedAt: string | null;
  matched: ParsedMarkPrice[];
  unmatched: string[];
};

const STONE_KEY_BY_NAME = new Map<string, string>(
  INSCRIPTION_JOBS.flatMap((j) =>
    Object.entries(j.meta).flatMap(([engraving, meta]) =>
      STONE_GRADES.map((g) => [`${STONE_STATS[g].label} ${meta.name} 각인석`, inscriptionStoneKey(j.id, engraving, g)] as const),
    ),
  ),
);

const ICON_PREFIX = /^[^\s가-힣]+\s+/;

export function parseMarkPrices(raw: unknown): MarkPricesParseResult {
  const data = raw as { savedAt?: unknown; items?: unknown } | null;
  if (!data || !Array.isArray(data.items)) throw new Error("INVALID_FORMAT");

  const matched = new Map<string, ParsedMarkPrice>();
  const unmatched: string[] = [];

  for (const item of data.items as { name?: unknown; price?: unknown }[]) {
    if (typeof item?.name !== "string") continue;
    const name = item.name.replace(ICON_PREFIX, "").trim();
    const price = Number(String(item.price ?? "").replace(/[^0-9]/g, ""));
    const itemKey = STONE_KEY_BY_NAME.get(name);
    if (itemKey && price > 0) matched.set(itemKey, { itemKey, name, price });
    else unmatched.push(name);
  }

  return {
    savedAt: typeof data.savedAt === "string" ? data.savedAt : null,
    matched: [...matched.values()],
    unmatched,
  };
}
