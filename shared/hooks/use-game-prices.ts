"use client";

import { useLocalStorage } from "./use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";

export interface GamePrices {
  skillPointPrice: number;
  abilityStonePrice: number;
  lifestoneLow: number;
  lifestoneMid: number;
  lifestoneHigh: number;
}

export function useGamePrices() {
  const [skillPointPrice, setSkillPointPrice] = useLocalStorage<number>(STORAGE_KEYS.SHARED_SKILL_POINT_PRICE, 0);
  const [abilityStonePrice, setAbilityStonePrice] = useLocalStorage<number>(STORAGE_KEYS.SHARED_ABILITY_STONE_PRICE, 18000);
  const [lifestoneLow, setLifestoneLow] = useLocalStorage<number>(STORAGE_KEYS.SHARED_LIFESTONE_LOW, 12000);
  const [lifestoneMid, setLifestoneMid] = useLocalStorage<number>(STORAGE_KEYS.SHARED_LIFESTONE_MID, 38000);
  const [lifestoneHigh, setLifestoneHigh] = useLocalStorage<number>(STORAGE_KEYS.SHARED_LIFESTONE_HIGH, 80000);

  return {
    skillPointPrice, setSkillPointPrice,
    abilityStonePrice, setAbilityStonePrice,
    lifestoneLow, setLifestoneLow,
    lifestoneMid, setLifestoneMid,
    lifestoneHigh, setLifestoneHigh,
  };
}
