"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select"
import { GRADE_COLORS } from "@/shared/components/inscription-setting-layout"
import {
  CONTRACT_REQUIRED,
  INSCRIPTION_GOLD,
  INSCRIPTION_JOBS,
  SOUL_CONTRACT_PRICE,
  STONE_GRADES,
  STONE_STATS,
  inscriptionStoneImage,
  inscriptionStoneKey,
  soulContractKey,
  type InscriptionGrade,
  type InscriptionJob,
  type StoneGrade,
} from "@/lib/data/inscription"
import { useInscriptionCostPrices } from "@/shared/hooks/use-inscription-prices"

function formatMan(man: number): string {
  return Number.isInteger(man) ? String(man) : man.toFixed(1);
}

export type InscriptionCostSelection = { job: InscriptionJob; engraving: string }

export function InscriptionCostCard({ initialJob, selection }: { initialJob: InscriptionJob | null; selection: InscriptionCostSelection | null }) {
  const [job, setJob] = useState<InscriptionJob>(initialJob ?? "miner");
  const jobInfo = INSCRIPTION_JOBS.find((j) => j.id === job)!;
  const jobMeta = jobInfo.meta;
  const [engraving, setEngraving] = useState<string>(Object.keys(jobMeta)[0]);
  const [pickedLevel, setPickedLevel] = useState<number | null>(null);
  const [config] = useLocalStorage<Record<string, number>>(`ddingTown_${job}_inscription`, {});
  const { stonePrices, contractPrice, dbPrice, overridePrice, setOverride } = useInscriptionCostPrices(job);

  useEffect(() => {
    if (initialJob) setJob(initialJob);
  }, [initialJob]);

  useEffect(() => {
    if (!selection) return;
    setJob(selection.job);
    setEngraving(selection.engraving);
  }, [selection]);

  useEffect(() => {
    if (!jobMeta[engraving]) setEngraving(Object.keys(jobMeta)[0]);
  }, [jobMeta, engraving]);

  useEffect(() => {
    setPickedLevel(null);
  }, [job, engraving]);

  const selectedMeta = jobMeta[engraving];
  const currentLevel = config[engraving] ?? 0;
  const maxLevel = jobInfo.engraving[engraving]?.length ?? 1;
  const targetLevel = pickedLevel ?? Math.min(currentLevel + 1, maxLevel);
  const contractCount = CONTRACT_REQUIRED[targetLevel] ?? 0;
  const activePrices = stonePrices[engraving] ?? { rough: 0, neat: 0, precise: 0 };
  const contractKey = soulContractKey(job);

  const getExpectedCost = (stoneGrade: StoneGrade) => {
    if (!selectedMeta) return null;
    const stonePrice = (activePrices[stoneGrade] || 0) * 10000;
    const inscriptionGold = INSCRIPTION_GOLD[selectedMeta.grade][stoneGrade];
    const contractCost = contractCount * contractPrice * 10000;
    const successRate = STONE_STATS[stoneGrade].successRate;
    return Math.round((stonePrice + inscriptionGold + contractCost) / successRate);
  };

  const priceInput = (itemKey: string, fallback = dbPrice(itemKey)) => (
    <div className="flex items-center bg-card border border-border rounded-lg focus-within:ring-1 focus-within:ring-ring overflow-hidden">
      <input
        type="number"
        value={overridePrice(itemKey) || ''}
        onChange={(e) => setOverride(itemKey, Math.max(0, Number(e.target.value) || 0))}
        className="w-full pl-2 pr-1 py-1 text-xs font-mono text-right bg-transparent text-foreground focus:outline-none placeholder:text-muted-foreground/70"
        placeholder={fallback > 0 ? formatMan(fallback) : '0'}
      />
      <span className="pr-2 pl-0.5 text-[10px] text-muted-foreground/60 select-none font-bold shrink-0">만</span>
    </div>
  );

  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
      <h4 className="text-xs font-black text-foreground flex items-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5 text-muted-foreground" />
        각인 비용 & 성공률 정보
      </h4>

      <div className="grid grid-cols-[1fr_1.4fr_76px] gap-2">
        <Select value={job} onValueChange={(v) => setJob(v as InscriptionJob)}>
          <SelectTrigger size="sm" className="w-full text-xs font-bold">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {INSCRIPTION_JOBS.map((j) => (
              <SelectItem key={j.id} value={j.id}>{j.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={engraving} onValueChange={setEngraving}>
          <SelectTrigger size="sm" className="w-full text-xs font-bold">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(jobMeta).map(([key, meta]) => (
              <SelectItem key={key} value={key}>{meta.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={String(targetLevel)} onValueChange={(v) => setPickedLevel(Number(v))}>
          <SelectTrigger size="sm" className="w-full text-xs font-bold">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: maxLevel }, (_, i) => i + 1).map((lv) => (
              <SelectItem key={lv} value={String(lv)}>Lv.{lv}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <p className="text-[10px] text-muted-foreground">
          왼쪽에서 각인석 선택 가능. Lv.{targetLevel} 각인 시 계약서 {contractCount}개
        </p>
      </div>
      <div className="space-y-3.5 pt-1">
        <div className="bg-secondary/30 border border-border/40 rounded-xl p-3.5 space-y-2.5">
          <span className="text-[9px] font-bold text-muted-foreground block uppercase tracking-wider">
            {selectedMeta?.name ?? '선택된 각인'} 시세 설정 (만 골드)
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {STONE_GRADES.map((key) => (
              <div key={key} className="space-y-1">
                <label className="text-[9px] text-muted-foreground font-bold flex items-center gap-1.5">
                  <img src={inscriptionStoneImage(job, key)} alt={STONE_STATS[key].label} className="w-3.5 h-3.5 object-contain" />
                  <span>{STONE_STATS[key].label}</span>
                </label>
                {priceInput(inscriptionStoneKey(job, engraving, key))}
              </div>
            ))}
            <div className="space-y-1">
              <label className="text-[9px] text-muted-foreground font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>영혼 계약서</span>
              </label>
              {priceInput(contractKey, SOUL_CONTRACT_PRICE / 10000)}
            </div>
          </div>
        </div>

        <div>
          <span className="text-[9px] font-bold text-muted-foreground block mb-1.5 uppercase tracking-wider">각인석 등급별 성공률</span>
          <div className="overflow-hidden border border-border/40 rounded-xl">
            <table className="w-full text-[10px] text-left">
              <thead className="bg-muted/40 font-black border-b border-border/40">
                <tr>
                  <th className="px-3 py-1.5">각인석 등급</th>
                  <th className="px-3 py-1.5 text-center">성공 확률</th>
                  <th className="px-3 py-1.5 text-right">소모 루비</th>
                  <th className="px-3 py-1.5 text-right text-amber-500">성공 기대 비용</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20 font-mono">
                {STONE_GRADES.map((key) => {
                  const stat = STONE_STATS[key];
                  const expected = getExpectedCost(key);
                  return (
                    <tr key={key} className="hover:bg-muted/20">
                      <td className="px-3 py-1.5 font-bold font-sans">
                        <div className="flex items-center gap-1.5">
                          <img src={inscriptionStoneImage(job, key)} alt={stat.label} className="w-4 h-4 object-contain" />
                          <span>{stat.label}</span>
                        </div>
                      </td>
                      <td className="px-3 py-1.5 text-center text-emerald-600 dark:text-emerald-400 font-bold">{(stat.successRate * 100).toFixed(0)}%</td>
                      <td className="px-3 py-1.5 text-right text-rose-500 font-bold">{stat.ruby}개</td>
                      <td className="px-3 py-1.5 text-right text-amber-600 dark:text-amber-400 font-bold">
                        {expected ? (expected >= 10000 ? `${(expected / 10000).toLocaleString(undefined, { maximumFractionDigits: 0 })}만 G` : `${expected.toLocaleString()} G`) : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <span className="text-[9px] font-bold text-muted-foreground block mb-1.5 uppercase tracking-wider">각인 시 소모 골드 비용 (도구 등급 × 각인석)</span>
          <div className="overflow-hidden border border-border/40 rounded-xl">
            <table className="w-full text-[10px] text-left">
              <thead className="bg-muted/40 font-black border-b border-border/40">
                <tr>
                  <th className="px-2.5 py-1.5">도구 등급</th>
                  {STONE_GRADES.map((key) => (
                    <th key={key} className="px-2.5 py-1.5">
                      <div className="flex items-center justify-end gap-1">
                        <img src={inscriptionStoneImage(job, key)} alt={STONE_STATS[key].label} className="w-3.5 h-3.5 object-contain" />
                        <span>{STONE_STATS[key].label}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20 font-mono font-bold">
                {Object.entries(INSCRIPTION_GOLD).map(([grade, costs]) => {
                  const c = GRADE_COLORS[grade as InscriptionGrade];
                  return (
                    <tr key={grade} className="hover:bg-muted/20">
                      <td className={cn("px-2.5 py-1.5 font-sans font-black", c.text)}>{grade}</td>
                      <td className="px-2.5 py-1.5 text-right text-muted-foreground">
                        {costs.rough >= 10000 ? `${costs.rough / 10000}만` : costs.rough.toLocaleString()}
                      </td>
                      <td className="px-2.5 py-1.5 text-right text-foreground">
                        {costs.neat >= 10000 ? `${costs.neat / 10000}만` : costs.neat.toLocaleString()}
                      </td>
                      <td className="px-2.5 py-1.5 text-right text-amber-500">
                        {costs.precise >= 10000 ? `${costs.precise / 10000}만` : costs.precise.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
