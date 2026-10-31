"use client";


import { cdn } from '@/lib/utils/cdn'
import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronDown, TrendingUp, Sparkles, Upload, Download, RotateCcw, Users, Inbox, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { CoinIcon } from "@/shared/components/coin-icon";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/shared/ui/collapsible";
import {
  LIFESTONE_MATERIAL_GROUPS,
  LIFESTONE_MATERIAL_MAP,
  type LifestoneMaterialId,
} from "@/lib/data/miner_lifestone";
import { useLifestoneCalc, type RecipeResult } from "../hooks/use-lifestone-calc";
import { useGamePrices } from "@/shared/hooks/use-game-prices";
import { useUser } from "@/features/_layouts/hooks/useUser";
import { MinecraftProfile } from "@/shared/components/minecraft-preview";
import {
  useRecentSubmissions,
  useSubmitPrices,
  type PriceSubmission,
} from "../hooks/use-lifestone-price-submissions";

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

function PriceInput({
  id,
  value,
  onChange,
  selfSupplied,
  onToggleSelfSupply,
}: {
  id: LifestoneMaterialId;
  value: number;
  onChange: (id: LifestoneMaterialId, value: number) => void;
  selfSupplied?: boolean;
  onToggleSelfSupply?: () => void;
}) {
  const mat = LIFESTONE_MATERIAL_MAP[id];
  return (
    <div className={`flex items-center gap-2 py-2.5 border-b border-border last:border-0 ${selfSupplied ? "opacity-50" : ""}`}>
      <div className="w-5 h-5 shrink-0 flex items-center justify-center">
        {mat.image ? (
          <img
            src={mat.image}
            alt={mat.name}
            width={20}
            height={20}
            className="object-contain [image-rendering:pixelated]"
          />
        ) : (
          <span className="w-4 h-4 rounded bg-muted border border-border block" />
        )}
      </div>
      <span className="text-sm font-medium flex-1 min-w-0 truncate">{mat.name}</span>
      <div className="flex items-center gap-1 shrink-0">
        <input
          type="number"
          min={0}
          value={value === 0 ? "" : value}
          placeholder="0"
          disabled={selfSupplied}
          onFocus={(e) => e.target.select()}
          onChange={(e) => onChange(id, Number(e.target.value) || 0)}
          className="w-28 h-8 px-2 rounded-md text-sm font-mono text-right bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed"
        />
        <span className="text-xs text-muted-foreground w-3">G</span>
        {onToggleSelfSupply && (
          <input
            type="checkbox"
            checked={selfSupplied}
            onChange={onToggleSelfSupply}
            title="직접 수급 (비용 0으로 처리)"
            className="w-3.5 h-3.5 shrink-0 accent-primary cursor-pointer"
          />
        )}
      </div>
    </div>
  );
}

function PriceGroupSection({
  label,
  ids,
  unit,
  getPrice,
  updatePrice,
  isSelfSupplied,
  toggleSelfSupply,
}: {
  label: string;
  ids: LifestoneMaterialId[];
  unit: number;
  getPrice: (id: LifestoneMaterialId) => number;
  updatePrice: (id: LifestoneMaterialId, value: number) => void;
  isSelfSupplied: (id: LifestoneMaterialId) => boolean;
  toggleSelfSupply: (id: LifestoneMaterialId) => void;
}) {
  return (
    <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 flex items-center gap-2 border-b border-border">
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">{unit}개 기준</span>
        <span className="text-[10px] text-muted-foreground ml-auto">직접 수급 (✅)</span>
      </div>
      <div className="px-5 pb-3 pt-1">
        {ids.map(id => (
          <PriceInput
            key={id}
            id={id}
            value={getPrice(id)}
            onChange={updatePrice}
            selfSupplied={isSelfSupplied(id)}
            onToggleSelfSupply={() => toggleSelfSupply(id)}
          />
        ))}
      </div>
    </section>
  );
}

function ProductPriceSection({
  lifestoneLow, setLifestoneLow,
  lifestoneMid, setLifestoneMid,
  lifestoneHigh, setLifestoneHigh,
  abilityStonePrice, setAbilityStonePrice,
}: {
  lifestoneLow: number; setLifestoneLow: (v: number) => void;
  lifestoneMid: number; setLifestoneMid: (v: number) => void;
  lifestoneHigh: number; setLifestoneHigh: (v: number) => void;
  abilityStonePrice: number; setAbilityStonePrice: (v: number) => void;
}) {
  const items: { id: LifestoneMaterialId; value: number; setter: (v: number) => void }[] = [
    { id: "lifestone_low", value: lifestoneLow, setter: setLifestoneLow },
    { id: "lifestone_mid", value: lifestoneMid, setter: setLifestoneMid },
    { id: "lifestone_high", value: lifestoneHigh, setter: setLifestoneHigh },
    { id: "ability_stone", value: abilityStonePrice, setter: setAbilityStonePrice },
  ];
  return (
    <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 flex items-center gap-2 border-b border-border">
        <span className="text-sm font-semibold">완제품 시세</span>
        <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">개당</span>
        <Link
          href="/settings"
          prefetch={false}
          className="ml-auto text-[10px] text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
        >
          공통 설정 연동
        </Link>
      </div>
      <div className="px-5 pb-3 pt-1">
        {items.map(({ id, value, setter }) => (
          <PriceInput key={id} id={id} value={value} onChange={(_, v) => setter(v)} />
        ))}
      </div>
    </section>
  );
}

function SubmissionItem({
  submission,
  onApply,
  isLatest,
}: {
  submission: PriceSubmission;
  onApply: () => void;
  isLatest?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-muted/50 transition-all group">
      <div className="relative shrink-0">
        <MinecraftProfile avatarId={submission.submitter_minecraft_id ?? undefined} className="w-8 h-8 rounded-md border-0 group-hover:border-0 group-hover:ring-0 ring-1 ring-border/50" />
        {isLatest && (
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-card animate-pulse" />
        )}
      </div>
      <div className="flex-1 min-w-0 flex flex-col leading-tight">
        <p className="text-xs font-bold text-foreground truncate">
          {submission.submitter_nickname || submission.submitter_minecraft_id || "익명"}
        </p>
        <p className="text-[10px] text-muted-foreground/80 mt-0.5">
          {formatRelativeTime(submission.submitted_at)}
        </p>
      </div>
      <button
        onClick={onApply}
        className="shrink-0 flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground hover:shadow-sm active:scale-95 transition-all"
      >
        <Download className="w-3 h-3" />
        적용
      </button>
    </div>
  );
}

function ResultCard({
  result,
  isBestProfit,
}: {
  result: RecipeResult;
  isBestProfit?: boolean;
}) {
  const [materialsOpen, setMaterialsOpen] = useState(false);
  const { recipe, materialCosts, totalCost, marketPrice, profit, goldPerHour, revenuePerHour } = result;
  const isProfit = profit >= 0;
  const hasMarketPrice = marketPrice > 0;

  return (
    <div className={`rounded-2xl border shadow-sm overflow-hidden bg-card transition-all ${hasMarketPrice ? (isProfit ? "border-emerald-500/40" : "border-rose-500/40") : "border-border"}`}>
      <div className="px-5 py-4 border-b border-border flex items-center gap-3">
        <img
          src={recipe.image}
          alt={recipe.label}
          width={28}
          height={28}
          className="object-contain [image-rendering:pixelated]"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="font-bold text-sm">{recipe.label}</h3>
            {isBestProfit && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 inline-flex items-center gap-1">
                <TrendingUp className="w-2.5 h-2.5" /> 최고 차익
              </span>
            )}
          </div>
        </div>
        {hasMarketPrice && (
          <div className="text-right shrink-0">
            <p className={`text-[10px] font-semibold ${isProfit ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
              ×64개 차익
            </p>
            <p className={`font-mono font-black text-xl leading-none inline-flex items-center gap-1 ${isProfit ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
              {isProfit ? "+" : ""}{Math.round(profit * 64).toLocaleString()}
              <CoinIcon size={13} />
            </p>
          </div>
        )}
      </div>

      <div className="p-5 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">제작 비용</span>
            <span className="font-mono font-semibold inline-flex items-center gap-1">
              {Math.round(totalCost).toLocaleString()} <CoinIcon size={11} />
            </span>
          </div>
          {hasMarketPrice && (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">차익 (개당)</span>
                <span className={`font-mono font-semibold inline-flex items-center gap-1 ${isProfit ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {isProfit ? "+" : ""}{Math.round(profit).toLocaleString()} <CoinIcon size={11} />
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">수익 (개당, 5% 수수료)</span>
                <span className="font-mono font-semibold inline-flex items-center gap-1">
                  {Math.round(marketPrice * 0.95).toLocaleString()} <CoinIcon size={11} />
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">1시간 제작 시 수익 (재료비 미포함)</span>
                <span className="font-mono font-semibold text-muted-foreground inline-flex items-center gap-1">
                  {Math.round(revenuePerHour).toLocaleString()} <CoinIcon size={11} />
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">1시간 제작 시 순수익 (재료비 포함)</span>
                <span className={`font-mono font-semibold inline-flex items-center gap-1 ${isProfit ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {isProfit ? "+" : ""}{Math.round(goldPerHour).toLocaleString()} <CoinIcon size={11} />
                </span>
              </div>
            </>
          )}
        </div>

        <Collapsible open={materialsOpen} onOpenChange={setMaterialsOpen}>
          <CollapsibleTrigger className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors pt-1">
            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${materialsOpen ? "rotate-180" : ""}`} />
            재료 내역
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="mt-2 space-y-1.5 pl-1">
              {materialCosts.map(mat => {
                const def = LIFESTONE_MATERIAL_MAP[mat.id];
                return (
                  <div key={mat.id} className="flex items-center gap-1.5 text-xs">
                    {def.image && (
                      <img
                        src={def.image}
                        alt={def.name}
                        width={14}
                        height={14}
                        className="object-contain [image-rendering:pixelated] shrink-0"
                      />
                    )}
                    <span className="text-muted-foreground flex-1">{def.name} × {mat.amount}</span>
                    <span className="font-mono text-foreground">{Math.round(mat.cost).toLocaleString()}</span>
                    <CoinIcon size={10} />
                  </div>
                );
              })}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {!hasMarketPrice && (
          <p className="text-xs text-muted-foreground text-center py-1">
            완제품 시세를 입력하면 차익이 표시됩니다
          </p>
        )}
      </div>
    </div>
  );
}

function BestRecommendCard({ results }: { results: RecipeResult[] }) {
  const eligible = results.filter(r => r.marketPrice > 0);
  if (eligible.length === 0) return null;

  const best = eligible.reduce((a, b) => (b.profit > a.profit ? b : a));
  const isProfit = best.profit >= 0;

  return (
    <div className={`rounded-2xl border shadow-sm px-5 py-4 flex items-center gap-4 ${isProfit ? "bg-emerald-500/10 border-emerald-500/30" : "bg-rose-500/10 border-rose-500/30"}`}>
      <div className="shrink-0 relative">
        <img
          src={best.recipe.image}
          alt={best.recipe.label}
          width={38}
          height={38}
          className="object-contain [image-rendering:pixelated]"
        />
        <Sparkles className="w-4 h-4 text-amber-500 absolute -top-1 -right-1 animate-pulse" />
      </div>
      <div className="flex-1 min-w-0">
        <span className={`text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full ${isProfit ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-rose-500/20 text-rose-600 dark:text-rose-400"}`}>
          🏆 최고 차익 1위
        </span>
        <p className="font-bold text-base text-foreground mt-0.5">{best.recipe.label}</p>
      </div>
      <p className={`font-mono font-black text-xl leading-none inline-flex items-center gap-1 shrink-0 ${isProfit ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
        {isProfit ? "+" : ""}{Math.round(best.profit * 64).toLocaleString()} <CoinIcon size={14} />
      </p>
    </div>
  );
}

export function LifestoneCalcClient() {
  const { prices, updatePrice, getPrice, isSelfSupplied, toggleSelfSupply, results, loadPrices, resetPrices, furnaceSpeedLevel, furnaceSpeedPercent } = useLifestoneCalc();
  const {
    lifestoneLow, setLifestoneLow,
    lifestoneMid, setLifestoneMid,
    lifestoneHigh, setLifestoneHigh,
    abilityStonePrice, setAbilityStonePrice,
  } = useGamePrices();
  const { user, isLoggedIn } = useUser();
  const { data: submissions, isLoading: submissionsLoading } = useRecentSubmissions();
  const submitMutation = useSubmitPrices();

  const [sortBy, setSortBy] = useState<'default' | 'profit'>('default');
  const [cooldownSec, setCooldownSec] = useState(0);
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => { if (cooldownRef.current) clearInterval(cooldownRef.current); };
  }, []);

  function startCooldown() {
    setCooldownSec(60);
    cooldownRef.current = setInterval(() => {
      setCooldownSec(prev => {
        if (prev <= 1) {
          clearInterval(cooldownRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  const sortedResults = useMemo(() => {
    if (sortBy === 'profit') {
      return [...results].sort((a, b) => b.profit - a.profit);
    }
    return results;
  }, [results, sortBy]);

  const bestProfit = useMemo(() => {
    const eligible = results.filter(r => r.marketPrice > 0);
    if (eligible.length === 0) return null;
    return eligible.reduce((a, b) => (b.profit > a.profit ? b : a));
  }, [results]);

  function handleUpload() {
    if (!user || cooldownSec > 0) return;
    if (!confirm("현재 입력된 시세를 업로드할까요?")) return;
    submitMutation.mutate({
      userId: user.id,
      materialPrices: prices as Record<string, number>,
      productPrices: {
        lifestone_low: lifestoneLow,
        lifestone_mid: lifestoneMid,
        lifestone_high: lifestoneHigh,
        ability_stone: abilityStonePrice,
      },
      submitterName: user.name,
      submitterNickname: user.nickname ?? null,
      submitterAvatar: user.avatarUrl ?? null,
      submitterMinecraftId: user.minecraft_id ?? null,
    }, { onSuccess: startCooldown });
  }

  function handleReset() {
    if (!confirm("재료 시세와 직접 수급 체크를 모두 초기화할까요?\n(완제품 시세는 유지됩니다)")) return;
    resetPrices();
    toast.success("재료 시세를 초기화했어요");
  }

  function handleApply(submission: PriceSubmission) {
    loadPrices(submission.material_prices as any);
    const pp = submission.product_prices;
    if (pp.lifestone_low) setLifestoneLow(pp.lifestone_low);
    if (pp.lifestone_mid) setLifestoneMid(pp.lifestone_mid);
    if (pp.lifestone_high) setLifestoneHigh(pp.lifestone_high);
    if (pp.ability_stone) setAbilityStonePrice(pp.ability_stone);
    toast.success("시세를 적용했어요!");
  }

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-1">
              <img src={cdn("/img/miner/enhance/low.png")} alt="하급" width={32} height={32} className="object-contain [image-rendering:pixelated]" />
              <img src={cdn("/img/miner/enhance/mid.png")} alt="중급" width={32} height={32} className="object-contain [image-rendering:pixelated]" />
              <img src={cdn("/img/miner/enhance/high.png")} alt="상급" width={32} height={32} className="object-contain [image-rendering:pixelated]" />
            </div>
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Lifestone Calculator</span>
              <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
                라이프스톤 계산기
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <a
                  href="https://wiki.ddingtycoon.kr/ko/articles/%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4-804e71dc#%F0%9F%92%8E-%EA%B0%95%ED%99%94-%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  공식 문서로 이동
                </a>
                <span className="text-[10px] text-muted-foreground/70 font-mono">최근 반영 2026-11-01</span>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

          <div className="order-2 lg:order-1 lg:sticky lg:top-4 space-y-3">
            {/* 시세 공유 */}
            <section className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="px-4 py-3.5 border-b border-border">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 shadow-sm">
                      <Users className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold">시세 공유</p>
                        {submissions && submissions.length > 0 && (
                          <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full leading-none">
                            {submissions.length}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                        다른 유저의 시세를 바로 적용해보세요
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleUpload}
                    disabled={!isLoggedIn || submitMutation.isPending || cooldownSec > 0}
                    title={!isLoggedIn ? "로그인이 필요해요" : undefined}
                    className="shrink-0 flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:active:scale-100 transition-all"
                  >
                    <Upload className="w-3 h-3" />
                    {submitMutation.isPending
                      ? "업로드 중"
                      : cooldownSec > 0
                        ? `${cooldownSec}s`
                        : isLoggedIn
                          ? "업로드"
                          : "로그인 필요"}
                  </button>
                </div>
              </div>

              <div className="px-2 pb-2 pt-1.5">
                {submissionsLoading ? (
                  <div className="py-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <span className="w-3 h-3 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                    불러오는 중...
                  </div>
                ) : !submissions || submissions.length === 0 ? (
                  <div className="py-6 flex flex-col items-center gap-2 text-center">
                    <div className="w-10 h-10 rounded-full bg-muted/60 flex items-center justify-center">
                      <Inbox className="w-4 h-4 text-muted-foreground/60" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">아직 공유된 시세가 없어요</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-0.5">첫 업로드의 주인공이 되어보세요!</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col max-h-[220px] overflow-y-auto pr-0.5 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full">
                    {submissions.map((s, idx) => (
                      <SubmissionItem key={s.id} submission={s} onApply={() => handleApply(s)} isLatest={idx === 0} />
                    ))}
                  </div>
                )}
              </div>
            </section>

            <div className="flex items-center justify-between px-1 pt-2">
              <span className="text-xs font-semibold text-muted-foreground">재료 시세 입력</span>
              <button
                onClick={handleReset}
                className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                초기화
              </button>
            </div>
            {LIFESTONE_MATERIAL_GROUPS.map(group => (
              <PriceGroupSection
                key={group.label}
                label={group.label}
                ids={group.ids}
                unit={group.unit}
                getPrice={getPrice}
                updatePrice={updatePrice}
                isSelfSupplied={isSelfSupplied}
                toggleSelfSupply={toggleSelfSupply}
              />
            ))}
            <ProductPriceSection
              lifestoneLow={lifestoneLow} setLifestoneLow={setLifestoneLow}
              lifestoneMid={lifestoneMid} setLifestoneMid={setLifestoneMid}
              lifestoneHigh={lifestoneHigh} setLifestoneHigh={setLifestoneHigh}
              abilityStonePrice={abilityStonePrice} setAbilityStonePrice={setAbilityStonePrice}
            />
          </div>

          <div className="order-1 lg:order-2 space-y-4">
            <BestRecommendCard results={results} />

            <div className="flex items-center justify-between px-1 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  레시피 결과 ({sortedResults.length})
                </span>
                {furnaceSpeedLevel > 0 ? (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    초고속 용광로 Lv.{furnaceSpeedLevel} ({furnaceSpeedPercent}% 감소)
                  </span>
                ) : (
                  <Link href="/miner/setting" prefetch={false} className="text-[10px] text-muted-foreground/60 hover:text-muted-foreground transition-colors underline underline-offset-2">
                    초고속 용광로 미적용
                  </Link>
                )}
              </div>
              <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl text-xs">
                <button
                  onClick={() => setSortBy('default')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all ${sortBy === 'default' ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                >
                  기본순
                </button>
                <button
                  onClick={() => setSortBy('profit')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all ${sortBy === 'profit' ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                >
                  차익순
                </button>
              </div>
            </div>

            {sortedResults.map(result => (
              <ResultCard
                key={result.recipe.output}
                result={result}
                isBestProfit={bestProfit?.recipe.output === result.recipe.output && result.profit > 0}
              />
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
