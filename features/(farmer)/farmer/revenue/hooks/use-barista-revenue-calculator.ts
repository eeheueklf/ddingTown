"use client";

import { useCallback, useMemo } from 'react';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { FARMER_SKILL_DATA } from '@/lib/data/farmer_info';
import { type NpcGrade } from '@/lib/data/farmer_barista';
import {
  DEFAULT_ORDERS,
  calculateBaristaRevenue,
  calculateBaristaMaterials,
  type Orders,
  type BaristaRevenueResult,
} from '../lib/calculate-barista-revenue';

export function useBaristaRevenueCalculator() {
  const [unlockedNpcs, setUnlockedNpcs] = useLocalStorage<NpcGrade[]>(
    STORAGE_KEYS.FARMER_BARISTA_UNLOCKED_NPCS, ['C'],
  );
  const [orders, setOrders] = useLocalStorage<Orders>(
    STORAGE_KEYS.FARMER_BARISTA_ORDERS, DEFAULT_ORDERS,
  );
  const [hideTips, setHideTips] = useLocalStorage<boolean>(
    STORAGE_KEYS.FARMER_BARISTA_HIDE_TIPS, false,
  );
  const [instantQty, setInstantQty] = useLocalStorage<number>(
    STORAGE_KEYS.FARMER_BARISTA_INSTANT_QTY, 0,
  );
  const [farmerConfig] = useLocalStorage<{ coffeePrice?: number }>(
    STORAGE_KEYS.FARMER_EXPERT_CONFIG, {},
  );

  const coffeePriceLv = farmerConfig?.coffeePrice ?? 0;
  const coffeePriceBonus = coffeePriceLv > 0
    ? (FARMER_SKILL_DATA.COFFEE_PRICE[coffeePriceLv - 1]?.effect ?? 0)
    : 0;

  const result = useMemo<BaristaRevenueResult>(
    () => calculateBaristaRevenue(orders, instantQty, coffeePriceBonus),
    [orders, instantQty, coffeePriceBonus],
  );

  const materialTotals = useMemo(
    () => calculateBaristaMaterials(orders, instantQty),
    [orders, instantQty],
  );

  const toggleNpc = useCallback(
    (grade: NpcGrade) => {
      setUnlockedNpcs([grade]);
    },
    [setUnlockedNpcs],
  );

  const updateOrder = useCallback(
    (npcGrade: NpcGrade, coffeeName: string, qty: number) => {
      setOrders(prev => ({
        ...prev,
        [npcGrade]: { ...prev[npcGrade], [coffeeName]: qty },
      }));
    },
    [setOrders],
  );

  const resetAll = useCallback(() => {
    setOrders(DEFAULT_ORDERS);
    setInstantQty(0);
  }, [setOrders, setInstantQty]);

  return {
    unlockedNpcs,
    orders,
    hideTips,
    instantQty,
    coffeePriceLv,
    coffeePriceBonus,
    result,
    materialTotals,
    setHideTips,
    setInstantQty,
    toggleNpc,
    updateOrder,
    resetAll,
  };
}
