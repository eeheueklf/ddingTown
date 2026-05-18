"use client";

import { useMemo } from "react";
import { Battery, Fish, Shell, Settings2 } from "lucide-react";
import { Slider } from "@/shared/ui/slider";
import { Label } from "@/shared/ui/label";
import { useLocalStorage } from "@/features/(miner)/miner/enchant/hooks/useLocalStorage";
import { ALL_DATA } from "@/lib/data/sageInfo";
import { STAMINA_PER_CATCH, simulateStamina } from "../lib/stamina-simulator";

interface FisherConfig {
  deepSea: number;
  clamRefill: number;
  starStar: number;
  craftPrice: number;
  alchemyPrice: number;
  timeReduction: number;
  rodStage: number;
}

const DEFAULT_CONFIG: FisherConfig = {
  deepSea: 0, clamRefill: 0, starStar: 0,
  craftPrice: 0, alchemyPrice: 0, timeReduction: 0,
  rodStage: 0,
};

const MAX_STAMINA = 3000;

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

export function StaminaCalcClient() {
  const [config, setConfig] = useLocalStorage<FisherConfig>("fisher-expert-config", DEFAULT_CONFIG);
  const [stamina, setStamina] = useLocalStorage<number>("fisher-stamina-input", 1500);

  const updateConfig = <K extends keyof FisherConfig>(key: K, value: FisherConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const forward = useMemo(() => simulateStamina({
    stamina,
    rodStage: config.rodStage,
    deepSea: config.deepSea,
    starStar: config.starStar,
    clamRefill: config.clamRefill,
  }), [stamina, config]);

  const rodUnequipped = config.rodStage === 0;

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background">
      <div className="max-w-3xl mx-auto space-y-6">

        <header className="space-y-1">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Battery className="w-6 h-6 text-blue-500" /> 스태미나 계산기
          </h1>
          <p className="text-sm text-muted-foreground">
            보유 스태미나로 얼마나 채집할 수 있는지 기대치를 계산합니다.
          </p>
        </header>

        {/* 공통 설정 */}
        <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
          <h2 className="text-sm font-bold text-foreground mb-4 flex items-center gap-1.5">
            <Settings2 className="w-4 h-4 text-muted-foreground" /> 스펙 설정
          </h2>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">세이지 낚싯대</Label>
              <select
                value={config.rodStage}
                onChange={(e) => updateConfig("rodStage", Number(e.target.value))}
                className="w-full h-9 px-3 rounded-md text-sm bg-background border border-border focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value={0}>장착 안함</option>
                {ALL_DATA.fishing.map((t: any) => (
                  <option key={t.lv} value={t.lv}>
                    {t.lv}강 (어패류 {t.shellDrop}개 · 조개 {t.clam}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SkillField label="심해 채집꾼" value={config.deepSea} max={5}
                onChange={(v) => updateConfig("deepSea", v)} />
              <SkillField label="별별별!" value={config.starStar} max={6}
                onChange={(v) => updateConfig("starStar", v)} />
              <SkillField label="조개 무한리필" value={config.clamRefill} max={10}
                onChange={(v) => updateConfig("clamRefill", v)} />
            </div>

            <p className="text-[11px] text-muted-foreground/70">
              스펙은 전문가 세팅 페이지와 자동으로 공유됩니다.
            </p>
          </div>
        </section>

        {rodUnequipped && (
          <div className="bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-xl p-3 text-xs font-medium">
            낚싯대를 장착해야 어패류가 드롭됩니다. 강수를 선택해주세요.
          </div>
        )}

        <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <Label className="text-sm font-semibold">스태미나</Label>
            <div className="font-mono font-bold text-lg tabular-nums text-blue-600 dark:text-blue-400">
              {stamina.toLocaleString()} / {MAX_STAMINA.toLocaleString()}
            </div>
          </div>
          <Slider
            value={[stamina]}
            onValueChange={([v]) => setStamina(v)}
            min={0}
            max={MAX_STAMINA}
            step={STAMINA_PER_CATCH}
          />
          <div className="flex gap-1.5 mt-3 flex-wrap">
            {[500, 1000, 1500, 2000, 3000].map(v => (
              <button
                key={v}
                onClick={() => setStamina(v)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${
                  stamina === v
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-background border-border hover:bg-muted"
                }`}
              >
                {v.toLocaleString()}
              </button>
            ))}
          </div>
        </section>

        <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold">예상 결과</h3>
            <span className="text-xs font-medium text-muted-foreground">
              {forward.catches.toLocaleString()}회 채집
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-blue-500/20">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 mb-2">
                <Fish className="w-3.5 h-3.5" /> 어패류
              </div>
              <div className="font-mono font-bold text-2xl tabular-nums">
                {formatNum(forward.totalFish)}
              </div>
              <div className="mt-2 space-y-0.5 text-[11px] font-mono tabular-nums text-muted-foreground">
                <GradeRow label="1★" value={forward.star1} />
                <GradeRow label="2★" value={forward.star2} />
                <GradeRow label="3★" value={forward.star3} highlight />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-violet-500/10 to-purple-500/5 border border-violet-500/20">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 mb-2">
                <Shell className="w-3.5 h-3.5" /> 조개
              </div>
              <div className="font-mono font-bold text-2xl tabular-nums">
                {formatNum(forward.clams)}
              </div>
              <div className="mt-2 text-[11px] text-muted-foreground/70">
                부수 드롭 (1회당 {(forward.clamRate * 100).toFixed(0)}%)
              </div>
            </div>
          </div>

          <p className="text-[10px] text-muted-foreground/60 mt-3 leading-relaxed">
            기대값 기준입니다. 별별별 효과는 100%를 초과하여 가산되며, 결과 분포는 게임 내 실제 드롭에 따라 달라질 수 있습니다.
          </p>
        </section>

      </div>
    </div>
  );
}

function SkillField({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold">{label}</Label>
        <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">Lv. {value}</span>
      </div>
      <Slider value={[value]} onValueChange={([v]) => onChange(v)} min={0} max={max} step={1} />
    </div>
  );
}

function GradeRow({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`flex justify-between ${highlight ? "text-amber-600 dark:text-amber-400 font-semibold" : ""}`}>
      <span>{label}</span>
      <span>{formatNum(value)}</span>
    </div>
  );
}
