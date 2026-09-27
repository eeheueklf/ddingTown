"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  EXPLORATION_SHIPS,
  EXPLORATION_TIERS,
  type ExplorationTier,
} from "@/lib/data/fisher_exploration";
import { calculateShip, type PriceOverrides } from "../lib/calculate-exploration";
import { ITEM_IMAGES } from "@/lib/data/fisher_crafts";
import { ITEM_METADATA, SEAFOOD_SLUG } from "@/lib/data/fisher";
import { cdn } from "@/lib/utils/cdn";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { SummaryBar } from "./summary-bar";
import { ItemRow } from "./item-row";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

const won = (n: number) => `${Math.round(n).toLocaleString()}원`;

const resolveItemImage = (name: string): string | null => {
  if (ITEM_IMAGES[name]) return ITEM_IMAGES[name];
  if (name.includes("인챈트북") || name.includes("인챈트 캡슐")) {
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

const TIER_TAB_STYLE: Record<ExplorationTier, { active: string; dot: string }> = {
  C: { active: "bg-rose-500/10 shadow-sm text-rose-500 border border-rose-500/25", dot: "bg-rose-500" },
  B: { active: "bg-sky-500/10 shadow-sm text-sky-500 border border-sky-500/25", dot: "bg-sky-500" },
  A: { active: "bg-amber-500/10 shadow-sm text-amber-500 border border-amber-500/25", dot: "bg-amber-500" },
};

const TIER_LABEL: Record<ExplorationTier, string> = {
  C: "C 등급",
  B: "B 등급",
  A: "A 등급",
};

type RewardSort = "expected" | "probability" | "name";

export function ExplorationCalculator() {
  const [deliveryOverrides, setDeliveryOverrides] = useLocalStorage<PriceOverrides>(
    STORAGE_KEYS.FISHER_EXPLORATION_DELIVERY_PRICES,
    {},
  );
  const [rewardOverrides, setRewardOverrides] = useLocalStorage<PriceOverrides>(
    STORAGE_KEYS.FISHER_EXPLORATION_REWARD_PRICES,
    {},
  );
  const [activeTier, setActiveTier] = useLocalStorage<ExplorationTier>(
    STORAGE_KEYS.FISHER_EXPLORATION_ACTIVE_TIER,
    "C",
  );

  const [rewardSort, setRewardSort] = useState<RewardSort>("expected");
  const [deliverySelection, setDeliverySelection] = useLocalStorage<Record<ExplorationTier, string[]>>(
    STORAGE_KEYS.FISHER_EXPLORATION_DELIVERY_SELECTION,
    { C: [], B: [], A: [] },
  );
  const [deliveryQuantities, setDeliveryQuantities] = useLocalStorage<Record<ExplorationTier, number[]>>(
    STORAGE_KEYS.FISHER_EXPLORATION_DELIVERY_QUANTITIES,
    { C: [], B: [], A: [] },
  );
  const [rewardSelection, setRewardSelection] = useLocalStorage<Record<ExplorationTier, string[]>>(
    STORAGE_KEYS.FISHER_EXPLORATION_REWARD_SELECTION,
    { C: [], B: [], A: [] },
  );
  const [rewardQuantities, setRewardQuantities] = useLocalStorage<Record<ExplorationTier, number[]>>(
    STORAGE_KEYS.FISHER_EXPLORATION_REWARD_QUANTITIES,
    { C: [], B: [], A: [] },
  );

  const perShip = useMemo(
    () => ({
      C: calculateShip(EXPLORATION_SHIPS.C, deliveryOverrides, rewardOverrides),
      B: calculateShip(EXPLORATION_SHIPS.B, deliveryOverrides, rewardOverrides),
      A: calculateShip(EXPLORATION_SHIPS.A, deliveryOverrides, rewardOverrides),
    }),
    [deliveryOverrides, rewardOverrides],
  );

  const ship = EXPLORATION_SHIPS[activeTier];
  const shipCalc = perShip[activeTier];

  const updateDeliveryPrice = (name: string, price: number) => {
    setDeliveryOverrides((prev) => ({ ...prev, [name]: price }));
  };
  const updateRewardPrice = (name: string, price: number) => {
    setRewardOverrides((prev) => ({ ...prev, [name]: price }));
  };
  const resetDeliveryPrices = () => setDeliveryOverrides({});
  const resetRewardPrices = () => setRewardOverrides({});

  type Pool = "delivery" | "reward";

  const currentDeliverySelection = deliverySelection[activeTier];
  const currentDeliveryQuantities = deliveryQuantities[activeTier];
  const currentRewardSelection = rewardSelection[activeTier];
  const currentRewardQuantities = rewardQuantities[activeTier];

  const poolItem = (pool: Pool, name: string) =>
    pool === "delivery"
      ? ship.deliveryPool.find((p) => p.name === name)
      : ship.rewardPool.find((p) => p.name === name);

  const defaultQuantity = (pool: Pool, name: string): number => {
    const it = poolItem(pool, name);
    if (!it) return 0;
    return Math.round((it.min + it.max) / 2);
  };

  const setSelection = (pool: Pool) =>
    pool === "delivery" ? setDeliverySelection : setRewardSelection;
  const setQuantities = (pool: Pool) =>
    pool === "delivery" ? setDeliveryQuantities : setRewardQuantities;

  const updateSelectionAt = (pool: Pool, index: number, name: string | null) => {
    setSelection(pool)((prev) => {
      const next = [...(prev[activeTier] ?? [])];
      while (next.length <= index) next.push("");
      next[index] = name ?? "";
      return { ...prev, [activeTier]: next };
    });
    setQuantities(pool)((prev) => {
      const next = [...(prev[activeTier] ?? [])];
      while (next.length <= index) next.push(0);
      next[index] = name ? defaultQuantity(pool, name) : 0;
      return { ...prev, [activeTier]: next };
    });
  };
  const updateQuantityAt = (pool: Pool, index: number, qty: number) => {
    setQuantities(pool)((prev) => {
      const next = [...(prev[activeTier] ?? [])];
      while (next.length <= index) next.push(0);
      next[index] = qty;
      return { ...prev, [activeTier]: next };
    });
  };
  const clearSelection = (pool: Pool) => {
    setSelection(pool)((prev) => ({ ...prev, [activeTier]: [] }));
    setQuantities(pool)((prev) => ({ ...prev, [activeTier]: [] }));
  };

  const itemPrice = (pool: Pool, name: string, quantity: number): number => {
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
  };

  const deliverySelectionTotal = Array.from({ length: ship.deliverySlots }).reduce<number>(
    (acc, _, i) => {
      const name = currentDeliverySelection[i];
      if (!name) return acc;
      const qty = currentDeliveryQuantities[i] ?? defaultQuantity("delivery", name);
      return acc + itemPrice("delivery", name, qty);
    },
    0,
  );
  const rewardSelectionTotal = Array.from({ length: ship.rewardSlots }).reduce<number>(
    (acc, _, i) => {
      const name = currentRewardSelection[i];
      if (!name) return acc;
      const qty = currentRewardQuantities[i] ?? defaultQuantity("reward", name);
      return acc + itemPrice("reward", name, qty);
    },
    0,
  );

  const sortedRewards = useMemo(() => {
    const withBreakdown = ship.rewardPool.map((r) => ({
      reward: r,
      breakdown: shipCalc.rewardBreakdown.find((b) => b.name === r.name)!,
    }));

    switch (rewardSort) {
      case "probability":
        withBreakdown.sort((a, b) => b.reward.probability - a.reward.probability);
        break;
      case "name":
        withBreakdown.sort((a, b) => a.reward.name.localeCompare(b.reward.name, "ko"));
        break;
      case "expected":
      default:
        withBreakdown.sort((a, b) => b.breakdown.perSlotValue - a.breakdown.perSlotValue);
        break;
    }
    return withBreakdown;
  }, [ship, shipCalc, rewardSort]);

  const rewardPerSlot = shipCalc.rewardPerSlot;
  const deliveryPerSlot = shipCalc.deliveryPerSlot;

  const deliverySection = (
    <section className="bg-card p-4 sm:p-5 rounded-2xl border border-border shadow-sm w-[480px] mx-auto">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-base font-bold flex items-center gap-2">
          납품 풀
          <span className="text-[11px] font-normal text-muted-foreground">
            ({ship.deliveryPool.length}종)
          </span>
        </h3>
        <button
          onClick={resetDeliveryPrices}
          className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 rounded-md border border-border px-2 py-1"
          title="입력한 시세를 모두 지우고 기본가로 되돌립니다"
        >
          <RotateCcw className="w-3 h-3" /> 기본가로 초기화
        </button>
      </div>

      <div
        className="mb-4 relative rounded-xl border border-border/70 overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: `url(${cdn("/img/shared/background/boat.png")})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/25" />
        <div className="relative px-3 py-6 sm:py-8">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[11px] font-bold text-white drop-shadow">
              실제 납품 <span className="text-white/70 font-normal">({ship.deliverySlots}칸)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-[11px] text-white/90 drop-shadow">
                총 <span className="font-bold text-white">{won(deliverySelectionTotal)}</span>
              </div>
              <button
                onClick={() => clearSelection("delivery")}
                className="text-[10px] text-white/80 hover:text-white rounded-md border border-white/40 bg-black/20 px-1.5 py-0.5"
              >
                비우기
              </button>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
            {Array.from({ length: ship.deliverySlots }).map((_, i) => {
              const name = currentDeliverySelection[i] ?? "";
              const qty = currentDeliveryQuantities[i] ?? (name ? defaultQuantity("delivery", name) : 0);
              const it = name ? ship.deliveryPool.find((p) => p.name === name) : undefined;
              const qtyHint = it ? (it.min === it.max ? `${it.min}` : `${it.min}~${it.max}`) : "";
              const isEmpty = !name;
              return (
                <div
                  key={i}
                  className={`relative aspect-square rounded-md overflow-hidden shadow-md backdrop-blur-sm border-2 ${isEmpty
                    ? "border-dashed border-white/50 bg-white/10"
                    : ""
                    }`}
                >
                  <Select
                    value={name || "__empty__"}
                    onValueChange={(v) => updateSelectionAt("delivery", i, v === "__empty__" ? null : v)}
                  >
                    <SelectTrigger
                      aria-label={`납품 슬롯 ${i + 1}`}
                      className="absolute inset-0 !w-full !h-full data-[size=default]:h-full data-[size=sm]:h-full rounded-none border-0 bg-transparent shadow-none p-0 flex items-center justify-center focus:ring-0 focus-visible:ring-0 [&>svg]:hidden hover:bg-white/10"
                    >
                      {isEmpty ? (
                        <span className="text-2xl font-light text-white/70">+</span>
                      ) : (() => {
                        const img = resolveItemImage(name);
                        return img ? (
                          <img
                            src={img}
                            alt={name}
                            title={name}
                            className="w-4/5 h-4/5 object-contain [image-rendering:pixelated]"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <span className="text-[10px] sm:text-[11px] font-bold text-foreground text-center leading-tight line-clamp-3 break-keep px-1">
                            {name}
                          </span>
                        );
                      })()}
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__empty__">— 비움 —</SelectItem>
                      {ship.deliveryPool.map((p) => (
                        <SelectItem key={p.name} value={p.name}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {!isEmpty && (
                    <input
                      type="number"
                      min={0}
                      value={qty || ""}
                      placeholder={qtyHint}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => updateQuantityAt("delivery", i, Number(e.target.value) || 0)}
                      className="absolute bottom-0 right-0 z-10 w-9 text-white text-[13px] font-bold leading-none font-mono px-0.5 rounded-tl border-0 text-right focus:outline-none focus:ring-1 focus:ring-inset focus:ring-blue-500/60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        {ship.deliveryPool.map((it) => {
          const breakdown = shipCalc.deliveryBreakdown.find((b) => b.name === it.name)!;
          const override = deliveryOverrides[it.name];
          const currentPrice = override !== undefined ? override : it.defaultPrice;
          const quantityLabel = it.min === it.max ? `${it.min}개` : `${it.min}~${it.max}개`;
          const contribution = deliveryPerSlot > 0 ? breakdown.perSlotValue / deliveryPerSlot : 0;
          return (
            <ItemRow
              key={it.name}
              name={it.name}
              quantityLabel={quantityLabel}
              iconSrc={resolveItemImage(it.name)}
              currentPrice={currentPrice}
              defaultPrice={it.defaultPrice}
              priceUnit={it.priceUnit}
              perSlotValue={breakdown.perSlotValue}
              perSlotValueColor="blue"
              contributionRatio={contribution}
              onChange={(price) => updateDeliveryPrice(it.name, price)}
            />
          );
        })}
      </div>
    </section>
  );

  const rewardSection = (
    <section className="bg-card p-4 sm:p-5 rounded-2xl border border-border shadow-sm w-[480px] mx-auto">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-base font-bold flex items-center gap-2">
          보상 풀
          <span className="text-[11px] font-normal text-muted-foreground">
            ({sortedRewards.length}/{ship.rewardPool.length}종)
          </span>
        </h3>
        <button
          onClick={resetRewardPrices}
          className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 rounded-md border border-border px-2 py-1"
          title="입력한 시세를 모두 지우고 기본가로 되돌립니다"
        >
          <RotateCcw className="w-3 h-3" /> 기본가로 초기화
        </button>
      </div>

      <div
        className="mb-4 relative rounded-xl border border-border/70 overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: `url(${cdn("/img/shared/background/boat.png")})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/25" />
        <div className="relative px-3 py-6 sm:py-8">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[11px] font-bold text-white drop-shadow">
              실제 보상 <span className="text-white/70 font-normal">({ship.rewardSlots}칸)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-[11px] text-white/90 drop-shadow">
                총 <span className="font-bold text-white">{won(rewardSelectionTotal)}</span>
              </div>
              <button
                onClick={() => clearSelection("reward")}
                className="text-[10px] text-white/80 hover:text-white rounded-md border border-white/40 bg-black/20 px-1.5 py-0.5"
              >
                비우기
              </button>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
            {Array.from({ length: ship.rewardSlots }).map((_, i) => {
              const name = currentRewardSelection[i] ?? "";
              const qty = currentRewardQuantities[i] ?? (name ? defaultQuantity("reward", name) : 0);
              const it = name ? ship.rewardPool.find((p) => p.name === name) : undefined;
              const qtyHint = it ? (it.min === it.max ? `${it.min}` : `${it.min}~${it.max}`) : "";
              const isEmpty = !name;
              return (
                <div
                  key={i}
                  className={`relative aspect-square rounded-md overflow-hidden shadow-md backdrop-blur-sm border-2 ${isEmpty
                    ? "border-dashed border-white/50 bg-white/10"
                    : ""
                    }`}
                >
                  <Select
                    value={name || "__empty__"}
                    onValueChange={(v) => updateSelectionAt("reward", i, v === "__empty__" ? null : v)}
                  >
                    <SelectTrigger
                      aria-label={`보상 슬롯 ${i + 1}`}
                      className="absolute inset-0 !w-full !h-full data-[size=default]:h-full data-[size=sm]:h-full rounded-none border-0 bg-transparent shadow-none p-0 flex items-center justify-center focus:ring-0 focus-visible:ring-0 [&>svg]:hidden hover:bg-white/10"
                    >
                      {isEmpty ? (
                        <span className="text-2xl font-light text-white/70">+</span>
                      ) : (() => {
                        const img = resolveItemImage(name);
                        return img ? (
                          <img
                            src={img}
                            alt={name}
                            title={name}
                            className="w-4/5 h-4/5 object-contain [image-rendering:pixelated]"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <span className="text-[10px] sm:text-[11px] font-bold text-foreground text-center leading-tight line-clamp-3 break-keep px-1">
                            {name}
                          </span>
                        );
                      })()}
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__empty__">— 비움 —</SelectItem>
                      {ship.rewardPool.map((p) => (
                        <SelectItem key={p.name} value={p.name}>
                          {p.name}
                          {!p.tradable && (
                            <span className="ml-1 text-[9px] text-muted-foreground">거래불가</span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {!isEmpty && (
                    <input
                      type="number"
                      min={0}
                      value={qty || ""}
                      placeholder={qtyHint}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => updateQuantityAt("reward", i, Number(e.target.value) || 0)}
                      className="absolute bottom-0 right-0 z-10 w-9 text-white text-[13px] font-bold leading-none font-mono px-0.5 rounded-tl border-0 text-right focus:outline-none focus:ring-1 focus:ring-inset focus:ring-emerald-500/60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="-mx-4 sm:-mx-5 px-4 sm:px-5 py-2 mb-2 bg-card/95 backdrop-blur border-b border-border/60 flex flex-wrap items-center gap-2">
        <Select value={rewardSort} onValueChange={(v) => setRewardSort(v as RewardSort)}>
          <SelectTrigger size="sm" className="h-7 text-[11px] w-[130px]">
            <SelectValue placeholder="정렬" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="expected">기대값 높은순</SelectItem>
            <SelectItem value="probability">확률 높은순</SelectItem>
            <SelectItem value="name">이름순</SelectItem>
          </SelectContent>
        </Select>

      </div>

      <div className="max-h-[640px] overflow-y-auto pr-1">
        {sortedRewards.length === 0 ? (
          <div className="text-xs text-muted-foreground py-8 text-center">
            조건에 맞는 보상이 없습니다
          </div>
        ) : (
          sortedRewards.map(({ reward, breakdown }) => {
            const override = rewardOverrides[reward.name];
            const currentPrice = override !== undefined ? override : reward.defaultPrice;
            const quantityLabel =
              reward.min === reward.max ? `${reward.min}개` : `${reward.min}~${reward.max}개`;
            const contribution = rewardPerSlot > 0 ? breakdown.perSlotValue / rewardPerSlot : 0;
            return (
              <ItemRow
                key={reward.name}
                name={reward.name}
                quantityLabel={quantityLabel}
                iconSrc={resolveItemImage(reward.name)}
                probability={reward.probability}
                tradable={reward.tradable}
                currentPrice={currentPrice}
                defaultPrice={reward.defaultPrice}
                perSlotValue={breakdown.perSlotValue}
                perSlotValueColor="emerald"
                contributionRatio={contribution}
                onChange={(price) => updateRewardPrice(reward.name, price)}
              />
            );
          })
        )}
      </div>
    </section>
  );

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-[1000px] mx-auto space-y-4">
        <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap w-fit">
          {EXPLORATION_TIERS.map((t) => {
            const style = TIER_TAB_STYLE[t];
            const isActive = activeTier === t;
            return (
              <button
                key={t}
                onClick={() => setActiveTier(t)}
                aria-pressed={isActive}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${isActive
                  ? style.active
                  : "text-muted-foreground hover:text-foreground hover:bg-background/40 border border-transparent"
                  }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 transition-opacity ${style.dot} ${isActive ? "opacity-100" : "opacity-25"
                    }`}
                />
                {TIER_LABEL[t]}
              </button>
            );
          })}
        </div>

        <SummaryBar tier={activeTier} calc={shipCalc} />

        <div className="hidden lg:grid grid-cols-2 gap-4">
          {deliverySection}
          {rewardSection}
        </div>

        <div className="lg:hidden">
          <Tabs defaultValue="delivery" className="w-full">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="delivery">납품 풀</TabsTrigger>
              <TabsTrigger value="reward">보상 풀</TabsTrigger>
            </TabsList>
            <TabsContent value="delivery" className="mt-3">
              {deliverySection}
            </TabsContent>
            <TabsContent value="reward" className="mt-3">
              {rewardSection}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

