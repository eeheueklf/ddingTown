"use client";

import { useCallback, useMemo } from 'react';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { FARMER_SKILL_DATA } from '@/lib/data/farmer_info';
import {
  DEFAULT_FLOWER_GRADE_COUNTS,
  calculateFloristRevenue,
  calculateFloristMaterials,
  type FlowerGradeCounts,
  type FloristRevenueResult,
} from '../lib/calculate-florist-revenue';

export function useFloristRevenueCalculator() {
  const [flowerCounts, setFlowerCounts] = useLocalStorage<FlowerGradeCounts>(
    STORAGE_KEYS.FARMER_FLORIST_FLOWER_COUNTS, DEFAULT_FLOWER_GRADE_COUNTS,
  );
  const [farmerConfig] = useLocalStorage<{ beautyPeak?: number }>(
    STORAGE_KEYS.FARMER_EXPERT_CONFIG, {},
  );

  const beautyPeakLv = farmerConfig?.beautyPeak ?? 0;
  const beautyPeakBonus = beautyPeakLv > 0
    ? (FARMER_SKILL_DATA.BEAUTY_PEAK[beautyPeakLv - 1]?.effect ?? 0)
    : 0;

  const result = useMemo<FloristRevenueResult>(
    () => calculateFloristRevenue(flowerCounts, beautyPeakBonus),
    [flowerCounts, beautyPeakBonus],
  );

  const materialTotals = useMemo(
    () => calculateFloristMaterials(flowerCounts),
    [flowerCounts],
  );

  const updateCount = useCallback(
    (flowerIdx: number, grade: 0 | 1 | 2, qty: number) => {
      setFlowerCounts(prev => {
        const next: FlowerGradeCounts = prev.map(g => [...g]) as FlowerGradeCounts;
        if (!next[flowerIdx]) next[flowerIdx] = [0, 0, 0];
        next[flowerIdx][grade] = Math.max(0, qty);
        return next;
      });
    },
    [setFlowerCounts],
  );

  const resetAll = useCallback(() => {
    setFlowerCounts(DEFAULT_FLOWER_GRADE_COUNTS);
  }, [setFlowerCounts]);

  return {
    flowerCounts,
    result,
    materialTotals,
    beautyPeakLv,
    beautyPeakBonus,
    updateCount,
    resetAll,
  };
}
