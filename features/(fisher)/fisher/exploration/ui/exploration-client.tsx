"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, RotateCcw, Upload } from "lucide-react";
import { useUser } from "@/features/_layouts/hooks/useUser";
import { MinecraftProfile } from "@/shared/components/minecraft-preview";
import {
  useRecentExplorationSubmissions,
  useSubmitExplorationPrices,
  type ExplorationPriceSubmission,
} from "../hooks/use-exploration-price-submissions";
import {
  EXPLORATION_SHIPS,
  TIER_STYLES,
  type ExplorationShip,
  type ExplorationItem,
  type ExplorationReward,
  type ExplorationTier,
} from "@/lib/data/fisher_exploration";
import {
  calculateFleet,
  calculateShip,
  type PriceOverrides,
  type ShipCalculation,
} from "../lib/calculate-exploration";
import { ITEM_IMAGES } from "@/lib/data/fisher_crafts";
import { ITEM_METADATA, SEAFOOD_SLUG } from "@/lib/data/fisher";
import { cdn } from "@/lib/utils/cdn";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { FleetCommandBar } from "./fleet-command-bar";
import { ItemRow } from "./item-row";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/alert-dialog";
import { won } from "../lib/format";

const VESSEL_INDEX: Record<ExplorationTier, number> = {
  C: 1,
  B: 2,
  A: 3,
};

const EXPLORATION_ITEM_IMAGES: Record<string, string> = {
  "익힌 새우": cdn("/img/fisher/exploration/input/cooked_shrimp.png"),
  "익힌 도미": cdn("/img/fisher/exploration/input/cooked_sea_bream.png"),
  "익힌 청어": cdn("/img/fisher/exploration/input/cooked_herring.png"),
  "농어": cdn("/img/fisher/exploration/input/fish_sea_bass.png"),
  "금붕어": cdn("/img/fisher/exploration/input/fish_goldfish.png"),
  "봉인된 홍옥의 팔찌": cdn("/img/fisher/exploration/output/locked_sailing_badge1.png"),
  "봉인된 맑은 생명의 조각": cdn("/img/fisher/exploration/output/locked_sailing_badge2.png"),
  "봉인된 회복의 팔찌": cdn("/img/fisher/exploration/output/locked_sailing_badge3.png"),
  "봉인된 재생의 백합": cdn("/img/fisher/exploration/output/locked_sailing_badge4.png"),
  "봉인된 도약의 원반": cdn("/img/fisher/exploration/output/locked_sailing_badge5.png"),
  "봉인된 경쾌한 새 친구": cdn("/img/fisher/exploration/output/locked_sailing_badge6.png"),
  "봉인된 번개의 활": cdn("/img/fisher/exploration/output/locked_sailing_badge7.png"),
  "봉인된 심해의 삼지창": cdn("/img/fisher/exploration/output/locked_sailing_badge8.png"),
  "봉인된 가벼운 바람깃": cdn("/img/fisher/exploration/output/locked_sailing_badge9.png"),
  "봉인된 속행의 묘약": cdn("/img/fisher/exploration/output/locked_sailing_badge10.png"),
  "봉인된 가벼운 도끼날": cdn("/img/fisher/exploration/output/locked_sailing_badge11.png"),
  "봉인된 영혼의 도끼": cdn("/img/fisher/exploration/output/locked_sailing_badge12.png"),
  "봉인된 완충의 양산": cdn("/img/fisher/exploration/output/locked_sailing_badge13.png"),
  "봉인된 분홍 나비 날개": cdn("/img/fisher/exploration/output/locked_sailing_badge14.png"),
  "봉인된 심해의 결정": cdn("/img/fisher/exploration/output/locked_sailing_badge15.png"),
  "봉인된 해류의 투구": cdn("/img/fisher/exploration/output/locked_sailing_badge16.png"),
  "봉인된 해풍의 나비": cdn("/img/fisher/exploration/output/locked_sailing_badge17.png"),
  "봉인된 추락한 날개의 편린": cdn("/img/fisher/exploration/output/locked_sailing_badge18.png"),
  "봉인된 활강의 영약": cdn("/img/fisher/exploration/output/locked_sailing_badge19.png"),
  "봉인된 설계자의 서신": cdn("/img/fisher/exploration/output/locked_sailing_badge20.png"),
  "봉인된 건축용 톱날": cdn("/img/fisher/exploration/output/locked_sailing_badge21.png"),
  "봉인된 불가사의한 상자": cdn("/img/fisher/exploration/output/locked_sailing_badge22.png"),
  "봉인된 거인의 여신상": cdn("/img/fisher/exploration/output/locked_sailing_badge23.png"),
  "봉인된 소중한 귀걸이": cdn("/img/fisher/exploration/output/locked_sailing_badge24.png"),
  "봉인된 은신자의 가면": cdn("/img/fisher/exploration/output/locked_sailing_badge25.png"),
  "봉인된 밤의 반지": cdn("/img/fisher/exploration/output/locked_sailing_badge26.png"),
  "봉인된 제사의 창": cdn("/img/fisher/exploration/output/locked_sailing_badge27.png"),
  "봉인된 선조의 검": cdn("/img/fisher/exploration/output/locked_sailing_badge28.png"),
  "봉인된 건축가의 가방": cdn("/img/fisher/exploration/output/locked_sailing_badge29.png"),
  "봉인된 지혜의 고서": cdn("/img/fisher/exploration/output/locked_sailing_badge30.png"),
  "봉인된 고대의 계단": cdn("/img/fisher/exploration/output/locked_sailing_badge31.png"),
  "봉인된 천상의 성배": cdn("/img/fisher/exploration/output/locked_sailing_badge32.png"),
  "일일 의뢰 리롤권": cdn("/img/fisher/exploration/output/daily_request_dice.png"),
  "주간 의뢰 리롤권": cdn("/img/fisher/exploration/output/weekly_request_dice.png"),
  "스킬 프리즘": cdn("/img/fisher/exploration/output/skill_prism.png"),
  "스태미나 드링크 I": cdn("/img/fisher/exploration/output/stamina_drink_1.png"),
  "스태미나 드링크 II": cdn("/img/fisher/exploration/output/stamina_drink_2.png"),
  "스태미나 드링크 III": cdn("/img/fisher/exploration/output/stamina_drink_3.png"),
  "스태미나 드링크 IV": cdn("/img/fisher/exploration/output/stamina_drink_4.png"),
  "스태미나 드링크 V": cdn("/img/fisher/exploration/output/stamina_drink_5.png"),
  "음산한 열쇠": cdn("/img/fisher/exploration/output/spawner_key.png"),
  "루키 열쇠": cdn("/img/fisher/exploration/output/rookie_key.png"),
  "노멀 열쇠": cdn("/img/fisher/exploration/output/normal_key.png"),
  "전설 열쇠": cdn("/img/fisher/exploration/output/legendary_key.png"),
  "신화 열쇠": cdn("/img/fisher/exploration/output/mythic_key.png"),

};

const getImageOverlayText = (name: string): string | null => {
  if (name.includes("인챈트북")) return name.replace("인챈트북", "").trim();
  return null;
};

const resolveItemImage = (name: string): string | null => {
  if (EXPLORATION_ITEM_IMAGES[name]) return EXPLORATION_ITEM_IMAGES[name];
  if (ITEM_IMAGES[name]) return ITEM_IMAGES[name];
  if (name.includes("인챈트북")) {
    return cdn("/img/shared/enchant_book/normal_special_enchant_book.png");
  }
  if (name.includes("어빌리티 스톤")) return cdn("/img/shared/ability_stone.png");
  if (name.includes("스킬 아크")) return cdn("/img/shared/skill_arc.png");
  if (name.includes("하급 라이프스톤")) return cdn("/img/miner/enhance/low.png");
  if (name.includes("중급 라이프스톤")) return cdn("/img/miner/enhance/mid.png");
  if (name.includes("상급 라이프스톤")) return cdn("/img/miner/enhance/high.png");
  const stars = (name.match(/★/g) || []).length;
  if (stars > 0) {
    const base = name.replace(/★/g, "").trim();
    const slug = (SEAFOOD_SLUG as Record<string, string>)[base];
    if (slug) return cdn(`/img/fisher/seafood/${stars}star_${slug}.png`);
    const meta = ITEM_METADATA[base];
    if (meta?.id) return cdn(`/img/fisher/t/${meta.id}.png`);
  }
  return null;
};

type RewardSort = "expected" | "probability" | "name";
type Pool = "delivery" | "reward";

type TierData = {
  deliverySelection: string[];
  deliveryQuantities: number[];
  rewardSelection: string[];
  rewardQuantities: number[];
};

type SlotState = {
  tier: ExplorationTier;
  mode: Pool;
  C: TierData;
  B: TierData;
  A: TierData;
};

type FleetState = SlotState[];

const DEFAULT_SLOT_TIERS: ExplorationTier[] = ["C", "B", "A"];

const emptyTierData = (): TierData => ({
  deliverySelection: [],
  deliveryQuantities: [],
  rewardSelection: [],
  rewardQuantities: [],
});

const emptySlot = (tier: ExplorationTier): SlotState => ({
  tier,
  mode: "delivery",
  C: emptyTierData(),
  B: emptyTierData(),
  A: emptyTierData(),
});

const DEFAULT_FLEET: FleetState = DEFAULT_SLOT_TIERS.map(emptySlot);

const defaultQuantityFor = (ship: ExplorationShip, pool: Pool, name: string): number => {
  const it =
    pool === "delivery"
      ? ship.deliveryPool.find((p) => p.name === name)
      : ship.rewardPool.find((p) => p.name === name);
  if (!it) return 0;
  return Math.round((it.min + it.max) / 2);
};

function SlotQtyInput({
  value,
  placeholder,
  focusRing,
  onCommit,
}: {
  value: number;
  placeholder: string;
  focusRing: string;
  onCommit: (next: number) => void;
}) {
  const [draft, setDraft] = useState<string>(value ? String(value) : "");
  useEffect(() => {
    setDraft(value ? String(value) : "");
  }, [value]);

  const commit = () => {
    const next = Number(draft) || 0;
    if (next !== value) onCommit(next);
  };

  return (
    <input
      type="number"
      min={0}
      value={draft}
      placeholder={placeholder}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      className={`absolute bottom-0 right-0 z-10 w-9 text-white text-[13px] font-bold leading-none font-mono px-0.5 rounded-tl border-0 text-right focus:outline-none focus:ring-1 focus:ring-inset ${focusRing} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
    />
  );
}

function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "방금";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}

function migrateLegacyToFleet(): FleetState | null {
  if (typeof window === "undefined") return null;
  try {
    if (localStorage.getItem(STORAGE_KEYS.FISHER_EXPLORATION_FLEET) !== null) {
      return null;
    }
    const legacyKeys = [
      STORAGE_KEYS.FISHER_EXPLORATION_DELIVERY_SELECTION,
      STORAGE_KEYS.FISHER_EXPLORATION_DELIVERY_QUANTITIES,
      STORAGE_KEYS.FISHER_EXPLORATION_REWARD_SELECTION,
      STORAGE_KEYS.FISHER_EXPLORATION_REWARD_QUANTITIES,
    ];
    const hasLegacy = legacyKeys.some((k) => localStorage.getItem(k) !== null);
    if (!hasLegacy) return null;

    const read = <T,>(key: string, fallback: T): T => {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return fallback;
      }
    };
    const emptyByTier = { C: [], B: [], A: [] } as Record<ExplorationTier, string[]>;
    const emptyQtyByTier = { C: [], B: [], A: [] } as Record<ExplorationTier, number[]>;
    const dSel = read<Record<ExplorationTier, string[]>>(
      STORAGE_KEYS.FISHER_EXPLORATION_DELIVERY_SELECTION,
      emptyByTier,
    );
    const dQty = read<Record<ExplorationTier, number[]>>(
      STORAGE_KEYS.FISHER_EXPLORATION_DELIVERY_QUANTITIES,
      emptyQtyByTier,
    );
    const rSel = read<Record<ExplorationTier, string[]>>(
      STORAGE_KEYS.FISHER_EXPLORATION_REWARD_SELECTION,
      emptyByTier,
    );
    const rQty = read<Record<ExplorationTier, number[]>>(
      STORAGE_KEYS.FISHER_EXPLORATION_REWARD_QUANTITIES,
      emptyQtyByTier,
    );

    return DEFAULT_SLOT_TIERS.map((tier) => {
      const td: TierData = {
        deliverySelection: dSel[tier] ?? [],
        deliveryQuantities: dQty[tier] ?? [],
        rewardSelection: rSel[tier] ?? [],
        rewardQuantities: rQty[tier] ?? [],
      };
      return {
        tier,
        mode: "delivery" as Pool,
        C: tier === "C" ? td : emptyTierData(),
        B: tier === "B" ? td : emptyTierData(),
        A: tier === "A" ? td : emptyTierData(),
      };
    });
  } catch {
    return null;
  }
}

export function ExplorationCalculator() {
  const [deliveryOverrides, setDeliveryOverrides] = useLocalStorage<PriceOverrides>(
    STORAGE_KEYS.FISHER_EXPLORATION_DELIVERY_PRICES,
    {},
  );
  const [rewardOverrides, setRewardOverrides] = useLocalStorage<PriceOverrides>(
    STORAGE_KEYS.FISHER_EXPLORATION_REWARD_PRICES,
    {},
  );
  const [fleet, setFleet] = useLocalStorage<FleetState>(
    STORAGE_KEYS.FISHER_EXPLORATION_FLEET,
    DEFAULT_FLEET,
  );
  const [rewardSort, setRewardSort] = useState<RewardSort>("expected");
  const [deliveryTierFilter, setDeliveryTierFilter] = useState<ExplorationTier | "all">("all");
  const [rewardTierFilter, setRewardTierFilter] = useState<ExplorationTier | "all">("all");

  const { user, isLoggedIn } = useUser();
  const { data: submissions, isLoading: submissionsLoading } = useRecentExplorationSubmissions();
  const submitMutation = useSubmitExplorationPrices();

  function handleUpload() {
    if (!user) return;
    submitMutation.mutate({
      userId: user.id,
      deliveryPrices: deliveryOverrides,
      rewardPrices: rewardOverrides,
      submitterName: user.name,
      submitterNickname: user.nickname ?? null,
      submitterAvatar: user.avatarUrl ?? null,
      submitterMinecraftId: user.minecraft_id ?? null,
    });
  }

  function handleApply(submission: ExplorationPriceSubmission) {
    setDeliveryOverrides(submission.delivery_prices);
    setRewardOverrides(submission.reward_prices);
  }

  useEffect(() => {
    const migrated = migrateLegacyToFleet();
    if (migrated) setFleet(migrated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const normalizedFleet: FleetState = useMemo(() => {
    const base = Array.isArray(fleet) && fleet.length === 3 ? fleet : DEFAULT_FLEET;
    const normTierData = (td: unknown): TierData => {
      const t = td as Partial<TierData> | null | undefined;
      return {
        deliverySelection: Array.isArray(t?.deliverySelection) ? t!.deliverySelection! : [],
        deliveryQuantities: Array.isArray(t?.deliveryQuantities) ? t!.deliveryQuantities! : [],
        rewardSelection: Array.isArray(t?.rewardSelection) ? t!.rewardSelection! : [],
        rewardQuantities: Array.isArray(t?.rewardQuantities) ? t!.rewardQuantities! : [],
      };
    };
    return base.map((s, i) => ({
      tier: s?.tier ?? DEFAULT_SLOT_TIERS[i],
      mode: s?.mode === "reward" ? "reward" : "delivery",
      C: normTierData(s?.C),
      B: normTierData(s?.B),
      A: normTierData(s?.A),
    }));
  }, [fleet]);

  const tiers = normalizedFleet.map((s) => s.tier);

  const allShips = useMemo(
    () => DEFAULT_SLOT_TIERS.map((t) => EXPLORATION_SHIPS[t]),
    [],
  );
  const allFleetCalc = useMemo(
    () => calculateFleet(allShips, deliveryOverrides, rewardOverrides),
    [allShips, deliveryOverrides, rewardOverrides],
  );

  const perTier: Record<ExplorationTier, ShipCalculation> = useMemo(
    () => ({
      C: calculateShip(EXPLORATION_SHIPS.C, deliveryOverrides, rewardOverrides),
      B: calculateShip(EXPLORATION_SHIPS.B, deliveryOverrides, rewardOverrides),
      A: calculateShip(EXPLORATION_SHIPS.A, deliveryOverrides, rewardOverrides),
    }),
    [deliveryOverrides, rewardOverrides],
  );

  const updateSlot = (index: number, mut: (s: SlotState) => SlotState) => {
    setFleet((prev) => {
      const base = Array.isArray(prev) && prev.length === 3 ? prev : DEFAULT_FLEET;
      return base.map((rawS, i) => {
        if (i !== index) return rawS;
        const s = rawS as Record<string, unknown> | null | undefined;
        const normTD = (td: unknown): TierData => {
          const t = td as Partial<TierData> | null | undefined;
          return {
            deliverySelection: Array.isArray(t?.deliverySelection) ? t!.deliverySelection! : [],
            deliveryQuantities: Array.isArray(t?.deliveryQuantities) ? t!.deliveryQuantities! : [],
            rewardSelection: Array.isArray(t?.rewardSelection) ? t!.rewardSelection! : [],
            rewardQuantities: Array.isArray(t?.rewardQuantities) ? t!.rewardQuantities! : [],
          };
        };
        const normalized: SlotState = {
          tier: (s?.tier as ExplorationTier) ?? DEFAULT_SLOT_TIERS[i],
          mode: s?.mode === "reward" ? "reward" : "delivery",
          C: normTD(s?.C),
          B: normTD(s?.B),
          A: normTD(s?.A),
        };
        return mut(normalized);
      });
    });
  };

  const setSlotTier = (index: number, tier: ExplorationTier) => {
    updateSlot(index, (s) => ({ ...s, tier }));
  };

  const toggleSlotMode = (index: number) => {
    updateSlot(index, (s) => {
      const clickingTamsa = s.mode === "reward";
      return {
        ...s,
        mode: clickingTamsa ? "delivery" : "reward",
        ...(clickingTamsa ? { [s.tier]: emptyTierData() } : {}),
      };
    });
  };

  const updateDeliveryPrice = useCallback(
    (name: string, price: number) => {
      setDeliveryOverrides((prev) => ({ ...prev, [name]: price }));
    },
    [setDeliveryOverrides],
  );
  const updateRewardPrice = useCallback(
    (name: string, price: number) => {
      setRewardOverrides((prev) => ({ ...prev, [name]: price }));
    },
    [setRewardOverrides],
  );
  const resetDeliveryPrices = () => setDeliveryOverrides({});
  const resetRewardPrices = () => setRewardOverrides({});

  const updateSelectionAt = (
    slotIndex: number,
    pool: Pool,
    index: number,
    name: string | null,
  ) => {
    updateSlot(slotIndex, (s) => {
      const td = s[s.tier];
      const selKey = pool === "delivery" ? "deliverySelection" : "rewardSelection";
      const qtyKey = pool === "delivery" ? "deliveryQuantities" : "rewardQuantities";
      const sel = [...td[selKey]];
      while (sel.length <= index) sel.push("");
      sel[index] = name ?? "";
      const qty = [...td[qtyKey]];
      while (qty.length <= index) qty.push(0);
      qty[index] = name ? defaultQuantityFor(EXPLORATION_SHIPS[s.tier], pool, name) : 0;
      return { ...s, [s.tier]: { ...td, [selKey]: sel, [qtyKey]: qty } };
    });
  };
  const updateQuantityAt = (slotIndex: number, pool: Pool, index: number, qtyNum: number) => {
    updateSlot(slotIndex, (s) => {
      const td = s[s.tier];
      const qtyKey = pool === "delivery" ? "deliveryQuantities" : "rewardQuantities";
      const qty = [...td[qtyKey]];
      while (qty.length <= index) qty.push(0);
      qty[index] = qtyNum;
      return { ...s, [s.tier]: { ...td, [qtyKey]: qty } };
    });
  };
  const clearSlotAll = (slotIndex: number) => {
    updateSlot(slotIndex, (s) => ({
      ...s,
      [s.tier]: emptyTierData(),
    }));
  };

  const itemPrice = useCallback(
    (ship: ExplorationShip, pool: Pool, name: string, quantity: number): number => {
      if (pool === "delivery") {
        const it = ship.deliveryPool.find((p) => p.name === name);
        if (!it) return 0;
        const override = deliveryOverrides[it.name];
        const unit = override !== undefined ? override : it.defaultPrice;
        return (quantity * unit) / (it.priceUnit || 1);
      }
      const it = ship.rewardPool.find((p) => p.name === name);
      if (!it) return 0;
      if (!it.tradable) return 0;
      const override = rewardOverrides[it.name];
      const unit = override !== undefined ? override : it.defaultPrice;
      return quantity * unit;
    },
    [deliveryOverrides, rewardOverrides],
  );

  const slotSelectionTotal = useCallback(
    (slotIndex: number, pool: Pool): number => {
      const slot = normalizedFleet[slotIndex];
      const ship = EXPLORATION_SHIPS[slot.tier];
      const td = slot[slot.tier];
      const slotsCount = pool === "delivery" ? ship.deliverySlots : ship.rewardSlots;
      const sel = pool === "delivery" ? td.deliverySelection : td.rewardSelection;
      const qty = pool === "delivery" ? td.deliveryQuantities : td.rewardQuantities;
      let total = 0;
      for (let i = 0; i < slotsCount; i++) {
        const name = sel[i];
        if (!name) continue;
        const q = qty[i] ?? defaultQuantityFor(ship, pool, name);
        total += itemPrice(ship, pool, name, q);
      }
      return total;
    },
    [normalizedFleet, itemPrice],
  );

  const slotTotals = useMemo(
    () =>
      normalizedFleet.map((_, i) => ({
        delivery: slotSelectionTotal(i, "delivery"),
        reward: slotSelectionTotal(i, "reward"),
      })),
    [normalizedFleet, slotSelectionTotal],
  );

  type UnifiedDelivery = {
    item: ExplorationItem;
    tiers: ExplorationTier[];
    perSlotValueSum: number;
    perTierValue: Partial<Record<ExplorationTier, number>>;
  };
  type UnifiedReward = {
    reward: ExplorationReward;
    tiers: ExplorationTier[];
    perSlotValueSum: number;
    maxProbability: number;
    perTierValue: Partial<Record<ExplorationTier, number>>;
    perTierProbability: Partial<Record<ExplorationTier, number>>;
  };

  const unifiedDelivery: UnifiedDelivery[] = useMemo(() => {
    const map = new Map<string, UnifiedDelivery>();
    allShips.forEach((ship, idx) => {
      const bd = allFleetCalc.perSlot[idx]?.deliveryBreakdown ?? [];
      ship.deliveryPool.forEach((it) => {
        const b = bd.find((x) => x.name === it.name);
        const perSlot = b?.perSlotValue ?? 0;
        const existing = map.get(it.name);
        if (existing) {
          if (!existing.tiers.includes(ship.tier)) existing.tiers.push(ship.tier);
          existing.perSlotValueSum += perSlot;
          existing.perTierValue[ship.tier] = perSlot;
        } else {
          map.set(it.name, { item: it, tiers: [ship.tier], perSlotValueSum: perSlot, perTierValue: { [ship.tier]: perSlot } });
        }
      });
    });
    return Array.from(map.values());
  }, [allShips, allFleetCalc]);

  const unifiedReward: UnifiedReward[] = useMemo(() => {
    const map = new Map<string, UnifiedReward>();
    allShips.forEach((ship, idx) => {
      const bd = allFleetCalc.perSlot[idx]?.rewardBreakdown ?? [];
      ship.rewardPool.forEach((r) => {
        const b = bd.find((x) => x.name === r.name);
        const perSlot = b?.perSlotValue ?? 0;
        const existing = map.get(r.name);
        if (existing) {
          if (!existing.tiers.includes(ship.tier)) existing.tiers.push(ship.tier);
          existing.perSlotValueSum += perSlot;
          existing.maxProbability = Math.max(existing.maxProbability, r.probability);
          existing.perTierValue[ship.tier] = perSlot;
          existing.perTierProbability[ship.tier] = r.probability;
        } else {
          map.set(r.name, {
            reward: r,
            tiers: [ship.tier],
            perSlotValueSum: perSlot,
            maxProbability: r.probability,
            perTierValue: { [ship.tier]: perSlot },
            perTierProbability: { [ship.tier]: r.probability },
          });
        }
      });
    });
    return Array.from(map.values());
  }, [allShips, allFleetCalc]);

  const filteredDelivery = useMemo(() => {
    if (deliveryTierFilter === "all") return unifiedDelivery;
    return unifiedDelivery.filter((u) => u.tiers.includes(deliveryTierFilter));
  }, [unifiedDelivery, deliveryTierFilter]);

  const filteredReward = useMemo(() => {
    if (rewardTierFilter === "all") return unifiedReward;
    return unifiedReward.filter((u) => u.tiers.includes(rewardTierFilter));
  }, [unifiedReward, rewardTierFilter]);

  const deliveryPerSlotSum = useMemo(
    () => filteredDelivery.reduce((a, c) => a + (deliveryTierFilter === "all" ? c.perSlotValueSum : c.perTierValue[deliveryTierFilter] ?? 0), 0),
    [filteredDelivery, deliveryTierFilter],
  );

  const rewardPerSlotSum = useMemo(
    () => filteredReward.reduce((a, c) => a + (rewardTierFilter === "all" ? c.perSlotValueSum : c.perTierValue[rewardTierFilter] ?? 0), 0),
    [filteredReward, rewardTierFilter],
  );

  const sortedUnifiedRewards = useMemo(() => {
    const arr = [...filteredReward];
    const getVal = (u: UnifiedReward) =>
      rewardTierFilter === "all" ? u.perSlotValueSum : u.perTierValue[rewardTierFilter] ?? 0;
    const getProb = (u: UnifiedReward) =>
      rewardTierFilter === "all" ? u.maxProbability : u.perTierProbability[rewardTierFilter] ?? 0;
    switch (rewardSort) {
      case "probability":
        arr.sort((a, b) => getProb(b) - getProb(a));
        break;
      case "name":
        arr.sort((a, b) => a.reward.name.localeCompare(b.reward.name, "ko"));
        break;
      case "expected":
      default:
        arr.sort((a, b) => getVal(b) - getVal(a));
        break;
    }
    return arr;
  }, [filteredReward, rewardSort, rewardTierFilter]);

  const renderSlotCell = (slotIndex: number, pool: Pool, cellIndex: number) => {
    const slot = normalizedFleet[slotIndex];
    const ship = EXPLORATION_SHIPS[slot.tier];
    const td = slot[slot.tier];
    const sel = pool === "delivery" ? td.deliverySelection : td.rewardSelection;
    const qty = pool === "delivery" ? td.deliveryQuantities : td.rewardQuantities;
    const pool_ = pool === "delivery" ? ship.deliveryPool : ship.rewardPool;
    const focusRing =
      pool === "delivery" ? "focus:ring-blue-500/60" : "focus:ring-emerald-500/60";
    const name = sel[cellIndex] ?? "";
    const q = qty[cellIndex] ?? (name ? defaultQuantityFor(ship, pool, name) : 0);
    const it = name ? pool_.find((p) => p.name === name) : undefined;
    const qtyHint = it ? (it.min === it.max ? `${it.min}` : `${it.min}~${it.max}`) : "";
    const isEmpty = !name;
    return (
      <div
        key={cellIndex}
        className={`relative aspect-square w-[79%] mx-auto rounded-md overflow-hidden shadow-md backdrop-blur-sm border ${isEmpty
          ? "border-dashed border-white/40 bg-white/5"
          : "border-white/20 bg-white/5"
          }`}
      >
        <Popover>
          <PopoverTrigger
            aria-label={`${pool === "delivery" ? "납품" : "보상"} 슬롯 ${slotIndex + 1}-${cellIndex + 1}`}
            className="absolute inset-0 w-full h-full flex items-center justify-center hover:bg-white/10 focus:outline-none"
          >
            {isEmpty ? (
              <span className="text-2xl font-light text-white/70">+</span>
            ) : (() => {
              const img = resolveItemImage(name);
              const overlayText = getImageOverlayText(name);
              return img ? (
                <div className="relative w-4/5 h-4/5 flex items-center justify-center">
                  <img
                    src={img}
                    alt={name}
                    title={name}
                    className="w-full h-full object-contain [image-rendering:pixelated]"
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                  {overlayText && (
                    <span className="absolute bottom-0 inset-x-0 text-[9px] sm:text-[10px] font-bold text-white text-center leading-tight bg-black/70 px-0.5 rounded-b line-clamp-2 break-keep">
                      {overlayText}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[10px] sm:text-[11px] font-bold text-foreground text-center leading-tight line-clamp-3 break-keep px-1">
                  {name}
                </span>
              );
            })()}
          </PopoverTrigger>
          <PopoverContent className="w-72 p-2" align="center">
            <div className="max-h-60 overflow-y-auto">
              <PopoverPrimitive.Close asChild>
                <button
                  type="button"
                  onClick={() => updateSelectionAt(slotIndex, pool, cellIndex, null)}
                  className="w-full text-[11px] text-muted-foreground hover:text-foreground py-1 mb-2 border-b border-border/50"
                >
                  — 비움 —
                </button>
              </PopoverPrimitive.Close>
              <div className="grid grid-cols-6 gap-1">
                {pool_.map((p) => {
                  const img = resolveItemImage(p.name);
                  const isSelected = p.name === name;
                  const isNonTradable = pool === "reward" && !(p as ExplorationReward).tradable;
                  return (
                    <PopoverPrimitive.Close key={p.name} asChild>
                      <button
                        type="button"
                        title={p.name}
                        onClick={() => updateSelectionAt(slotIndex, pool, cellIndex, p.name)}
                        className={`relative aspect-square rounded flex items-center justify-center p-0.5 border transition-colors ${isSelected
                          ? "border-foreground/60 bg-foreground/10"
                          : "border-border hover:bg-muted"
                          }`}
                      >
                        {img ? (
                          <div className="relative w-full h-full">
                            <img
                              src={img}
                              alt={p.name}
                              className="w-full h-full object-contain [image-rendering:pixelated]"
                              onError={(e) => { e.currentTarget.style.display = "none"; }}
                            />
                            {getImageOverlayText(p.name) && (
                              <span className="absolute bottom-0 inset-x-0 text-[7px] font-bold text-white text-center leading-tight bg-black/70 px-0.5 rounded-b line-clamp-2 break-keep">
                                {getImageOverlayText(p.name)}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[7px] font-bold text-center leading-tight break-keep px-0.5">
                            {p.name}
                          </span>
                        )}
                        {isNonTradable && (
                          <span className="absolute bottom-0 right-0 text-[6px] bg-rose-500/80 text-white px-0.5 rounded-tl leading-tight">
                            불가
                          </span>
                        )}
                      </button>
                    </PopoverPrimitive.Close>
                  );
                })}
              </div>
            </div>
          </PopoverContent>
        </Popover>
        {!isEmpty && (
          <SlotQtyInput
            value={q}
            placeholder={qtyHint}
            focusRing={focusRing}
            onCommit={(next) => updateQuantityAt(slotIndex, pool, cellIndex, next)}
          />
        )}
      </div>
    );
  };

  const renderBoard = () => {
    const cellLeftPct = (101 / 218) * 100; // 셀 x 위치
    const cellWidthPct = (90 / 218) * 100; // 셀 오른쪽 여백
    const cellHeightPct = (31 / 146) * 100; // 셀 y 위치

    const vesselLeftPct = 0;
    const vesselWidthPct = (90 / 218) * 100;
    return (
      <div
        className="relative rounded-xl border border-border/70 overflow-hidden aspect-[218/146] bg-contain bg-center bg-no-repeat [image-rendering:pixelated]"
        style={{ backgroundImage: `url(${cdn("/img/fisher/exploration/vessel.png")})` }}
      >
        {[0, 1, 2].map((slotIndex) => {
          const slot = normalizedFleet[slotIndex];
          const tier = slot.tier;
          const mode = slot.mode;
          const isDelivery = mode === "delivery";
          const ship = EXPLORATION_SHIPS[tier];
          const slotsCount = isDelivery ? ship.deliverySlots : ship.rewardSlots;
          const vesselSrc = cdn(
            `/img/fisher/exploration/vessel_${VESSEL_INDEX[tier]}_right.png`,
          );
          const topPct = ((29 + slotIndex * 36) / 146) * 100;
          return (
            <div key={slotIndex}>
              <div
                className="absolute flex items-center justify-end pointer-events-none overflow-visible"
                style={{
                  left: `${vesselLeftPct}%`,
                  top: `${topPct}%`,
                  width: `${vesselWidthPct}%`,
                  height: `${cellHeightPct}%`,
                }}
              >
                <img
                  key={tier}
                  src={vesselSrc}
                  alt=""
                  aria-hidden
                  className="h-40 w-auto [image-rendering:pixelated]"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => toggleSlotMode(slotIndex)}
                aria-label={`슬롯 ${slotIndex + 1}: ${isDelivery ? "출항 모드로 전환" : "탐사 모드로 전환"}`}
                className="absolute flex items-center justify-center overflow-visible"
                style={{
                  left: `${(188 / 218) * 100}%`,
                  top: `${topPct}%`,
                  width: `${(27 / 218) * 100}%`,
                  height: `${cellHeightPct}%`,
                }}
              >
                <div className="relative flex items-center justify-center">
                  <img
                    src={cdn(`/img/fisher/exploration/vessel_button${isDelivery ? "" : "_click"}.png`)}
                    alt=""
                    aria-hidden
                    className="h-9 w-auto [image-rendering:pixelated]"
                  />
                  <span className="absolute text-[17px] font-bold text-black leading-none">
                    {isDelivery ? "출항" : "탐사"}
                  </span>
                </div>
              </button>
              <div
                className="absolute grid grid-cols-5 gap-0 items-center"
                style={{
                  left: `${cellLeftPct}%`,
                  top: `${topPct}%`,
                  width: `${cellWidthPct}%`,
                  height: `${cellHeightPct}%`,
                }}
              >
                {Array.from({ length: slotsCount }).map((_, cellIndex) =>
                  renderSlotCell(slotIndex, mode, cellIndex),
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const board = (
    <section>
      {renderBoard()}
    </section>
  );

  const deliveryPrices = (
    <section>
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold tracking-tight">납품 시세</h3>
          <div className="flex items-center gap-0.5">
            {(["all", "C", "B", "A"] as const).map((t) => {
              const isSelected = deliveryTierFilter === t;
              if (t === "all") return (
                <button key={t} type="button" onClick={() => setDeliveryTierFilter(t)}
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border transition-colors ${isSelected ? "bg-muted border-border text-foreground" : "text-muted-foreground border-border/50 hover:bg-muted/50"}`}
                >전체</button>
              );
              const s = TIER_STYLES[t];
              return (
                <button key={t} type="button" onClick={() => setDeliveryTierFilter(t)}
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border transition-colors ${s.text} ${isSelected ? `${s.border} ${s.bg}` : "border-border/50 hover:bg-muted/50"}`}
                >{t}</button>
              );
            })}
          </div>
        </div>
        <button
          onClick={resetDeliveryPrices}
          className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 rounded-md border border-border px-2 py-1"
          title="입력한 시세를 모두 지우고 기본가로 되돌립니다"
        >
          <RotateCcw className="w-3 h-3" /> 기본가 초기화
        </button>
      </div>
      <div className="max-h-[640px] overflow-y-auto pr-1">
        {filteredDelivery.map((u) => {
          const it = u.item;
          const override = deliveryOverrides[it.name];
          const currentPrice = override !== undefined ? override : it.defaultPrice;
          const quantityLabel = it.min === it.max ? `${it.min}개` : `${it.min}~${it.max}개`;
          const tierPerSlotValue = deliveryTierFilter === "all" ? u.perSlotValueSum : u.perTierValue[deliveryTierFilter] ?? 0;
          const contribution = deliveryPerSlotSum > 0 ? tierPerSlotValue / deliveryPerSlotSum : 0;
          return (
            <ItemRow
              key={it.name}
              name={it.name}
              quantityLabel={quantityLabel}
              iconSrc={resolveItemImage(it.name)}
              currentPrice={currentPrice}
              defaultPrice={it.defaultPrice}
              priceUnit={it.priceUnit}
              perSlotValue={tierPerSlotValue}
              perSlotValueColor="blue"
              contributionRatio={contribution}
              tierBadges={u.tiers}
              onChange={updateDeliveryPrice}
            />
          );
        })}
      </div>
    </section>
  );

  const rewardPrices = (
    <section>
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold tracking-tight">보상 시세</h3>
          <div className="flex items-center gap-0.5">
            {(["all", "C", "B", "A"] as const).map((t) => {
              const isSelected = rewardTierFilter === t;
              if (t === "all") return (
                <button key={t} type="button" onClick={() => setRewardTierFilter(t)}
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border transition-colors ${isSelected ? "bg-muted border-border text-foreground" : "text-muted-foreground border-border/50 hover:bg-muted/50"}`}
                >전체</button>
              );
              const s = TIER_STYLES[t];
              return (
                <button key={t} type="button" onClick={() => setRewardTierFilter(t)}
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border transition-colors ${s.text} ${isSelected ? `${s.border} ${s.bg}` : "border-border/50 hover:bg-muted/50"}`}
                >{t}</button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Select value={rewardSort} onValueChange={(v) => setRewardSort(v as RewardSort)}>
            <SelectTrigger size="sm" className="h-7 text-[11px] w-[120px]">
              <SelectValue placeholder="정렬" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="expected">기댓값순</SelectItem>
              <SelectItem value="probability">확률순</SelectItem>
              <SelectItem value="name">이름순</SelectItem>
            </SelectContent>
          </Select>
          <button
            onClick={resetRewardPrices}
            className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 rounded-md border border-border px-2 py-1"
            title="입력한 시세를 모두 지우고 기본가로 되돌립니다"
          >
            <RotateCcw className="w-3 h-3" /> 기본가 초기화
          </button>
        </div>
      </div>
      <div className="max-h-[640px] overflow-y-auto pr-1">
        {sortedUnifiedRewards.length === 0 ? (
          <div className="text-xs text-muted-foreground py-8 text-center">
            조건에 맞는 보상이 없습니다
          </div>
        ) : (
          sortedUnifiedRewards.map((u) => {
            const r = u.reward;
            const override = rewardOverrides[r.name];
            const currentPrice = override !== undefined ? override : r.defaultPrice;
            const quantityLabel = r.min === r.max ? `${r.min}개` : `${r.min}~${r.max}개`;
            const tierPerSlotValue = rewardTierFilter === "all" ? u.perSlotValueSum : u.perTierValue[rewardTierFilter] ?? 0;
            const tierProbability = rewardTierFilter === "all" ? u.maxProbability : u.perTierProbability[rewardTierFilter] ?? 0;
            const contribution = rewardPerSlotSum > 0 ? tierPerSlotValue / rewardPerSlotSum : 0;
            return (
              <ItemRow
                key={r.name}
                name={r.name}
                quantityLabel={quantityLabel}
                iconSrc={resolveItemImage(r.name)}
                probability={tierProbability}
                tradable={r.tradable}
                currentPrice={currentPrice}
                defaultPrice={r.defaultPrice}
                perSlotValue={tierPerSlotValue}
                perSlotValueColor="emerald"
                contributionRatio={contribution}
                tierBadges={u.tiers}
                onChange={updateRewardPrice}
              />
            );
          })
        )}
      </div>
    </section>
  );

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-[1200px] mx-auto space-y-6 px-1">
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl border border-border/60 bg-muted/40">
          <span className="text-[11px] text-muted-foreground">본 페이지의 이미지 및 설명 출처:</span>
          <a
            href="https://wiki.ddingtycoon.kr/ko/articles/%ED%95%B4%EC%96%91-%ED%83%90%EC%82%AC-141e9530"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-foreground border border-border px-2 py-1 rounded-full hover:bg-background transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            공식 문서로 이동
          </a>
          <span className="text-[11px] text-muted-foreground/80 font-mono">게시일 2026-10-19</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 lg:items-start">
          <div className="order-2 lg:order-1 min-w-0 flex flex-col gap-3">
            {board}
            <div className="flex items-center gap-3 px-1 overflow-x-auto [&::-webkit-scrollbar]:hidden">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    disabled={!isLoggedIn || submitMutation.isPending}
                    title={!isLoggedIn ? "로그인이 필요해요" : undefined}
                    className="shrink-0 flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <Upload className="w-3 h-3" />
                    시세 업로드
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>시세를 업로드할까요?</AlertDialogTitle>
                    <AlertDialogDescription>
                      현재 입력된 납품/보상 시세가 다른 유저에게 공유됩니다.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>취소</AlertDialogCancel>
                    <AlertDialogAction onClick={handleUpload}>업로드</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              {submissionsLoading ? (
                <span className="text-[11px] text-muted-foreground shrink-0">불러오는 중...</span>
              ) : !submissions || submissions.length === 0 ? (
                <span className="text-[11px] text-muted-foreground shrink-0">아직 공유된 시세가 없어요</span>
              ) : (
                submissions.map((s, idx) => {
                  const label = s.submitter_nickname || s.submitter_minecraft_id || "익명";
                  return (
                    <AlertDialog key={s.id}>
                      <AlertDialogTrigger asChild>
                        <button
                          title={`${label} 시세 적용`}
                          className="flex flex-col items-center gap-1 shrink-0 group"
                        >
                          <div className="relative">
                            <MinecraftProfile avatarId={s.submitter_minecraft_id ?? undefined} className="w-9 h-9 rounded-lg opacity-80 group-hover:opacity-100 transition-opacity" />
                            <div className="absolute inset-0 rounded-lg bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-[9px] font-bold text-white">적용</span>
                            </div>
                            {idx === 0 && (
                              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-2 ring-background" />
                            )}
                          </div>
                          <p className="text-[9px] text-muted-foreground group-hover:text-foreground truncate max-w-[40px] transition-colors">
                            {label}
                          </p>
                          <p className="text-[9px] text-muted-foreground/60">
                            {formatRelativeTime(s.submitted_at)}
                          </p>
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>{label}님의 시세를 덮어쓸까요?</AlertDialogTitle>
                          <AlertDialogDescription>
                            현재 입력된 납품/보상 시세가 모두 교체됩니다.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>취소</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleApply(s)}>덮어쓰기</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  );
                })
              )}
            </div>
          </div>
          <div className="order-1 lg:order-2 flex flex-col gap-2">
            <FleetCommandBar
              tiers={tiers}
              slotTotals={slotTotals}
              slotDisplays={normalizedFleet.map((slot) => {
                const td = slot[slot.tier];
                return {
                  deliveryItems: td.deliverySelection.filter(Boolean).map((name) => ({ name, imgSrc: resolveItemImage(name) })),
                  rewardItems: td.rewardSelection.filter(Boolean).map((name) => ({ name, imgSrc: resolveItemImage(name) })),
                };
              })}
              onTierChange={setSlotTier}
              onClear={clearSlotAll}
            />
            <div className="sticky bottom-4 rounded-xl border border-border bg-card/90 backdrop-blur-sm shadow-md overflow-hidden">
              <div className="px-4 py-2 border-b border-border/50">
                <span className="text-[11px] font-bold text-muted-foreground">기댓값</span>
              </div>
              <div className="px-4 py-2 grid grid-cols-[auto_1fr_1fr_1fr] gap-x-3 gap-y-1 text-[11px]">
                <div />
                <span className="text-center text-[10px] text-muted-foreground">납품</span>
                <span className="text-center text-[10px] text-muted-foreground">보상</span>
                <span className="text-center text-[10px] text-muted-foreground">순이익</span>
                {(["C", "B", "A"] as const).map((t) => {
                  const c = perTier[t];
                  const net = c.totalRewardValue - c.totalDeliveryCost;
                  return (
                    <Fragment key={t}>
                      <span className={`font-bold ${TIER_STYLES[t].text}`}>{t}</span>
                      <span className="text-right font-mono text-blue-500">{won(c.totalDeliveryCost)}</span>
                      <span className="text-right font-mono text-emerald-500">{won(c.totalRewardValue)}</span>
                      <span className={`text-right font-mono font-bold ${net >= 0 ? "text-foreground" : "text-rose-500"}`}>{won(net)}</span>
                    </Fragment>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        <div className="hidden lg:grid grid-cols-2 gap-x-6 gap-y-6">
          {deliveryPrices}
          {rewardPrices}
        </div>

        <div className="lg:hidden">
          <Tabs defaultValue="delivery" className="w-full">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="delivery">납품 시세</TabsTrigger>
              <TabsTrigger value="reward">보상 시세</TabsTrigger>
            </TabsList>
            <TabsContent value="delivery" className="mt-3">
              {deliveryPrices}
            </TabsContent>
            <TabsContent value="reward" className="mt-3">
              {rewardPrices}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
