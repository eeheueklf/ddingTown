import { useCallback, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocalStorage } from "./use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import {
  INSCRIPTION_JOBS,
  inscriptionStoneKey,
  soulContractKey,
  type InscriptionJob,
  type StoneGrade,
} from "@/lib/data/inscription";
import { getLatestInscriptionPrices, type InscriptionPriceEntry } from "@/shared/service/inscription-price-service";

export const INSCRIPTION_PRICES_KEY = ["inscriptionPrices"] as const;
export const INSCRIPTION_HISTORY_KEY = ["inscriptionPriceHistory"] as const;
export const INSCRIPTION_SPARKLINES_KEY = ["inscriptionPriceSparklines"] as const;

const EMPTY_PRICES: Record<string, InscriptionPriceEntry> = {};

export function useLatestInscriptionPrices() {
  const pricesQuery = useQuery({
    queryKey: INSCRIPTION_PRICES_KEY,
    queryFn: getLatestInscriptionPrices,
    staleTime: 1000 * 60 * 5,
  });
  return pricesQuery.data ?? EMPTY_PRICES;
}

export type InscriptionMarketAverages = {
  contract: number;
  rough: number;
  neat: number;
  precise: number;
};

export function useInscriptionMarketAverages(): InscriptionMarketAverages | null {
  const latest = useLatestInscriptionPrices();
  return useMemo(() => {
    const sums = { contract: [0, 0], rough: [0, 0], neat: [0, 0], precise: [0, 0] };
    for (const [key, entry] of Object.entries(latest)) {
      const suffix = key.slice(key.lastIndexOf(":") + 1);
      const bucket = suffix === "SOUL_CONTRACT" ? sums.contract : sums[suffix as keyof typeof sums];
      if (!bucket) continue;
      bucket[0] += entry.price;
      bucket[1] += 1;
    }
    if (Object.values(sums).every(([, n]) => n === 0)) return null;
    const avg = ([total, n]: number[]) => (n > 0 ? Math.round(total / n) : 0);
    return { contract: avg(sums.contract), rough: avg(sums.rough), neat: avg(sums.neat), precise: avg(sums.precise) };
  }, [latest]);
}

export type StonePriceSet = Record<StoneGrade, number>;

const MAN = 10_000;

const LEGACY_PRICE_KEYS = INSCRIPTION_JOBS.flatMap((j) => [
  `ddingTown_${j.id}_inscription_contract_price`,
  `ddingTown_${j.id}_inscription_stone_prices_by_inscription_v2`,
]);

let legacyKeysRemoved = false;

function removeLegacyPriceKeys() {
  if (legacyKeysRemoved) return;
  legacyKeysRemoved = true;
  try {
    for (const key of LEGACY_PRICE_KEYS) localStorage.removeItem(key);
  } catch {}
}

export function useInscriptionCostPrices(job: InscriptionJob) {
  const latest = useLatestInscriptionPrices();

  useEffect(removeLegacyPriceKeys, []);
  const [overrides, setOverrides] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.INSCRIPTION_PRICE_OVERRIDES, {});

  const priceOf = useCallback(
    (itemKey: string) => (overrides[itemKey] > 0 ? overrides[itemKey] : latest[itemKey]?.price ?? 0),
    [overrides, latest],
  );

  const stonePrices = useMemo(() => {
    const meta = INSCRIPTION_JOBS.find((j) => j.id === job)!.meta;
    const result: Record<string, StonePriceSet> = {};
    for (const engraving of Object.keys(meta)) {
      result[engraving] = {
        rough: priceOf(inscriptionStoneKey(job, engraving, "rough")) / MAN,
        neat: priceOf(inscriptionStoneKey(job, engraving, "neat")) / MAN,
        precise: priceOf(inscriptionStoneKey(job, engraving, "precise")) / MAN,
      };
    }
    return result;
  }, [job, priceOf]);

  const contractPrice = priceOf(soulContractKey(job)) / MAN;

  const dbPrice = useCallback((itemKey: string) => (latest[itemKey]?.price ?? 0) / MAN, [latest]);
  const overridePrice = useCallback((itemKey: string) => (overrides[itemKey] ?? 0) / MAN, [overrides]);

  const setOverride = useCallback(
    (itemKey: string, man: number) =>
      setOverrides((prev) => {
        const next = { ...prev };
        if (man > 0) next[itemKey] = Math.round(man * MAN);
        else delete next[itemKey];
        return next;
      }),
    [setOverrides],
  );

  return { stonePrices, contractPrice, dbPrice, overridePrice, setOverride };
}
