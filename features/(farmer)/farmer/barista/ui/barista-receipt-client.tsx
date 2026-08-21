"use client";


import { cdn } from '@/lib/utils/cdn'
import Link from "next/link";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { RotateCcw, Download, Copy, AlertCircle, ExternalLink } from "lucide-react";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import { cn } from "@/lib/utils/format";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { FARMER_SKILL_DATA } from "@/lib/data/farmer_info";
import {
  NPCS,
  NPC_GRADE_COLORS,
  NPC_GRADE_LABEL,
  GRADE_CUBE,
  GRADE_MILK,
  CUP_CUBE,
  type NpcGrade,
} from "@/lib/data/farmer_barista";

type Orders = Record<NpcGrade, Record<string, number>>;

const DEFAULT_ORDERS: Orders = { C: {}, B: {}, A: {}, S: {} };

const INSTANT_COFFEE = {
  name: '인스턴트 커피',
  price: 20000,
  material: { name: '커피 가루', amount: 10 },
  image: cdn('/img/farmer/barista/coffee_powder.png'),
};

const MATERIAL_CATEGORIES: { label: string; keys: string[] }[] = [
  { label: '컵', keys: ['머그컵', '유리컵'] },
  { label: '기본 재료', keys: ['커피 가루', '뜨거운 큐브', '차가운 큐브', '스팀 우유'] },
  { label: '분말', keys: ['검정 분말', '초코 분말', '순백 분말', '눈꽃 분말', '숯 분말', '버섯 분말', '돌 분말', '녹색 분말'] },
  { label: '특수 재료', keys: ['양귀비', '피뢰침', '짙은 참나무 잎', '심층암', '쿠키', '흑요석', '키 작은 잔디', '벚나무 원목', '섬록암', '철 문', '자수정 블록', '황금 당근'] },
];

const MATERIAL_IMAGE: Record<string, string> = {
  '머그컵': cdn('/img/farmer/barista/mug_cup.png'),
  '유리컵': cdn('/img/farmer/barista/glass_cup.png'),
  '커피 가루': cdn('/img/farmer/barista/coffee_powder.png'),
  '뜨거운 큐브': cdn('/img/farmer/barista/hot_cube.png'),
  '차가운 큐브': cdn('/img/farmer/barista/cold_cube.png'),
  '스팀 우유': cdn('/img/farmer/barista/steamed_milk.png'),
  '검정 분말': cdn('/img/farmer/barista/black_powder.png'),
  '초코 분말': cdn('/img/farmer/barista/choco_powder.png'),
  '순백 분말': cdn('/img/farmer/barista/purewhite_powder.png'),
  '눈꽃 분말': cdn('/img/farmer/barista/snow_powder.png'),
  '숯 분말': cdn('/img/farmer/barista/charcoal_powder.png'),
  '버섯 분말': cdn('/img/farmer/barista/mushroom_powder.png'),
  '돌 분말': cdn('/img/farmer/barista/stone_powder.png'),
  '녹색 분말': cdn('/img/farmer/barista/green_powder.png'),
  '양귀비': cdn('/img/farmer/barista/Invicon_Poppy.png'),
  '피뢰침': cdn('/img/farmer/barista/Lightning_Rod.png'),
  '심층암': cdn('/img/farmer/barista/deepslate.png'),
  '쿠키': cdn('/img/farmer/barista/cookie.png'),
  '흑요석': cdn('/img/farmer/barista/Invicon_Obsidian.png'),
  '키 작은 잔디': cdn('/img/farmer/barista/Invicon_Short_Grass.png'),
  '벚나무 원목': cdn('/img/farmer/barista/Invicon_Cherry_Log.png'),
  '철 문': cdn('/img/farmer/barista/Invicon_Iron_Door.png'),
  '자수정 블록': cdn('/img/farmer/barista/Invicon_Block_of_Amethyst.png'),
  '황금 당근': cdn('/img/farmer/barista/Invicon_Golden_Carrot.png'),
  '짙은 참나무 잎': cdn('/img/farmer/barista/Dark_Oak_Leaves.webp'),
  '섬록암': cdn('/img/farmer/barista/Polished_Diorite.webp'),
};


function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

function fmtQty(qty: number) {
  if (qty < 64) return `${qty}개`;
  const sets = Math.floor(qty / 64);
  const rem = qty % 64;
  return rem > 0 ? `${sets}셋 ${rem}개` : `${sets}셋`;
}

export function BaristaReceiptClient() {
  const [unlockedNpcs, setUnlockedNpcs] = useLocalStorage<NpcGrade[]>(
    STORAGE_KEYS.FARMER_BARISTA_UNLOCKED_NPCS,
    ["C"],
  );
  const [orders, setOrders] = useLocalStorage<Orders>(
    STORAGE_KEYS.FARMER_BARISTA_ORDERS,
    DEFAULT_ORDERS,
  );
  const [hideTips, setHideTips] = useLocalStorage<boolean>(
    STORAGE_KEYS.FARMER_BARISTA_HIDE_TIPS,
    false,
  );
  const [instantQty, setInstantQty] = useLocalStorage<number>(
    STORAGE_KEYS.FARMER_BARISTA_INSTANT_QTY,
    0,
  );

  const [farmerConfig] = useLocalStorage<{ coffeePrice?: number }>(
    STORAGE_KEYS.FARMER_EXPERT_CONFIG,
    {},
  );
  const coffeePriceLv = farmerConfig?.coffeePrice ?? 0;
  const coffeePriceBonus = coffeePriceLv > 0
    ? (FARMER_SKILL_DATA.COFFEE_PRICE[coffeePriceLv - 1]?.effect ?? 0)
    : 0;

  const receiptRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isCopyingImage, setIsCopyingImage] = useState(false);
  const [receiptDate, setReceiptDate] = useState("");

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const h = now.getHours();
    const min = now.getMinutes();
    setReceiptDate(`${String(y).slice(2)}년 ${m}월 ${d}일 ${h}시 ${min}분`);
  }, []);


  const clipPath = useMemo(() => {
    const steps = 40;
    const topPoints: string[] = [];
    const bottomPoints: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const pct = (i / steps) * 100;
      const isEven = i % 2 === 0;
      topPoints.push(`${pct}% ${isEven ? "0px" : "6px"}`);
      bottomPoints.push(`${100 - pct}% calc(100% - ${isEven ? "0px" : "6px"})`);
    }
    return `polygon(${[...topPoints, ...bottomPoints].join(", ")})`;
  }, []);

  const toggleNpc = useCallback(
    (grade: NpcGrade) => {
      setUnlockedNpcs((prev) =>
        prev.includes(grade) ? prev.filter((g) => g !== grade) : [...prev, grade],
      );
    },
    [setUnlockedNpcs],
  );

  const updateOrder = useCallback(
    (npcGrade: NpcGrade, coffeeName: string, qty: number) => {
      setOrders((prev) => ({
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

  const instantRevenue = INSTANT_COFFEE.price * instantQty;

  const result = useMemo(() => {
    let totalRevenue = 0;
    const priceMultiplier = 1 + coffeePriceBonus / 100;

    const npcResults = NPCS.filter((npc) => unlockedNpcs.includes(npc.grade)).map((npc) => {
      const npcOrders = orders[npc.grade] ?? {};
      const coffeeResults = npc.coffees
        .filter((c) => (npcOrders[c.name] ?? 0) > 0)
        .map((c) => {
          const qty = npcOrders[c.name] ?? 0;
          const revenue = Math.round(c.price * priceMultiplier) * qty;
          totalRevenue += revenue;
          return { ...c, qty, revenue };
        });

      return { npc, coffeeResults, npcRevenue: coffeeResults.reduce((s, r) => s + r.revenue, 0) };
    });

    totalRevenue += instantRevenue;

    return { totalRevenue, npcResults };
  }, [orders, unlockedNpcs, coffeePriceBonus, instantRevenue]);

  const materialTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    const add = (name: string, amount: number) => { totals[name] = (totals[name] ?? 0) + amount; };

    NPCS.filter(npc => unlockedNpcs.includes(npc.grade)).forEach(npc => {
      const npcOrders = orders[npc.grade] ?? {};
      npc.coffees.forEach(coffee => {
        const qty = npcOrders[coffee.name] ?? 0;
        if (qty <= 0) return;
        add(coffee.cup, qty);
        add('커피 가루', coffee.powderCount * qty);
        add(CUP_CUBE[coffee.cup], GRADE_CUBE[coffee.grade] * qty);
        const milk = GRADE_MILK[coffee.grade];
        if (milk > 0) add('스팀 우유', milk * qty);
        add(coffee.powderName, coffee.powderCount * qty);
        if (coffee.specialIngredient) add(coffee.specialIngredient.name, coffee.specialIngredient.amount * qty);
      });
    });

    if (instantQty > 0) {
      add(INSTANT_COFFEE.material.name, INSTANT_COFFEE.material.amount * instantQty);
    }

    return totals;
  }, [orders, unlockedNpcs, instantQty]);

  const handleSaveImage = useCallback(async () => {
    if (!receiptRef.current || isSavingImage) return;
    setIsSavingImage(true);
    try {
      const dataUrl = await toPng(receiptRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
      });
      const a = document.createElement("a");
      a.download = `바리스타영수증_${receiptDate || "ddingtown"}.png`;
      a.href = dataUrl;
      a.click();
      toast.success("영수증 이미지가 성공적으로 저장되었습니다!");
    } catch (e) {
      console.error("이미지 저장 실패:", e);
      toast.error("이미지 저장에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSavingImage(false);
    }
  }, [receiptDate, isSavingImage]);

  const handleCopyImage = useCallback(async () => {
    if (!receiptRef.current || isCopyingImage) return;
    if (typeof ClipboardItem === "undefined") {
      toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.");
      return;
    }
    setIsCopyingImage(true);
    try {
      const blob = await toBlob(receiptRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
      });
      if (!blob) throw new Error("Blob 생성 실패");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast.success("이미지가 클립보드에 복사되었습니다!");
    } catch (e) {
      console.error("이미지 복사 실패:", e);
      toast.error("이미지 복사에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsCopyingImage(false);
    }
  }, [isCopyingImage]);

  const hasAnyData = result.npcResults.some((r) => r.coffeeResults.length > 0) || instantQty > 0;

  const randomTip = useMemo(() => {
    if (hideTips) return null;
    const tips: string[] = [];
    result.npcResults.forEach(({ npc, coffeeResults }) => {
      if (coffeeResults.length === 0) return;
      npc.npcTips?.forEach((t) => tips.push(t));
      coffeeResults.forEach((c) => { if (c.tip) tips.push(c.tip); });
    });
    if (tips.length === 0) return null;
    return tips[Math.floor(Math.random() * tips.length)];
  }, [result, hideTips]);

  return (
    <div className="space-y-6">
      <BaristaReceiptHeader />
      <div className="flex flex-col lg:flex-row gap-6 items-start">

        {/* Input */}
        <div className="flex-1 min-w-0 w-full">
          <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">

            {/* Header row */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-sm font-bold text-foreground">손님 해금 및 주문 입력</h2>
              <button
                onClick={resetAll}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                초기화
              </button>
            </div>

            {/* NPC unlock toggles */}
            <div className="pb-4 border-b border-border space-y-2">
              <p className="text-[11px] text-muted-foreground">해금된 손님 선택</p>
              <div className="flex flex-wrap gap-2">
                {NPCS.map((npc) => {
                  const unlocked = unlockedNpcs.includes(npc.grade);
                  const colors = NPC_GRADE_COLORS[npc.grade];
                  return (
                    <button
                      key={npc.grade}
                      onClick={() => toggleNpc(npc.grade)}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all",
                        unlocked
                          ? cn(colors.badge, colors.text)
                          : "bg-muted/50 border-border text-muted-foreground hover:bg-muted",
                      )}
                    >
                      <span>{npc.emoji}</span>
                      <span>({NPC_GRADE_LABEL[npc.grade]}) {npc.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Expert bonus */}
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <div className="flex items-center gap-2">
                <img
                  src={cdn("/img/farmer/expert/skill_cultivation_19.png")}
                  alt="커피값이 밥값"
                  className="w-5 h-5 object-contain [image-rendering:pixelated]"
                />
                <span className="text-[11px] text-muted-foreground">커피값이 밥값</span>
                <span className="text-[11px] font-bold text-foreground">Lv.{coffeePriceLv}</span>
                {coffeePriceBonus > 0 ? (
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    +{coffeePriceBonus}%
                  </span>
                ) : (
                  <span className="text-[10px] text-muted-foreground/50">미적용</span>
                )}
              </div>
              <Link
                href="/farmer/setting"
                prefetch={false}
                className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium shrink-0"
              >
                <ExternalLink className="w-2.5 h-2.5" />
                재배 세팅
              </Link>
            </div>

            {/* Per-NPC order inputs */}
            <div className="space-y-6">
              {unlockedNpcs.length === 0 ? (
                <p className="text-center py-6 text-[12px] text-muted-foreground">
                  위에서 해금된 손님을 선택해주세요.
                </p>
              ) : (
                NPCS.filter((npc) => unlockedNpcs.includes(npc.grade)).map((npc) => {
                  const colors = NPC_GRADE_COLORS[npc.grade];
                  return (
                    <div key={npc.grade} className="space-y-3">
                      <div className={cn("flex items-center gap-2", colors.text)}>
                        <span>{npc.emoji}</span>
                        <span className="text-sm font-bold">{npc.name}</span>
                        <span className="text-[10px] font-normal text-muted-foreground">
                          ({NPC_GRADE_LABEL[npc.grade]})
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {npc.coffees.map((coffee) => {
                          const qty = orders[npc.grade]?.[coffee.name] ?? 0;
                          return (
                            <div key={coffee.name} className="grid grid-cols-[20px_1fr_72px] gap-2 items-center">
                              <img
                                src={coffee.image}
                                alt={coffee.name}
                                width={20}
                                height={20}
                                className="object-contain [image-rendering:pixelated]"
                              />
                              <div className="flex items-baseline gap-1 min-w-0">
                                <span className="text-[10px] font-bold text-muted-foreground shrink-0">
                                  {coffee.slot}
                                </span>
                                <span className="text-xs font-medium text-foreground truncate">
                                  {coffee.name}
                                </span>
                                <span className="text-[10px] text-muted-foreground/60 shrink-0">
                                  {formatNum(
                                    coffeePriceBonus > 0
                                      ? Math.round(coffee.price * (1 + coffeePriceBonus / 100))
                                      : coffee.price
                                  )} G
                                </span>
                              </div>
                              <input
                                type="number"
                                min={0}
                                max={6}
                                placeholder="0"
                                value={qty || ""}
                                onChange={(e) =>
                                  updateOrder(
                                    npc.grade,
                                    coffee.name,
                                    Math.min(6, Math.max(0, Number(e.target.value))),
                                  )
                                }
                                className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Instant coffee */}
            <div className="pt-4 border-t border-border space-y-3">
              <div className="flex items-center gap-2 text-foreground">
                <span>🥤</span>
                <span className="text-sm font-bold">인스턴트 커피</span>
                <span className="text-[10px] font-normal text-muted-foreground">
                  (자판기)
                </span>
              </div>
              <div className="grid grid-cols-[20px_1fr_72px] gap-2 items-center">
                <img
                  src={INSTANT_COFFEE.image}
                  alt={INSTANT_COFFEE.name}
                  width={20}
                  height={20}
                  className="object-contain [image-rendering:pixelated]"
                />
                <div className="flex items-baseline gap-1 min-w-0">
                  <span className="text-xs font-medium text-foreground truncate">
                    {INSTANT_COFFEE.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground/60 shrink-0">
                    {formatNum(INSTANT_COFFEE.price)} G
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={instantQty || ""}
                  onChange={(e) =>
                    setInstantQty(Math.max(0, Number(e.target.value)))
                  }
                  className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <p className="text-[10px] text-muted-foreground leading-snug">
                ┗ 인스턴트 커피 판매가에는 [세레니티] 커피값이 밥값 전문가 스킬이 적용되지 않습니다.
              </p>
            </div>
          </section>
        </div>

        {/* Receipt */}
        <div className="w-full lg:w-[420px] shrink-0 lg:sticky lg:top-6">
          <div className="relative">
            <div className="absolute -top-2 -right-2 z-10 flex gap-1.5">
              <button
                onClick={handleSaveImage}
                disabled={isSavingImage || isCopyingImage}
                title="이미지 저장"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-card hover:bg-muted border border-border shadow-sm transition-all disabled:opacity-50 text-[11px] font-semibold"
              >
                {isSavingImage ? (
                  <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                이미지 저장
              </button>
              <button
                onClick={handleCopyImage}
                disabled={isSavingImage || isCopyingImage}
                title="이미지 복사"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-card hover:bg-muted border border-border shadow-sm transition-all disabled:opacity-50 text-[11px] font-semibold"
              >
                {isCopyingImage ? (
                  <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                이미지 복사
              </button>
            </div>

            <div className="w-full bg-[radial-gradient(ellipse_at_top,_#78350f20_0%,_#451a0310_40%,_transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,_#78350f40_0%,_#1c0f0520_40%,_transparent_70%)] p-6 md:p-10 rounded-3xl border border-amber-900/20 dark:border-amber-900/30 shadow-[0_8px_32px_rgba(120,53,15,0.12)] dark:shadow-[0_8px_32px_rgba(120,53,15,0.25)] flex justify-center">
              <div
                ref={receiptRef}
                className="w-full bg-[#FDF8ED] dark:bg-[#1E1A10] shadow-[4px_4px_0_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[4px_4px_0_rgba(0,0,0,0.4)] relative flex flex-col"
                style={{ clipPath }}
              >

                <div className="relative z-10 p-6 md:p-8 flex flex-col">
                  {/* Receipt header */}
                  <div className="mb-3">
                    <p className="text-[10px] text-stone-400 dark:text-stone-600 mb-1">
                      {receiptDate || "YY년 M월 D일 H시 MM분"}
                    </p>
                    <p className="text-[10px] text-stone-500 dark:text-stone-400 tracking-widest mb-1">
                      COFFEE
                    </p>
                    {randomTip && (
                      <p className="text-[10px] text-stone-500 dark:text-stone-500 leading-snug">
                        {randomTip}
                      </p>
                    )}
                  </div>

                  <ReceiptDivider char="-" />

                  {/* Receipt body */}
                  <div className="flex-1 space-y-3 my-3">
                    {!hasAnyData ? (
                      <div className="text-center py-8 text-stone-400 dark:text-stone-600 text-[10px]">
                        판매 수량을 입력해주세요.
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-[1fr_80px] gap-x-2 text-[10px] font-bold text-stone-400 dark:text-stone-600 border-b border-stone-200 dark:border-stone-700 pb-1 tracking-wider">
                          <span>품목</span>
                          <span className="text-right">금액</span>
                        </div>
                        <div className="space-y-3">
                          {instantQty > 0 && (
                            <div className="space-y-1">
                              <div className="grid grid-cols-[1fr_80px] gap-x-2 items-center">
                                <span className="font-bold text-xs text-stone-700 dark:text-stone-300 tracking-wide">
                                  인스턴트 커피
                                </span>
                                <span />
                              </div>
                              <div className="grid grid-cols-[1fr_80px] gap-x-2 items-center pl-2">
                                <span className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1 min-w-0">
                                  <img
                                    src={INSTANT_COFFEE.image}
                                    alt={INSTANT_COFFEE.name}
                                    className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                                  />
                                  <span className="text-[10px] font-bold text-stone-400 dark:text-stone-600 shrink-0">
                                    ({instantQty})
                                  </span>
                                  <span className="truncate">{INSTANT_COFFEE.name}</span>
                                </span>
                                <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-500 text-right tabular-nums shrink-0">
                                  {formatNum(instantRevenue)} G
                                </span>
                              </div>
                            </div>
                          )}
                          {result.npcResults.map(({ npc, coffeeResults }) =>
                            coffeeResults.length === 0 ? null : (
                              <div key={npc.grade} className="space-y-1">
                                <div className="grid grid-cols-[1fr_80px] gap-x-2 items-center">
                                  <span className="font-bold text-xs text-stone-700 dark:text-stone-300 tracking-wide">
                                    {npc.name}
                                  </span>
                                  <span />
                                </div>
                                {coffeeResults.map((coffee) => (
                                  <div key={coffee.name} className="grid grid-cols-[1fr_80px] gap-x-2 items-center pl-2">
                                    <span className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1 min-w-0">
                                      <img
                                        src={coffee.image}
                                        alt={coffee.name}
                                        className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                                      />
                                      <span className="text-[10px] font-bold text-stone-400 dark:text-stone-600 shrink-0">
                                        ({coffee.slot}{coffee.qty})
                                      </span>
                                      <span className="truncate">{coffee.name}</span>
                                    </span>
                                    <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-500 text-right tabular-nums shrink-0">
                                      {formatNum(coffee.revenue)} G
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ),
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  <ReceiptDivider char="=" />

                  {/* Total */}
                  <div className="pt-3 pb-1">
                    <div className="flex justify-between items-baseline">
                      <span className="font-black text-stone-900 dark:text-stone-100 text-[11px] tracking-[0.25em] uppercase">
                        합  계
                      </span>
                      <span className="font-mono text-2xl font-black tracking-tight text-amber-800 dark:text-amber-500">
                        {formatNum(result.totalRevenue)}
                        <span className="text-xs ml-1 font-bold">G</span>
                      </span>
                    </div>
                  </div>

                  {coffeePriceBonus > 0 && (
                    <div className="pb-2 space-y-0.5">
                      <div className="flex justify-between text-[9px] text-stone-500 dark:text-stone-500">
                        <span className="tracking-wide whitespace-nowrap">커피 판매가</span>
                        <span className="tabular-nums font-medium whitespace-nowrap">+{coffeePriceBonus}% 적용</span>
                      </div>
                      <div className="flex justify-between text-[9px] text-stone-400 dark:text-stone-600">
                        <span className="tracking-wide whitespace-nowrap">커피값이 밥값</span>
                        <span className="tabular-nums whitespace-nowrap">Lv.{coffeePriceLv}</span>
                      </div>
                    </div>
                  )}

                  <ReceiptDivider char="-" />

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {hasAnyData && Object.keys(materialTotals).length > 0 && (
        <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">
          <h2 className="text-sm font-bold text-foreground">총 필요 재료</h2>
          <div className="space-y-4">
            {MATERIAL_CATEGORIES.map(({ label, keys }) => {
              const items = keys.filter(k => materialTotals[k]);
              if (items.length === 0) return null;
              return (
                <div key={label} className="space-y-2">
                  <p className="text-[11px] font-semibold text-muted-foreground tracking-wide">{label}</p>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
                    {items.map(name => (
                      <div
                        key={name}
                        className="flex flex-col items-center gap-1 bg-muted/40 border border-border rounded-lg p-2"
                      >
                        {MATERIAL_IMAGE[name] ? (
                          <img
                            src={MATERIAL_IMAGE[name]}
                            alt={name}
                            className="w-6 h-6 object-contain [image-rendering:pixelated]"
                          />
                        ) : (
                          <span className="w-6 h-6" />
                        )}
                        <span className="text-[9px] text-muted-foreground text-center leading-tight">{name}</span>
                        <span className="text-[10px] font-bold tabular-nums text-foreground text-center">{fmtQty(materialTotals[name])}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 rounded-xl px-4 py-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              팁 문구는 띵타이쿤 게임과 무관한 창작 콘텐츠입니다.
            </p>
          </div>
        </div>
        <label className="flex items-center gap-1.5 cursor-pointer shrink-0 pt-0.5">
          <input
            type="checkbox"
            checked={hideTips}
            onChange={(e) => setHideTips(e.target.checked)}
            className="w-3.5 h-3.5 accent-amber-500 cursor-pointer"
          />
          <span className="text-[11px] text-amber-700 dark:text-amber-400 whitespace-nowrap">팁 숨기기</span>
        </label>
      </div>
    </div>
  );
}

function ReceiptDivider({ char }: { char: "-" | "=" }) {
  return (
    <div
      className={char === "=" ? "border-t-2 border-stone-200 dark:border-stone-700 my-0.5" : "border-t border-dashed border-stone-200 dark:border-stone-700"}
      aria-hidden
    />
  );
}

function BaristaReceiptHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="text-3xl">☕</div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
            Barista Receipt
          </span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            바리스타 영수증
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            손님에게 판매한 커피를 입력해 오늘의 바리스타 수익을 확인합니다
          </p>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 rounded-full border border-amber-200 dark:border-amber-800">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
        </span>
        자동 저장 중
      </div>
    </header>
  );
}
