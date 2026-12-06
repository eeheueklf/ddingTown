"use client"

import { useMemo, useState, type ReactNode } from "react"
import { CircleHelp, ExternalLink, Layers, LayoutGrid, List } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { MinecraftProfile } from "@/shared/components/minecraft-preview"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import {
  INSCRIPTION_JOBS,
  STONE_GRADES,
  STONE_STATS,
  inscriptionStoneKey,
  inscriptionStoneImage,
  soulContractImage,
  soulContractKey,
  SOUL_CONTRACT,
  type InscriptionJob,
  type StoneGrade,
} from "@/lib/data/inscription"
import { useInscriptionPrices, type InscriptionPriceEntry } from "../hooks/use-inscription-price"
import { useInscriptionPriceTour } from "../hooks/use-inscription-price-tour"
import { InscriptionPriceDetailDialog, type InscriptionPriceTarget } from "./inscription-price-detail-dialog"
import { ChangeRate, CompactPriceCard, InscriptionPriceCard, RarityTag, type PriceCardItem } from "./inscription-price-card"
import { InscriptionCostCard, type InscriptionCostSelection } from "./inscription-cost-card"
import { InscriptionUploadButton } from "./inscription-upload-dialog"

type GradeFilter = "all" | StoneGrade
type JobFilter = "all" | InscriptionJob
type ViewMode = "grid" | "group" | "list"
type SortKey = "default" | "priceDesc" | "priceAsc" | "rise" | "fall"

const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: "default", label: "기본순" },
  { id: "priceDesc", label: "가격높은순" },
  { id: "priceAsc", label: "가격낮은순" },
  { id: "rise", label: "급상승순" },
  { id: "fall", label: "급하락순" },
]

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

function formatDateTime(isoString: string): string {
  const d = new Date(isoString);
  const hhmm = d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${String(d.getFullYear()).slice(2)}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")} ${hhmm}`;
}

function isToday(isoString: string): boolean {
  return new Date(isoString).toDateString() === new Date().toDateString();
}

function changeRate(entry: InscriptionPriceEntry | undefined): number | null {
  if (!entry || entry.prevPrice === null || entry.prevPrice <= 0) return null;
  return (entry.price - entry.prevPrice) / entry.prevPrice;
}

type SortMetrics = {
  index: number
  maxPrice: number | null
  minPrice: number | null
  maxRate: number | null
  minRate: number | null
}

function sortItems<T extends SortMetrics>(items: T[], sort: SortKey): T[] {
  const by = (value: (item: T) => number | null, desc: boolean) =>
    [...items].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      if (va === null && vb === null) return a.index - b.index;
      if (va === null) return 1;
      if (vb === null) return -1;
      return desc ? vb - va : va - vb;
    });

  switch (sort) {
    case "priceDesc": return by((i) => i.maxPrice, true);
    case "priceAsc": return by((i) => i.minPrice, false);
    case "rise": return by((i) => (i.maxRate !== null && i.maxRate > 0 ? i.maxRate : null), true);
    case "fall": return by((i) => (i.minRate !== null && i.minRate < 0 ? i.minRate : null), false);
    default: return items;
  }
}

function SegmentBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap w-fit">
      {children}
    </div>
  );
}

function SegmentButton({ active, onClick, count, title, children }: { active: boolean; onClick: () => void; count?: number; title?: string; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className={cn(
        "px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 border cursor-pointer",
        active
          ? "bg-card shadow-sm text-foreground border-border/60"
          : "text-muted-foreground hover:text-foreground hover:bg-background/40 border-transparent",
      )}
    >
      {children}
      {count !== undefined && <span className="text-[10px] font-medium tabular-nums text-muted-foreground">{count}</span>}
    </button>
  );
}

export function InscriptionPriceClient() {
  const { prices, sparklines, reporters, reportPrice, isReporting, reportPrices, isBulkReporting } = useInscriptionPrices();
  const [view, setView] = useLocalStorage<ViewMode>(STORAGE_KEYS.HUNTER_INSCRIPTION_PRICE_VIEW, "grid");
  const [job, setJob] = useState<JobFilter>("all");
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>("all");
  const [sort, setSort] = useState<SortKey>("default");
  const [target, setTarget] = useState<InscriptionPriceTarget | null>(null);
  const [costSelection, setCostSelection] = useState<InscriptionCostSelection | null>(null);
  const startTour = useInscriptionPriceTour(view, setView);

  const jobsInView = useMemo(() => (job === "all" ? INSCRIPTION_JOBS : INSCRIPTION_JOBS.filter((j) => j.id === job)), [job]);
  const imageJob = jobsInView[0].id;
  const visibleGrades = useMemo(() => (gradeFilter === "all" ? STONE_GRADES : [gradeFilter]), [gradeFilter]);

  const jobCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const j of INSCRIPTION_JOBS) {
      counts[j.id] = Object.keys(j.meta).reduce(
        (n, engraving) => n + STONE_GRADES.filter((g) => prices[inscriptionStoneKey(j.id, engraving, g)]).length,
        0,
      );
    }
    return counts;
  }, [prices]);

  const gradeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const g of STONE_GRADES) {
      counts[g] = jobsInView.reduce(
        (n, j) => n + Object.keys(j.meta).filter((e) => prices[inscriptionStoneKey(j.id, e, g)]).length,
        0,
      );
    }
    return counts;
  }, [prices, jobsInView]);

  const rows = useMemo(() => {
    const base = jobsInView.flatMap((j) =>
      Object.entries(j.meta).map(([engraving, meta]) => ({ jobId: j.id, jobLabel: j.label, engraving, meta })),
    ).map(({ jobId, jobLabel, engraving, meta }, index) => {
      const entries = visibleGrades
        .map((g) => prices[inscriptionStoneKey(jobId, engraving, g)])
        .filter((e): e is InscriptionPriceEntry => e !== undefined);
      const rates = entries.map(changeRate).filter((r): r is number => r !== null);
      return {
        rowKey: `${jobId}:${engraving}`,
        jobId,
        jobLabel,
        engraving,
        meta,
        index,
        maxPrice: entries.length ? Math.max(...entries.map((e) => e.price)) : null,
        minPrice: entries.length ? Math.min(...entries.map((e) => e.price)) : null,
        maxRate: rates.length ? Math.max(...rates) : null,
        minRate: rates.length ? Math.min(...rates) : null,
      };
    });

    return sortItems(base, sort);
  }, [jobsInView, visibleGrades, prices, sort]);

  const stones = useMemo(() => {
    const base = jobsInView.flatMap((j) => Object.entries(j.meta).flatMap(([engraving, meta]) =>
      visibleGrades.map((grade) => {
        const key = inscriptionStoneKey(j.id, engraving, grade);
        const entry = prices[key];
        const rate = changeRate(entry);
        return {
          key,
          meta,
          grade,
          title: `${STONE_STATS[grade].label} ${meta.name} 각인석`,
          rarity: meta.grade,
          image: inscriptionStoneImage(j.id, grade),
          entry,
          sparkline: sparklines[key] ?? [],
          maxPrice: entry?.price ?? null,
          minPrice: entry?.price ?? null,
          maxRate: rate,
          minRate: rate,
        };
      }),
    )).map((item, index) => ({ ...item, index }));

    return sortItems(base, sort);
  }, [jobsInView, visibleGrades, prices, sparklines, sort]);

  const stoneByKey = useMemo(() => new Map(stones.map((item) => [item.key, item])), [stones]);

  const contracts = useMemo<PriceCardItem[]>(
    () =>
      INSCRIPTION_JOBS.map((j) => {
        const key = soulContractKey(j.id);
        return {
          key,
          title: SOUL_CONTRACT[j.id],
          image: soulContractImage(j.id),
          entry: prices[key],
          sparkline: sparklines[key] ?? [],
        };
      }),
    [prices, sparklines],
  );

  const openItem = (item: PriceCardItem) => setTarget({ key: item.key, title: item.title, image: item.image });

  const todayCount = useMemo(
    () => Object.values(prices).filter((entry) => isToday(entry.createdAt)).length,
    [prices],
  );

  const lastReportedAt = useMemo(() => {
    const times = Object.values(prices).map((e) => e.createdAt);
    return times.length ? times.reduce((a, b) => (a > b ? a : b)) : null;
  }, [prices]);

  const handleReport = (price: number, onSuccess: () => void) => {
    if (!target) return;
    reportPrice({ itemKey: target.key, price }, { onSuccess });
  };

  const gridCols = gradeFilter === "all" ? "sm:grid-cols-[1fr_repeat(3,112px)]" : "sm:grid-cols-[1fr_140px]";

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-6xl mx-auto space-y-8">

        <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl border border-border/60 bg-muted/40">
          <span className="text-[11px] text-muted-foreground">유저들이 제보한 유저상점 평균가입니다.</span>
          <a
            href="https://wiki.ddingtycoon.kr/ko/articles/%EA%B0%81%EC%9D%B8-%EC%84%B8%EB%B6%80-%EC%A0%95%EB%B3%B4-56fb1459"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-foreground border border-border px-2 py-1 rounded-full hover:bg-background transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            공식 문서로 이동
          </a>
          <InscriptionUploadButton
            prices={prices}
            onSubmit={(rows, onSuccess) => reportPrices(rows, { onSuccess })}
            isSubmitting={isBulkReporting}
          />
          {lastReportedAt && (
            <>
              <span className="text-[11px] text-muted-foreground/80 font-mono">최근 제보 {formatDateTime(lastReportedAt)}</span>
              <span className="text-[11px] text-muted-foreground/40" aria-hidden="true">·</span>
            </>
          )}
          <span className="text-[11px] text-muted-foreground/80">
            오늘 갱신 <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{todayCount}</span>종
          </span>
          <button
            onClick={startTour}
            className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-foreground px-2 py-1 rounded-full hover:bg-background transition-colors cursor-pointer"
          >
            <CircleHelp className="w-3 h-3" />
            사용법
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_360px] gap-6 items-start">
          <section className="space-y-4">
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold">영혼 계약서</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {contracts.map((item) => (
                  <CompactPriceCard key={item.key} item={item} onSelect={() => openItem(item)} />
                ))}
              </div>
            </div>

            <h2 className="pt-2 text-sm font-bold">각인석</h2>
            <div className="flex flex-wrap items-center gap-2">
              <SegmentBar>
                <SegmentButton
                  active={job === "all"}
                  onClick={() => setJob("all")}
                  count={INSCRIPTION_JOBS.reduce((n, j) => n + jobCounts[j.id], 0)}
                >
                  전체
                </SegmentButton>
                {INSCRIPTION_JOBS.map((j) => (
                  <SegmentButton key={j.id} active={job === j.id} onClick={() => setJob(j.id)} count={jobCounts[j.id]}>
                    {j.label}
                  </SegmentButton>
                ))}
              </SegmentBar>
              <SegmentBar>
                <SegmentButton active={gradeFilter === "all"} onClick={() => setGradeFilter("all")}>
                  전체
                </SegmentButton>
                {STONE_GRADES.map((g) => (
                  <SegmentButton key={g} active={gradeFilter === g} onClick={() => setGradeFilter(g)} count={gradeCounts[g]}>
                    <img src={inscriptionStoneImage(imageJob, g)} alt="" className="w-3.5 h-3.5 [image-rendering:pixelated]" />
                    {STONE_STATS[g].label}
                  </SegmentButton>
                ))}
              </SegmentBar>
            </div>
            <div className="flex items-start gap-2">
              <SegmentBar>
                {SORT_OPTIONS.map((o) => (
                  <SegmentButton key={o.id} active={sort === o.id} onClick={() => setSort(o.id)}>
                    {o.label}
                  </SegmentButton>
                ))}
              </SegmentBar>
              <div data-tour="view" className="ml-auto shrink-0">
                <SegmentBar>
                  {([["grid", LayoutGrid, "카드 보기"], ["group", Layers, "각인별 묶어 보기"], ["list", List, "목록 보기"]] as const).map(([mode, Icon, label]) => (
                    <SegmentButton key={mode} active={view === mode} onClick={() => setView(mode)} title={label}>
                      <Icon className="w-3.5 h-3.5" />
                    </SegmentButton>
                  ))}
                </SegmentBar>
              </div>
            </div>

            {view === "grid" ? (
              <div data-tour="stones" className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                {stones.map((item) => (
                  <InscriptionPriceCard
                    key={item.key}
                    item={item}
                    onSelect={() => openItem(item)}
                  />
                ))}
              </div>
            ) : view === "group" ? (
              <div data-tour="stones" className="space-y-6">
                {rows.map(({ rowKey, jobId, engraving, meta }) => (
                  <div key={rowKey} className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[15px] font-bold">{meta.name}</h3>
                      <RarityTag rarity={meta.grade} />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                      {visibleGrades.map((grade) => {
                        const item = stoneByKey.get(inscriptionStoneKey(jobId, engraving, grade))!;
                        return <InscriptionPriceCard key={item.key} item={item} onSelect={() => openItem(item)} />;
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
            <div className="bg-card rounded-2xl border border-border/60 p-2 sm:p-4">
              <div className={`hidden sm:grid ${gridCols} gap-2 px-2 pb-2 text-[11px] font-bold text-muted-foreground`}>
                <span>각인</span>
                {visibleGrades.map((g) => (
                  <span key={g} className="flex items-center justify-end gap-1">
                    <img src={inscriptionStoneImage(imageJob, g)} alt="" className="w-4 h-4 [image-rendering:pixelated]" />
                    {STONE_STATS[g].label}
                  </span>
                ))}
              </div>

              <div data-tour="stones" className="flex flex-col divide-y divide-border/60">
                {rows.map(({ rowKey, jobId, jobLabel, engraving, meta }) => (
                  <div key={rowKey} className={`grid grid-cols-1 ${gridCols} gap-2 items-center px-2 py-3`}>
                    <button
                      data-tour="engraving"
                      onClick={() => setCostSelection({ job: jobId, engraving })}
                      title="각인 비용 & 성공률 정보에서 보기"
                      className="flex items-center gap-3 min-w-0 self-stretch rounded-lg border border-transparent px-2 -mx-2 text-left hover:border-border hover:bg-muted/40 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-bold truncate">{meta.name}</span>
                      {job === "all" && <span className="shrink-0 text-[11px] text-muted-foreground">{jobLabel}</span>}
                    </button>
                    <div className={`grid ${gradeFilter === "all" ? "grid-cols-3" : "grid-cols-1"} sm:contents gap-2`}>
                      {visibleGrades.map((grade) => {
                        const key = inscriptionStoneKey(jobId, engraving, grade);
                        const entry = prices[key];
                        const image = inscriptionStoneImage(jobId, grade);
                        return (
                          <button
                            key={grade}
                            onClick={() => setTarget({ key, title: `${STONE_STATS[grade].label} ${meta.name} 각인석`, image })}
                            className="flex flex-col items-end gap-0.5 rounded-lg border border-transparent px-2 py-1.5 hover:border-border hover:bg-muted/40 transition-colors cursor-pointer"
                          >
                            <span className="sm:hidden flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                              <img src={image} alt="" className="w-3.5 h-3.5 [image-rendering:pixelated]" />
                              {STONE_STATS[grade].label}
                            </span>
                            <span className="flex items-center gap-1 font-mono font-bold text-sm tabular-nums">
                              {entry ? entry.price.toLocaleString() : <span className="text-muted-foreground/40">—</span>}
                            </span>
                            {entry && (
                              <span className="flex items-center gap-1 text-[10px] text-muted-foreground truncate max-w-full">
                                <ChangeRate entry={entry} />
                                {formatRelativeTime(entry.createdAt)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}
          </section>

          <aside className="space-y-4 md:sticky md:top-20 md:max-h-[calc(100vh-6rem)] md:overflow-y-auto">
            {reporters.length > 0 && (
              <section className="bg-muted/50 p-4 sm:p-5 rounded-2xl">
                <h2 className="text-sm font-extrabold mb-5">시세 제보</h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-y-5 gap-x-2">
                  {reporters.map((r) => (
                    <div key={r.reporter_id} className="flex flex-col items-center gap-2">
                      <div className="relative">
                        <MinecraftProfile avatarId={r.minecraft_id ?? undefined} />
                        <span className="absolute -top-2 -right-2 z-10 min-w-[20px] h-[20px] text-[11px] font-black bg-foreground text-background rounded-full flex items-center justify-center leading-none shadow-sm border-2 border-card">
                          {r.count}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-muted-foreground text-center truncate w-full px-1">
                        {r.nickname || r.minecraft_id || "익명"}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
            <div data-tour="cost">
              <InscriptionCostCard initialJob={job === "all" ? null : job} selection={costSelection} />
            </div>
          </aside>
        </div>
      </div>

      <InscriptionPriceDetailDialog
        target={target}
        current={target ? prices[target.key] : undefined}
        onClose={() => setTarget(null)}
        onReport={handleReport}
        isReporting={isReporting}
      />
    </div>
  );
}
