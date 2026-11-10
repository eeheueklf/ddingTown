"use client";

import { useMemo, useState } from "react";
import {
  Boxes,
  ChevronDown,
  ExternalLink,
  Info,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Sliders,
  Wrench,
} from "lucide-react";

import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { cdn } from "@/lib/utils/cdn";
import { cn } from "@/lib/utils/format";
import {
  BOAT_FISHING_AREAS,
  DEEP_SEA_RESOURCES,
  DEEP_SEA_RESOURCE_LABEL,
  KIT_DURABILITY_RESTORE,
  KIT_RECIPES,
  RESOURCE_INPUT_MAX,
  type AreaId,
  type DeepSeaResource,
} from "@/lib/data/fisher_boat_fishing";
import { calculateMaxKits, type ResourceInventory } from "../lib/calculate-max-kits";
import { buildRecommendations } from "../lib/recommend-area";
import {
  buildSkillModifiers,
  INSCRIPTION_META,
  SKILL_META,
  type BoatFishingConfig,
  type InscriptionConfig,
} from "../lib/skill-modifiers";

const DEFAULT_INVENTORY: ResourceInventory = {
  scrap: 0, fragment: 0, ore: 0, fuel: 0, core: 0,
};

const DEFAULT_SKILL_CONFIG: BoatFishingConfig = {
  doubleCatch: 0,
  nightLegend: 0,
  fishPrice: 0,
  stormFisher: 0,
  keyFragment: 0,
  treasureHunter: 0,
};

const SKILL_ICON: Record<string, string> = {
  doubleCatch: cdn("/img/fisher/expert/skill_ocean_2.png"),
  nightLegend: cdn("/img/fisher/expert/skill_ocean_4.png"),
  fishPrice: cdn("/img/fisher/expert/skill_ocean_8.png"),
  stormFisher: cdn("/img/fisher/expert/skill_ocean_13.png"),
  keyFragment: cdn("/img/fisher/expert/skill_ocean_12.png"),
  treasureHunter: cdn("/img/fisher/expert/skill_ocean_17.png"),
};

const INSCRIPTION_ICON: Record<string, string> = {
  FISH_LUCK: cdn("/img/shared/enchant_icon/engraving/luck_of_the_sea.png"),
};

const RESOURCE_IMG: Record<DeepSeaResource, string> = {
  scrap: "repair_scrap.png",
  fragment: "repair_aurora.png",
  ore: "repair_titanium.png",
  fuel: "repair_fuel.png",
  core: "repair_core.png",
};

const AREA_OVERLAYS: readonly {
  id: AreaId;
  img: string;
  alt: string;
  pos: string;
}[] = [
    { id: "plain", img: "basic_ocean.png", alt: "기본 해역", pos: "left-[5%] top-[10%] w-[23%]" },
    { id: "trash", img: "trash_ocean.png", alt: "쓰레기 해역", pos: "left-[25%] top-[25%] w-[23%]" },
    { id: "coral", img: "coral_ocean.png", alt: "산호 해역", pos: "left-[5%] top-[50%] w-[23%]" },
    { id: "glacier", img: "ice_ocean.png", alt: "빙하 해역", pos: "right-[10%] top-[20%] w-[20%]" },
    { id: "crimson", img: "crimson_ocean.png", alt: "크림슨 해역", pos: "right-[30%] top-[14%] w-[20%]" },
    { id: "deep", img: "deep_ocean.png", alt: "심해 해역", pos: "right-[35%] top-[50%] w-[23%]" },
    { id: "pollution", img: "poison_ocean.png", alt: "오염 해역", pos: "right-[5%] top-[50%] w-[20%]" },
  ];

function formatGold(v: number): string {
  return `${Math.round(v).toLocaleString("ko-KR")} G`;
}

export function BoatFishingClient() {
  const [inventory, setInventory] = useLocalStorage<ResourceInventory>(
    STORAGE_KEYS.FISHER_BOAT_FISHING_INPUT,
    DEFAULT_INVENTORY,
  );
  const [skillConfig] = useLocalStorage<BoatFishingConfig>(
    STORAGE_KEYS.FISHER_EXPERT_CONFIG,
    DEFAULT_SKILL_CONFIG,
  );
  const [inscriptionConfig] = useLocalStorage<InscriptionConfig>(
    STORAGE_KEYS.FISHER_INSCRIPTION_CONFIG,
    {},
  );
  const [hoveredArea, setHoveredArea] = useState<AreaId | null>(null);
  const [activeArea, setActiveArea] = useState<AreaId | null>(null);
  const focusedArea = hoveredArea ?? activeArea;

  const modifiers = useMemo(
    () => buildSkillModifiers(skillConfig, inscriptionConfig),
    [skillConfig, inscriptionConfig],
  );
  const activeSkills = useMemo(
    () => SKILL_META.filter((s) => (skillConfig?.[s.key] ?? 0) > 0),
    [skillConfig],
  );
  const activeInscriptions = useMemo(
    () => INSCRIPTION_META.filter((i) => (inscriptionConfig?.[i.key] ?? 0) > 0),
    [inscriptionConfig],
  );

  const kitsResult = useMemo(() => calculateMaxKits(inventory), [inventory]);
  const recommendations = useMemo(
    () => buildRecommendations(inventory, modifiers),
    [inventory, modifiers],
  );
  const focusedAreaData = useMemo(
    () => (focusedArea ? BOAT_FISHING_AREAS.find((a) => a.id === focusedArea) : undefined),
    [focusedArea],
  );
  const focusedRecommendation = useMemo(
    () => (focusedArea ? recommendations.find((r) => r.area.id === focusedArea) : undefined),
    [focusedArea, recommendations],
  );
  const leftoverTopArea = useMemo(() => {
    const recs = buildRecommendations(kitsResult.leftover, modifiers);
    return (
      [...recs].sort((a, b) => {
        const kitDiff = b.kitPerDurability - a.kitPerDurability;
        if (Math.abs(kitDiff) > 1e-9) return kitDiff;
        return b.goldPerDurability - a.goldPerDurability;
      })[0] ?? null
    );
  }, [kitsResult.leftover, modifiers]);

  const neededResourceAreas = useMemo(() => {
    if (!leftoverTopArea) return [];
    return leftoverTopArea.area.drops.map((resource) => ({
      resource,
      areas: BOAT_FISHING_AREAS.filter(
        (a) => a.drops[0] === resource || a.drops[1] === resource,
      ),
    }));
  }, [leftoverTopArea]);

  const setResource = (key: DeepSeaResource, value: number) => {
    const clamped = Math.max(0, Math.min(RESOURCE_INPUT_MAX, Math.floor(value || 0)));
    setInventory((prev) => ({ ...prev, [key]: clamped }));
  };

  const updateResource = (key: DeepSeaResource, delta: number) => {
    setResource(key, (inventory[key] || 0) + delta);
  };

  const resetInventory = () => setInventory(DEFAULT_INVENTORY);

  const applyLeftover = () => setInventory(kitsResult.leftover);

  const skillPills = [
    ...activeSkills.map((s) => ({
      key: `s-${s.key}`,
      label: s.label,
      lv: skillConfig?.[s.key] ?? 0,
      icon: SKILL_ICON[s.key],
      kind: "skill" as const,
    })),
    ...activeInscriptions.map((i) => ({
      key: `i-${i.key}`,
      label: i.label,
      lv: inscriptionConfig?.[i.key] ?? 0,
      icon: INSCRIPTION_ICON[i.key],
      kind: "inscription" as const,
    })),
  ];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl border border-border/60 bg-muted/40">
        <span className="text-[11px] text-muted-foreground">본 페이지의 이미지 및 설명 출처:</span>
        <a
          href="https://wiki.ddingtycoon.kr/ko/articles/%EB%B0%B0-%EB%82%9A%EC%8B%9C-759258f4"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-foreground border border-border px-2 py-1 rounded-full hover:bg-background transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          공식 문서로 이동
        </a>
        <span className="text-[11px] text-muted-foreground/80 font-mono">게시일 2026-10-30</span>
      </div>
      <div className="flex flex-col items-center justify-center gap-4 lg:flex-row lg:items-start">
        <div className="relative inline-block">
          <img
            src={cdn("/img/fisher/boat_fishing/boat_fishing.png")}
            alt="배 낚시"
            className="block max-w-full"
          />
          {AREA_OVERLAYS.map((o) => {
            const isFocused = focusedArea === o.id;
            const dim = focusedArea !== null && !isFocused;
            return (
              <img
                key={o.id}
                src={cdn(`/img/fisher/boat_fishing/${o.img}`)}
                alt={o.alt}
                onMouseEnter={() => setHoveredArea(o.id)}
                onMouseLeave={() => setHoveredArea(null)}
                onClick={() => setActiveArea((prev) => (prev === o.id ? null : o.id))}
                className={cn(
                  "absolute cursor-pointer transition-all duration-200",
                  o.pos,
                  isFocused && "scale-110 drop-shadow-lg",
                  dim && "opacity-60",
                )}
              />
            );
          })}
          {focusedArea &&
            (() => {
              const area = focusedAreaData;
              const rec = focusedRecommendation;
              if (!area) return null;
              return (
                <div className="pointer-events-none absolute left-1/2 top-2 z-10 w-[80%] max-w-xs -translate-x-1/2 animate-in fade-in slide-in-from-top-1 rounded-xl border border-blue-500/40 bg-background/95 p-3 text-xs shadow-lg backdrop-blur">
                  <div className="mb-1.5 flex items-center gap-1.5 border-b border-border pb-1.5">
                    <span className="text-base">{area.emoji}</span>
                    <span className="text-sm font-bold text-foreground">{area.label}</span>
                  </div>
                  <div className="space-y-0.5 text-[11px] text-muted-foreground">
                    <div>
                      드롭:{" "}
                      <span className="font-medium text-foreground">
                        {area.drops.map((d) => DEEP_SEA_RESOURCE_LABEL[d]).join(", ")}
                      </span>
                    </div>
                    {rec && (
                      <div>
                        물고기 확률{" "}
                        <span className="font-mono text-foreground">
                          {(rec.pFish * 100).toFixed(0)}%
                        </span>
                      </div>
                    )}
                    {area.gradeProb.legendary !== undefined && (
                      <div>
                        전설{" "}
                        <span className="font-mono text-amber-500">
                          {(area.gradeProb.legendary * 100).toFixed(1)}%
                        </span>
                        {area.gradeMult.legendary !== undefined && (
                          <>{" · "}<span className="font-mono text-amber-500">{area.gradeMult.legendary}×</span></>
                        )}
                      </div>
                    )}
                    {area.gradeProb.mythic !== undefined && (
                      <div>
                        신화{" "}
                        <span className="font-mono text-rose-500">
                          {(area.gradeProb.mythic * 100).toFixed(1)}%
                        </span>
                        {area.gradeMult.mythic !== undefined && (
                          <>{" · "}<span className="font-mono text-rose-500">{area.gradeMult.mythic}×</span></>
                        )}
                      </div>
                    )}
                    <div>
                      쓰레기 확률{" "}
                      <span className="font-mono text-foreground">
                        {(area.trashChance * 100).toFixed(0)}%
                      </span>
                      {" · "}열쇠조각 확률{" "}
                      <span className="font-mono text-foreground">
                        {(area.keyChance * 100).toFixed(0)}%
                      </span>
                    </div>
                    {area.id === "glacier" && (
                      <div>
                        심해 자원 추가 드롭 확률{" "}
                        <span className="font-mono text-foreground">
                          {(area.deepSeaDropChance * 100).toFixed(0)}%
                        </span>
                      </div>
                    )}
                    {rec && (
                      <div>
                        수리 키트 1개당{" "}
                        <span className="font-mono font-bold text-blue-500">
                          {formatGold(rec.goldPerDurability * KIT_DURABILITY_RESTORE)}
                        </span>
                      </div>
                    )}
                    {area.note && <div className="text-rose-500">{area.note}</div>}
                  </div>
                </div>
              );
            })()}
        </div>

        {(() => {
          const hasContent = skillPills.length > 0 || !!focusedAreaData;
          return (
            <aside
              className={cn(
                "w-full flex-col gap-3 lg:flex lg:w-56 lg:shrink-0",
                hasContent ? "flex" : "hidden",
              )}
            >
            {skillPills.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
                <div className="mb-2 flex items-center gap-1.5 border-b border-border pb-2 text-[11px] font-bold text-muted-foreground">
                  <Sliders className="h-3.5 w-3.5 text-blue-500" /> 적용 스킬·각인
                </div>
                <div className="flex flex-wrap gap-1.5 lg:flex-col">
                  {skillPills.map((p) => (
                    <span
                      key={p.key}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium shadow-sm",
                        p.kind === "inscription"
                          ? "border-amber-500/40 bg-gradient-to-br from-amber-500/15 to-rose-500/10 text-foreground"
                          : "border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-sky-500/5 text-foreground",
                      )}
                    >
                      {p.icon && (
                        <img
                          src={p.icon}
                          alt={p.label}
                          className="h-4 w-4 shrink-0 rounded object-contain"
                        />
                      )}
                      <span className="flex-1 truncate">{p.label}</span>
                      <strong
                        className={cn(
                          "rounded px-1 font-mono text-[10px] font-bold",
                          p.kind === "inscription"
                            ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                            : "bg-blue-500/20 text-blue-600 dark:text-blue-400",
                        )}
                      >
                        Lv.{p.lv}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
            {focusedAreaData && (
              <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-sm">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span className="text-muted-foreground">가까운 선착장</span>
                <span className="font-mono font-bold text-foreground">
                  {focusedAreaData.dockCoords.x}, {focusedAreaData.dockCoords.y}, {focusedAreaData.dockCoords.z}
                </span>
              </div>
            )}
            </aside>
          );
        })()}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Boxes className="h-4 w-4 text-blue-500" /> 보유 심해 자원
            </h2>
            <button
              type="button"
              onClick={resetInventory}
              className="flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              <RotateCcw className="h-3 w-3" /> 초기화
            </button>
          </div>

          <div className="space-y-2">
            {DEEP_SEA_RESOURCES.map((key) => {
              const val = inventory[key] ?? 0;
              return (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-border bg-muted/30 p-2.5 transition-colors hover:border-border/80"
                >
                  <div className="flex items-center gap-2">
                    <img
                      src={cdn(`/img/fisher/boat_fishing/${RESOURCE_IMG[key]}`)}
                      alt={DEEP_SEA_RESOURCE_LABEL[key]}
                      className="h-5 w-5 object-contain"
                    />
                    <span className="text-xs font-bold text-foreground">
                      {DEEP_SEA_RESOURCE_LABEL[key]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateResource(key, -1)}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:text-foreground hover:bg-muted"
                    >
                      <Minus className="h-2.5 w-2.5" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={RESOURCE_INPUT_MAX}
                      value={val}
                      onChange={(e) => setResource(key, Number(e.target.value))}
                      className="h-6 w-14 rounded-md border border-border bg-background text-center font-mono text-xs font-bold text-blue-500 focus:border-blue-500 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => updateResource(key, 1)}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:text-foreground hover:bg-muted"
                    >
                      <Plus className="h-2.5 w-2.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm lg:col-span-7">
          <div className="space-y-4">

            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              어선 수리 키트
            </h3>
            <div className="flex items-center justify-between rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white shadow-sm sm:p-5">
              <div className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  최대 제작 수량
                </span>
                <div className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  <span className="font-mono text-3xl text-blue-400 sm:text-4xl">
                    {kitsResult.total}
                  </span>
                  <span className="ml-1 text-base font-normal text-slate-300">
                    개 제작 가능
                  </span>
                </div>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/20 sm:h-12 sm:w-12">
                <img
                  src={cdn("/img/fisher/boat_fishing/wood_fish_boat.png")}
                  alt="어선 수리 키트"
                  className="h-7 w-7 object-contain sm:h-8 sm:w-8"
                />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                레시피 실행 내역
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {KIT_RECIPES.map((recipe) => {
                  const count = kitsResult.counts[`r${recipe.id}` as "r1" | "r2" | "r3"];
                  const active = count > 0;
                  return (
                    <div
                      key={recipe.id}
                      className={cn(
                        "flex items-center justify-between rounded-xl border px-3 py-2 text-xs",
                        active
                          ? "border-blue-500/30 bg-blue-500/5"
                          : "border-border bg-muted/30",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span className={cn("font-bold", active ? "text-blue-500" : "text-foreground")}>
                          {recipe.label}
                        </span>
                        <span className="hidden text-[11px] text-muted-foreground sm:inline">
                          ({recipe.materials.map((m) => DEEP_SEA_RESOURCE_LABEL[m]).join(" + ")})
                        </span>
                      </div>
                      <span
                        className={cn(
                          "font-mono font-bold",
                          active
                            ? "rounded border border-blue-500/30 bg-background px-2 py-0.5 text-blue-500"
                            : "text-muted-foreground",
                        )}
                      >
                        {count}회
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-4 border-t border-border pt-4">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  제작 후 잔여 자원
                </h3>
                <button
                  type="button"
                  onClick={applyLeftover}
                  disabled={kitsResult.total === 0}
                  className="flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/5 px-2 py-1 text-[11px] font-bold text-blue-500 transition-colors hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:border-border disabled:bg-transparent disabled:text-muted-foreground disabled:hover:bg-transparent"
                >
                  <Wrench className="h-3 w-3" /> 보유 자원에 반영
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {DEEP_SEA_RESOURCES.map((key) => {
                  const count = kitsResult.leftover[key];
                  const label = DEEP_SEA_RESOURCE_LABEL[key]
                    .replace("심해의 ", "")
                    .replace("심연의 ", "");
                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-border bg-muted/30 p-2 text-center"
                    >
                      <div className="truncate text-[10px] font-medium text-muted-foreground">
                        {label}
                      </div>
                      <div
                        className={cn(
                          "font-mono text-xs font-bold",
                          count > 0 ? "text-blue-500" : "text-muted-foreground",
                        )}
                      >
                        {count}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {leftoverTopArea && (
              <div>
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  잔여 자원 기준 추천 해역
                </h3>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-500/30 bg-blue-500/5 px-3 py-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 font-mono text-[10px] font-bold text-blue-500">
                        1
                      </span>
                      <span className="text-base">{leftoverTopArea.area.emoji}</span>
                      <span className="truncate font-bold text-foreground">
                        {leftoverTopArea.area.label}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {leftoverTopArea.area.drops.map((d) => (
                        <img
                          key={d}
                          src={cdn(`/img/fisher/boat_fishing/${RESOURCE_IMG[d]}`)}
                          alt={DEEP_SEA_RESOURCE_LABEL[d]}
                          title={DEEP_SEA_RESOURCE_LABEL[d]}
                          className="h-5 w-5 object-contain"
                        />
                      ))}
                    </div>
                  </div>
                  {neededResourceAreas.map(({ resource, areas }) => (
                    <div key={resource} className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <img
                          src={cdn(`/img/fisher/boat_fishing/${RESOURCE_IMG[resource]}`)}
                          alt={DEEP_SEA_RESOURCE_LABEL[resource]}
                          className="h-4 w-4 shrink-0 object-contain"
                        />
                        <span>{DEEP_SEA_RESOURCE_LABEL[resource]}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {areas.map((a) => (
                          <span key={a.id} className="flex items-center gap-0.5 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-foreground">
                            <span>{a.emoji}</span>
                            <span>{a.label}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
        <details className="group">
          <summary className="flex cursor-pointer list-none select-none items-center justify-between text-xs font-bold text-foreground">
            <span className="flex items-center gap-2">
              <Info className="h-3.5 w-3.5 text-blue-500" /> 계산 가정 및 규칙 정보
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-3 space-y-1.5 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
            <p>• 바다 상자 2%, 열쇠 조각·쓰레기는 해역별 확률. 물고기 확률 = 1 − 상자 − 열쇠 − 쓰레기.</p>
            <p>• 심해 자원 드롭 확률은 낚시 성공(물고기) 시 10%, 빙하 해역은 20%. 두 자원 중 하나가 50% 확률 적용.</p>
            <p>• 내구도 소모: 낚시 1회당 10 (빙하 해역은 20 소모). 수리키트 1개당 내구도 {KIT_DURABILITY_RESTORE} 회복.</p>
            <p>• 등급별 길이 배율은 평균값 사용.</p>
            <p>• 쓰레기값, 수리키트값, 열쇠값, 상자값은 수익 계산에 포함되지 않습니다.</p>
          </div>
        </details>
      </section>
    </main>
  );
}
