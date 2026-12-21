"use client"

import { useMemo, useState, type ReactNode } from "react"
import { CircleHelp, ExternalLink, Layers, ReceiptText } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select"
import {
  INSCRIPTION_JOBS,
  STONE_GRADES,
  STONE_STATS,
  inscriptionStoneKey,
  inscriptionStoneImage,
  type InscriptionJob,
  type StoneGrade,
} from "@/lib/data/inscription"
import { useInscriptionPrices, type InscriptionPriceEntry } from "../hooks/use-inscription-price"
import { useInscriptionPriceTour } from "../hooks/use-inscription-price-tour"
import { ChangeRate, InscriptionPriceCard, RarityTag } from "./inscription-price-card"
import { InscriptionCostCard, type InscriptionCostSelection } from "./inscription-cost-card"

type GradeFilter = "all" | StoneGrade
type JobFilter = "all" | InscriptionJob
type ViewMode = "group" | "text"
type SortKey = "default" | "priceDesc" | "priceAsc" | "rise" | "fall"

const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: "default", label: "기본순" },
  { id: "priceDesc", label: "가격높은순" },
  { id: "priceAsc", label: "가격낮은순" },
  { id: "rise", label: "급상승순" },
  { id: "fall", label: "급하락순" },
]

const JOB_TAB_COLOR: Record<InscriptionJob, { active: string; dot: string }> = {
  miner: { active: "bg-amber-500/10 shadow-sm text-amber-500 border-amber-500/25", dot: "bg-amber-500" },
  fisher: { active: "bg-blue-500/10 shadow-sm text-blue-500 border-blue-500/25", dot: "bg-blue-500" },
  farmer: { active: "bg-green-500/10 shadow-sm text-green-500 border-green-500/25", dot: "bg-green-500" },
  hunter: { active: "bg-rose-500/10 shadow-sm text-rose-500 border-rose-500/25", dot: "bg-rose-500" },
}

const NEUTRAL_TAB = { active: "bg-slate-500/10 shadow-sm text-slate-500 border-slate-500/25", dot: "bg-slate-500" }

const JOB_TABS: { key: JobFilter; label: string; active: string; dot: string }[] = [
  { key: "all", label: "전체", ...NEUTRAL_TAB },
  ...INSCRIPTION_JOBS.map((j) => ({ key: j.id, label: j.label, ...JOB_TAB_COLOR[j.id] })),
]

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
  price: number | null
  rate: number | null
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
    case "priceDesc": return by((i) => i.price, true);
    case "priceAsc": return by((i) => i.price, false);
    case "rise": return by((i) => (i.rate !== null && i.rate > 0 ? i.rate : null), true);
    case "fall": return by((i) => (i.rate !== null && i.rate < 0 ? i.rate : null), false);
    default: return items;
  }
}

const TEXT_ROW_GRID = "grid grid-cols-[1fr_88px_52px] gap-3 items-center"

function SegmentBar({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap w-fit", className)}>
      {children}
    </div>
  );
}

function FilterGroup({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("xl:w-full xl:space-y-1.5", className)}>
      <span className="hidden xl:block text-[10px] font-bold text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function SegmentButton({ active, onClick, title, activeClass, dot, children }: { active: boolean; onClick: () => void; title?: string; activeClass?: string; dot?: string; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className={cn(
        "px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 border cursor-pointer",
        active
          ? (activeClass ?? "bg-card shadow-sm text-foreground border-border/60")
          : "text-muted-foreground hover:text-foreground hover:bg-background/40 border-transparent",
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full shrink-0 transition-opacity", dot, active ? "opacity-100" : "opacity-25")} />}
      {children}
    </button>
  );
}

export function InscriptionPriceClient() {
  const { prices, sparklines } = useInscriptionPrices();
  const [storedView, setView] = useLocalStorage<ViewMode>(STORAGE_KEYS.HUNTER_INSCRIPTION_PRICE_VIEW, "group");
  const view: ViewMode = storedView === "text" ? "text" : "group";
  const [storedJob, setJob] = useLocalStorage<JobFilter>(STORAGE_KEYS.HUNTER_INSCRIPTION_PRICE_JOB, "all");
  const job: JobFilter = INSCRIPTION_JOBS.some((j) => j.id === storedJob) ? storedJob : "all";
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>("all");
  const [sort, setSort] = useState<SortKey>("default");
  const [costSelection, setCostSelection] = useState<InscriptionCostSelection | null>(null);
  const startTour = useInscriptionPriceTour();

  const jobsInView = useMemo(() => (job === "all" ? INSCRIPTION_JOBS : INSCRIPTION_JOBS.filter((j) => j.id === job)), [job]);
  const imageJob = jobsInView[0].id;
  const visibleGrades = useMemo(() => (gradeFilter === "all" ? STONE_GRADES : [gradeFilter]), [gradeFilter]);

  const rows = useMemo(() =>
    jobsInView.flatMap((j) =>
      Object.entries(j.meta).map(([engraving, meta]) => ({ rowKey: `${j.id}:${engraving}`, jobId: j.id, engraving, meta })),
    ),
  [jobsInView]);

  const stones = useMemo(() =>
    jobsInView.flatMap((j) => Object.entries(j.meta).flatMap(([engraving, meta]) =>
      visibleGrades.map((grade) => {
        const key = inscriptionStoneKey(j.id, engraving, grade);
        return {
          key,
          job: j.id,
          engraving,
          title: `${STONE_STATS[grade].label} ${meta.name} 각인석`,
          image: inscriptionStoneImage(j.id, grade),
          entry: prices[key],
          sparkline: sparklines[key] ?? [],
          price: prices[key]?.price ?? null,
          rate: changeRate(prices[key]),
        };
      }),
    )).map((item, index) => ({ ...item, index })),
  [jobsInView, visibleGrades, prices, sparklines]);

  const sortedStones = useMemo(() => sortItems(stones, sort), [stones, sort]);
  const textSections = useMemo(() => {
    if (sort !== "default") {
      return [{ key: sort, label: SORT_OPTIONS.find((o) => o.id === sort)!.label, items: sortedStones }];
    }
    return jobsInView.map((j) => ({
      key: j.id,
      label: `${j.label} 각인석`,
      items: sortedStones.filter((item) => item.job === j.id),
    }));
  }, [sort, sortedStones, jobsInView]);

  const stoneByKey = useMemo(() => new Map(stones.map((item) => [item.key, item])), [stones]);

  const selectStone = (item: (typeof stones)[number]) => setCostSelection({ job: item.job, engraving: item.engraving });

  const todayCount = useMemo(
    () => Object.values(prices).filter((entry) => isToday(entry.createdAt)).length,
    [prices],
  );

  const lastReportedAt = useMemo(() => {
    const times = Object.values(prices).map((e) => e.createdAt);
    return times.length ? times.reduce((a, b) => (a > b ? a : b)) : null;
  }, [prices]);

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-6xl mx-auto space-y-8">

        <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl border border-border/60 bg-muted/40">
          <span className="text-[11px] text-muted-foreground">유저상점 평균가 기준 시세입니다.</span>
          <a
            href="https://wiki.ddingtycoon.kr/ko/articles/%EA%B0%81%EC%9D%B8-%EC%84%B8%EB%B6%80-%EC%A0%95%EB%B3%B4-56fb1459"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-foreground border border-border px-2 py-1 rounded-full hover:bg-background transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            공식 문서로 이동
          </a>
          {lastReportedAt && (
            <>
              <span className="text-[11px] text-muted-foreground/80 font-mono">최근 갱신 {formatDateTime(lastReportedAt)}</span>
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

        <div className="grid grid-cols-1 md:grid-cols-[1fr_360px] xl:grid-cols-[200px_1fr_360px] gap-6 items-start">
          <div className="flex flex-wrap items-center gap-2 md:col-start-1 md:row-start-1 xl:flex-col xl:items-stretch xl:gap-4 xl:sticky xl:top-20">
            <FilterGroup label="직업" className="w-full">
              <SegmentBar className="xl:flex-col xl:items-stretch xl:w-full">
                {JOB_TABS.map(({ key, label, active, dot }) => (
                  <SegmentButton key={key} active={job === key} onClick={() => setJob(key)} activeClass={active} dot={dot}>
                    {label}
                  </SegmentButton>
                ))}
              </SegmentBar>
            </FilterGroup>
            <FilterGroup label="등급" className="w-full">
              <SegmentBar className="xl:flex-col xl:items-stretch xl:w-full">
                <SegmentButton active={gradeFilter === "all"} onClick={() => setGradeFilter("all")} activeClass={NEUTRAL_TAB.active} dot={NEUTRAL_TAB.dot}>
                  전체
                </SegmentButton>
                {STONE_GRADES.map((g) => (
                  <SegmentButton key={g} active={gradeFilter === g} onClick={() => setGradeFilter(g)} activeClass={NEUTRAL_TAB.active}>
                    <img src={inscriptionStoneImage(imageJob, g)} alt="" className="w-3.5 h-3.5 [image-rendering:pixelated]" />
                    {STONE_STATS[g].label}
                  </SegmentButton>
                ))}
              </SegmentBar>
            </FilterGroup>
            <FilterGroup label="정렬">
              <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                <SelectTrigger size="sm" className="text-xs font-bold xl:w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((o) => (
                    <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FilterGroup>
            <FilterGroup label="보기" className="ml-auto shrink-0 xl:ml-0">
              <div data-tour="view">
                <SegmentBar>
                  {([["group", Layers, "각인별 묶어 보기"], ["text", ReceiptText, "텍스트로 보기"]] as const).map(([mode, Icon, label]) => (
                    <SegmentButton key={mode} active={view === mode} onClick={() => setView(mode)} title={label}>
                      <Icon className="w-3.5 h-3.5" />
                    </SegmentButton>
                  ))}
                </SegmentBar>
              </div>
            </FilterGroup>
          </div>

          <section className="space-y-4 min-w-0 md:col-start-1 md:row-start-2 xl:col-start-2 xl:row-start-1">
            {view === "group" && sort !== "default" ? (
              <div data-tour="stones" className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {sortedStones.map((item) => (
                  <InscriptionPriceCard key={item.key} item={item} onSelect={() => selectStone(item)} />
                ))}
              </div>
            ) : view === "group" ? (
              <div data-tour="stones" className="space-y-3">
                {rows.map(({ rowKey, jobId, engraving, meta }) => (
                  <div key={rowKey} className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-bold">{meta.name}</h3>
                      <RarityTag rarity={meta.grade} />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {visibleGrades.map((grade) => {
                        const item = stoneByKey.get(inscriptionStoneKey(jobId, engraving, grade))!;
                        return <InscriptionPriceCard key={item.key} item={item} onSelect={() => selectStone(item)} />;
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground">
                    각인석을 누르면 오른쪽 카드에서 선택됩니다
                  </p>
                </div>

                {textSections.map((section, si) => (
                  <div key={section.key}>
                    <span className="text-[10px] font-bold text-muted-foreground block mb-1.5">{section.label}</span>
                    <div className="overflow-hidden border border-border/40 rounded-xl">
                      <div className={cn(TEXT_ROW_GRID, "px-3 py-1.5 bg-muted/40 border-b border-border/40 text-[11px] font-black")}>
                        <span>각인석</span>
                        <span className="text-right">시세</span>
                        <span className="text-right">변동</span>
                      </div>
                      <div data-tour={si === 0 ? "stones" : undefined} className="divide-y divide-border/20">
                        {section.items.map((item) => (
                          <button
                            key={item.key}
                            onClick={() => selectStone(item)}
                            className={cn(TEXT_ROW_GRID, "w-full min-h-8 px-3 py-1.5 text-left text-xs hover:bg-muted/20 transition-colors cursor-pointer")}
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <img src={item.image} alt="" className="w-4 h-4 shrink-0 [image-rendering:pixelated]" />
                              <span className="font-bold truncate">{item.title}</span>
                            </span>
                            <span className="font-mono font-bold tabular-nums text-right">
                              {item.entry ? item.entry.price.toLocaleString() : <span className="text-muted-foreground/40">—</span>}
                            </span>
                            <ChangeRate entry={item.entry} className="text-right text-[11px]" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="space-y-4 md:col-start-2 md:row-start-1 md:row-span-2 xl:col-start-3 xl:row-span-1 md:sticky md:top-20 md:max-h-[calc(100vh-6rem)] md:overflow-y-auto">
            <div data-tour="cost">
              <InscriptionCostCard initialJob={job === "all" ? null : job} selection={costSelection} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
