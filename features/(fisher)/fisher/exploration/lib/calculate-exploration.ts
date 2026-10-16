import {
  type ExplorationItem,
  type ExplorationReward,
  type ExplorationShip,
  type ExplorationTier,
} from '@/lib/data/fisher_exploration';

export type PriceOverrides = Record<string, number>;

export type ItemBreakdown = {
  name: string;
  avgQuantity: number;
  unitPrice: number;
  probability?: number;
  perSlotValue: number;
};

export type ShipCalculation = {
  tier: ExplorationTier;
  avgReturnHours: number;
  deliveryBreakdown: ItemBreakdown[];
  rewardBreakdown: ItemBreakdown[];
  deliveryPerSlot: number;
  rewardPerSlot: number;
  totalDeliveryCost: number;
  totalRewardValue: number;
  netProfit: number;
  profitPerHour: number;
  roi: number;
};

const avg = (min: number, max: number) => (min + max) / 2;

const effectiveUnitPrice = (item: ExplorationItem, overrides: PriceOverrides): number => {
  const override = overrides[item.name];
  if (override !== undefined) return override / (item.priceUnit || 1);
  return item.defaultPrice / (item.priceUnit || 1);
};

const rewardUnitPrice = (reward: ExplorationReward, overrides: PriceOverrides): number => {
  const override = overrides[reward.name];
  if (override !== undefined) return override;
  return reward.defaultPrice;
};

export function calculateShip(
  ship: ExplorationShip,
  deliveryOverrides: PriceOverrides,
  rewardOverrides: PriceOverrides,
): ShipCalculation {
  const poolSize = ship.deliveryPool.length;

  const deliveryBreakdown: ItemBreakdown[] = ship.deliveryPool.map((it) => {
    const q = avg(it.min, it.max);
    const unitPrice = effectiveUnitPrice(it, deliveryOverrides);
    const perSlotValue = (q * unitPrice) / poolSize;
    return { name: it.name, avgQuantity: q, unitPrice, perSlotValue };
  });

  const deliveryPerSlot = deliveryBreakdown.reduce((s, b) => s + b.perSlotValue, 0);
  const totalDeliveryCost = deliveryPerSlot * ship.deliverySlots;

  const rewardBreakdown: ItemBreakdown[] = ship.rewardPool.map((r) => {
    const q = avg(r.min, r.max);
    const unitPrice = rewardUnitPrice(r, rewardOverrides);
    const perSlotValue = r.probability * q * unitPrice;
    return { name: r.name, avgQuantity: q, unitPrice, probability: r.probability, perSlotValue };
  });

  const rewardPerSlot = rewardBreakdown.reduce((s, b) => s + b.perSlotValue, 0);
  const totalRewardValue = rewardPerSlot * ship.rewardSlots;

  const netProfit = totalRewardValue - totalDeliveryCost;
  const avgReturnHours = avg(ship.returnHoursMin, ship.returnHoursMax);
  const profitPerHour = avgReturnHours > 0 ? netProfit / avgReturnHours : 0;
  const roi = totalDeliveryCost > 0 ? (netProfit / totalDeliveryCost) * 100 : 0;

  return {
    tier: ship.tier,
    avgReturnHours,
    deliveryBreakdown,
    rewardBreakdown,
    deliveryPerSlot,
    rewardPerSlot,
    totalDeliveryCost,
    totalRewardValue,
    netProfit,
    profitPerHour,
    roi,
  };
}

export type FleetCalculation = {
  perSlot: ShipCalculation[];
  totalNetProfit: number;
  totalProfitPerHour: number;
  totalDeliveryCost: number;
  totalRewardValue: number;
  totalAncientCoinCost: number;
  avgReturnHours: number;
};

export function calculateFleet(
  ships: ExplorationShip[],
  deliveryOverrides: PriceOverrides,
  rewardOverrides: PriceOverrides,
): FleetCalculation {
  const perSlot = ships.map((s) => calculateShip(s, deliveryOverrides, rewardOverrides));
  const totalNetProfit = perSlot.reduce((a, c) => a + c.netProfit, 0);
  const totalProfitPerHour = perSlot.reduce((a, c) => a + c.profitPerHour, 0);
  const totalDeliveryCost = perSlot.reduce((a, c) => a + c.totalDeliveryCost, 0);
  const totalRewardValue = perSlot.reduce((a, c) => a + c.totalRewardValue, 0);
  const totalAncientCoinCost = ships.reduce((a, s) => a + s.ancientCoinCost, 0);
  const avgReturnHours = perSlot.length
    ? perSlot.reduce((a, c) => a + c.avgReturnHours, 0) / perSlot.length
    : 0;
  return {
    perSlot,
    totalNetProfit,
    totalProfitPerHour,
    totalDeliveryCost,
    totalRewardValue,
    totalAncientCoinCost,
    avgReturnHours,
  };
}

