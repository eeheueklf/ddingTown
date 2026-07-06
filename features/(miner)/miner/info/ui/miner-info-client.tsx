"use client";

import { useState } from "react";
import Image from "next/image";
import { Wrench } from "lucide-react";
import {
  PROCESSING_RECIPES,
  TOOL_RECIPES,
  INGOT_INFO,
  GRADE_STYLES,
  type ProcessingRecipe,
  type ToolRecipe,
  type ProcessingOreType,
  type IngotType,
  type CreatureGrade,
} from "@/lib/data/miner_processing";
import { ORE_TYPES } from "@/lib/data/miner";
import { cn } from "@/lib/utils/format";

const GRADE_LABELS: Record<CreatureGrade, string> = {
  COMMON: "Common", NORMAL: "Normal", RARE: "Rare", EPIC: "Epic", LEGENDARY: "Legendary", MYTHIC: "Mythic",
};

const ORE_COLORS: Record<ProcessingOreType, {
  selected: string; unselected: string; img: string; accent: string; glow: string; gradient: string;
}> = {
  corum: {
    selected: 'bg-[#DE9C4F] text-white border-[#DE9C4F] shadow-md shadow-[#DE9C4F]/25',
    unselected: 'hover:border-[#DE9C4F] hover:bg-[#DE9C4F]/5 dark:hover:bg-[#DE9C4F]/10',
    img: '/img/miner/island/geode_colom.png',
    accent: 'border-[#DE9C4F]/30 bg-[#DE9C4F]/5',
    glow: 'group-hover:border-[#DE9C4F]/50 group-hover:shadow-[#DE9C4F]/10',
    gradient: 'from-[#DE9C4F]/10 to-transparent',
  },
  leaftone: {
    selected: 'bg-[#58CE69] text-white border-[#58CE69] shadow-md shadow-[#58CE69]/25',
    unselected: 'hover:border-[#58CE69] hover:bg-[#58CE69]/5 dark:hover:bg-[#58CE69]/10',
    img: '/img/miner/island/geode_leafton.png',
    accent: 'border-[#58CE69]/30 bg-[#58CE69]/5',
    glow: 'group-hover:border-[#58CE69]/50 group-hover:shadow-[#58CE69]/10',
    gradient: 'from-[#58CE69]/10 to-transparent',
  },
  serent: {
    selected: 'bg-[#6B9FD4] text-white border-[#6B9FD4] shadow-md shadow-[#6B9FD4]/25',
    unselected: 'hover:border-[#6B9FD4] hover:bg-[#6B9FD4]/5 dark:hover:bg-[#6B9FD4]/10',
    img: '/img/miner/island/geode_serent.png',
    accent: 'border-[#6B9FD4]/30 bg-[#6B9FD4]/5',
    glow: 'group-hover:border-[#6B9FD4]/50 group-hover:shadow-[#6B9FD4]/10',
    gradient: 'from-[#6B9FD4]/10 to-transparent',
  },
};

const TIER_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  하급: { text: "text-slate-400 dark:text-slate-300", bg: "bg-slate-500/10", border: "border-slate-500/20" },
  중급: { text: "text-blue-500 dark:text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  상급: { text: "text-amber-500 dark:text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
};

const CARD_BASE = "bg-card border border-border rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between group shadow-sm hover:-translate-y-1 hover:shadow-xl";

type FacilityTab = 'processing' | 'tools';

const FACILITY_TABS: { id: FacilityTab; label: string; icon?: React.ReactNode }[] = [
  { id: 'processing', label: '채광물 가공시설' },
  { id: 'tools', label: '도구무기제작시설', icon: <Wrench className="w-3 h-3" /> },
];

function FacilityShowcase({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative group/showcase overflow-hidden rounded-2xl border border-border/60 shadow-md aspect-[16/10] max-w-[480px]">
      <img src={src} alt={alt} className="w-full h-full object-cover transition-transform duration-500 group-hover/showcase:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
      <span className="absolute bottom-2 left-2 text-[9px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-sm">아일랜드</span>
    </div>
  );
}

function RecipeImage({ src, name, height = 96 }: { src: string; name: string; height?: number }) {
  return (
    <div className="relative p-3 flex justify-center bg-[#f5f0e8] dark:bg-[#1a1a1a] rounded-xl border border-border/40 overflow-hidden shadow-inner">
      <Image src={src} alt={`${name} 제작법`} width={490} height={height} unoptimized
        className="max-w-full h-auto object-contain [image-rendering:pixelated] transition-transform duration-300 group-hover:scale-[1.01]"
      />
    </div>
  );
}

function MaterialsList({ materials }: { materials: { name: string; amount: number }[] }) {
  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold text-muted-foreground tracking-wide">필요한 재료</div>
      <div className="flex flex-wrap items-center gap-1.5 leading-relaxed">
        {materials.map((mat, idx) => {
          const matchedGrade = Object.keys(GRADE_STYLES).find(g => mat.name.includes(g)) as CreatureGrade | undefined;
          const colorClass = matchedGrade ? GRADE_STYLES[matchedGrade].text : "text-foreground";
          return (
            <span key={mat.name} className="inline-flex items-center gap-1">
              {idx > 0 && <span className="text-muted-foreground/40 dark:text-zinc-500 text-xs">+</span>}
              <span className={cn("text-[11px] font-bold tracking-tight", colorClass)}>{mat.name}</span>
              <span className="text-amber-500 font-mono font-black text-xs">×{mat.amount}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function VariantTabRow<T extends string>({
  options, active, onChange, getStyle, getLabel,
}: {
  options: readonly T[];
  active: T;
  onChange: (v: T) => void;
  getStyle: (v: T) => { text: string; bg: string; border: string };
  getLabel: (v: T) => React.ReactNode;
}) {
  return (
    <div className="p-2 border-b border-border bg-muted/5">
      <div className="flex flex-wrap gap-1">
        {options.map((v) => {
          const isActive = active === v;
          const s = getStyle(v);
          return (
            <button key={v} type="button" onClick={() => onChange(v)}
              className={cn(
                "flex-1 text-[10px] py-1 px-1 font-bold rounded-lg border text-center transition-all duration-200 cursor-pointer active:scale-95",
                isActive
                  ? `${s.text} ${s.bg} ${s.border} scale-[1.03] shadow-sm font-black`
                  : "bg-background border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {getLabel(v)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ProcessingItemCard({ recipe, themeColor }: { recipe: ProcessingRecipe; themeColor: ProcessingOreType }) {
  const ingot = INGOT_INFO[recipe.ingotType];
  const [selectedGrade, setSelectedGrade] = useState<CreatureGrade>(recipe.variants[0]?.grade ?? 'COMMON');
  const currentVariant = recipe.variants.find((v) => v.grade === selectedGrade) ?? recipe.variants[0];

  return (
    <div className={cn(
      CARD_BASE,
      selectedGrade === 'MYTHIC' ? "border-rose-500/50 shadow-rose-950/10 shadow-md dark:shadow-rose-950/20"
        : selectedGrade === 'LEGENDARY' ? "border-orange-500/50 shadow-orange-950/10 shadow-md dark:shadow-orange-950/20"
          : ORE_COLORS[themeColor].glow
    )}>
      <div>
        <div className="px-4 py-3.5 flex items-center justify-between border-b border-border bg-muted/10">
          <span className="font-bold text-sm text-foreground tracking-tight">{recipe.name}</span>
          <span className={cn("inline-flex items-center p-1 rounded-lg border shadow-sm", ingot.bg, ingot.border)} title={ingot.label}>
            <Image src={ingot.img} alt={ingot.label} width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />
          </span>
        </div>

        <VariantTabRow
          options={recipe.variants.map(v => v.grade)}
          active={selectedGrade}
          onChange={setSelectedGrade}
          getStyle={(g) => GRADE_STYLES[g]}
          getLabel={(g) => (
            <>
              {GRADE_LABELS[g]}
              {recipe.variants.find(v => v.grade === g)?.excellent && (
                <span className="ml-0.5 text-[8px] text-red-500 dark:text-red-400 font-extrabold animate-pulse">★</span>
              )}
            </>
          )}
        />

        <div className="p-4 space-y-4">
          {recipe.image && <RecipeImage src={recipe.image} name={recipe.name} height={96} />}
          {currentVariant && <MaterialsList materials={currentVariant.materials} />}
        </div>
      </div>
    </div>
  );
}

function ToolItemCard({ recipe }: { recipe: ToolRecipe }) {
  const [selectedTier, setSelectedTier] = useState<'하급' | '중급' | '상급'>('하급');
  const currentVariant = recipe.variants.find((v) => v.tier === selectedTier) ?? recipe.variants[0];
  const tc = TIER_COLORS[selectedTier];

  return (
    <div className={cn(
      CARD_BASE,
      selectedTier === '상급' ? "border-amber-500/40 shadow-amber-950/5 dark:shadow-amber-950/10"
        : selectedTier === '중급' ? "border-blue-500/40 shadow-blue-950/5 dark:shadow-blue-950/10"
          : ""
    )}>
      <div>
        <div className="px-4 py-3.5 flex items-center justify-between border-b border-border bg-muted/20">
          <span className="font-bold text-sm text-foreground tracking-tight">{recipe.name}</span>
          <span className={cn("text-[10px] font-extrabold px-2 py-0.5 rounded-full border shadow-sm", tc.text, tc.bg, tc.border)}>
            {selectedTier} 제작법
          </span>
        </div>

        <VariantTabRow
          options={['하급', '중급', '상급'] as const}
          active={selectedTier}
          onChange={setSelectedTier}
          getStyle={(t) => TIER_COLORS[t]}
          getLabel={(t) => `${t}`}
        />

        <div className="p-4 space-y-4">
          {recipe.image && <RecipeImage src={recipe.image} name={recipe.name} height={72} />}
          {currentVariant && <MaterialsList materials={currentVariant.materials} />}
        </div>
      </div>
    </div>
  );
}

export function MinerInfoClient() {
  const [targetOre, setTargetOre] = useState<ProcessingOreType>('corum');
  const [facilityTab, setFacilityTab] = useState<FacilityTab>('processing');

  const INGOT_ORDER: Record<IngotType, number> = { topaz: 0, sapphire: 1, platinum: 2 };
  const filteredRecipes = PROCESSING_RECIPES
    .filter((r) => r.oreType === targetOre)
    .sort((a, b) => INGOT_ORDER[a.ingotType] - INGOT_ORDER[b.ingotType]);

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background/30">
      <div className="max-w-7xl mx-auto space-y-8">

        <header className="relative bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center gap-4 overflow-hidden">
          <div className={cn(
            "absolute inset-0 bg-gradient-to-r opacity-40 dark:opacity-20 transition-all duration-500",
            facilityTab === 'processing' ? ORE_COLORS[targetOre].gradient : "from-slate-500/10 to-transparent"
          )} />
          <div className="relative flex items-center gap-4 z-10">
            <div className="flex -space-x-2">
              {(['corum_ingot', 'leaftone_ingot', 'serent_ingot'] as const).map((name) => (
                <Image key={name} src={`/img/miner/island/${name}.png`} alt={name} width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
              ))}
            </div>
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Crafting Guide</span>
              <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">채광 제작 가이드</h1>
              <p className="text-muted-foreground text-xs mt-0.5">시설별 제작 레시피를 등급별로 확인하세요</p>
            </div>
          </div>
        </header>

        <div className="flex gap-1 p-1 bg-muted/30 rounded-xl border border-border/40 w-fit">
          {FACILITY_TABS.map(({ id, label, icon }) => (
            <button key={id} type="button" onClick={() => setFacilityTab(id)}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer",
                facilityTab === id
                  ? "bg-card text-foreground shadow-sm border border-border/60"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {icon}{label}
            </button>
          ))}
        </div>

        {facilityTab === 'processing' && (
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b border-border/40 pb-4">
              <FacilityShowcase src="/img/shared/facilities/채광물가공시설.png" alt="채광물 가공 시설 전경" />
              <div className="flex flex-col gap-1.5 self-end md:self-auto">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">목표 광석 선택</span>
                <div className="grid grid-cols-3 gap-2 w-full md:w-80">
                  {(['corum', 'leaftone', 'serent'] as const).map((oreKey) => (
                    <button key={oreKey} type="button" onClick={() => setTargetOre(oreKey)}
                      className={cn(
                        "py-2 px-2.5 rounded-xl text-xs font-black transition-all duration-300 border flex flex-col items-center gap-1 cursor-pointer active:scale-95 shadow-sm",
                        targetOre === oreKey
                          ? ORE_COLORS[oreKey].selected
                          : `bg-card text-muted-foreground border-border ${ORE_COLORS[oreKey].unselected}`
                      )}
                    >
                      <Image src={ORE_COLORS[oreKey].img} alt={ORE_TYPES[oreKey].name} width={24} height={24} unoptimized
                        className="object-contain [image-rendering:pixelated] transition-transform duration-300 hover:scale-110"
                      />
                      {ORE_TYPES[oreKey].name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRecipes.map((recipe) => (
                <ProcessingItemCard key={recipe.name} recipe={recipe} themeColor={targetOre} />
              ))}
            </div>
          </section>
        )}

        {facilityTab === 'tools' && (
          <section className="space-y-6">
            <div className="border-b border-border/40 pb-4">
              <FacilityShowcase src="/img/shared/facilities/도구무기제작시설.png" alt="도구무기제작시설 전경" />
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {TOOL_RECIPES.map((recipe) => (
                <ToolItemCard key={recipe.name} recipe={recipe} />
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
