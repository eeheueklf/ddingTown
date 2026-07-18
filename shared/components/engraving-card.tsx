import { cn } from '@/lib/utils/format';
import Image from 'next/image';
import type { InscriptionMeta } from '@/lib/data/inscription';

export const GRADE_STYLES = {
  Mythic: {
    label: 'MYTHIC',
    badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20',
    iconBg: 'bg-purple-500/10 border border-purple-500/20',
    card: 'border-purple-500/20 hover:border-purple-500/40 shadow-[0_0_12px_-3px_rgba(168,85,247,0.15)] bg-gradient-to-br from-purple-500/[0.03] via-transparent to-transparent',
    activeBtn: 'bg-purple-600 text-white shadow-sm hover:bg-purple-700 font-bold',
  },
  Legendary: {
    label: 'LEGENDARY',
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20',
    iconBg: 'bg-amber-500/10 border border-amber-500/20',
    card: 'border-amber-500/20 hover:border-amber-500/40 shadow-[0_0_12px_-3px_rgba(245,158,11,0.15)] bg-gradient-to-br from-amber-500/[0.03] via-transparent to-transparent',
    activeBtn: 'bg-amber-500 text-white shadow-sm hover:bg-amber-600 font-bold',
  },
  Epic: {
    label: 'EPIC',
    badge: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-500/20',
    iconBg: 'bg-pink-500/10 border border-pink-500/20',
    card: 'border-pink-500/20 hover:border-pink-500/40 shadow-[0_0_12px_-3px_rgba(236,72,153,0.15)] bg-gradient-to-br from-pink-500/[0.03] via-transparent to-transparent',
    activeBtn: 'bg-pink-500 text-white shadow-sm hover:bg-pink-600 font-bold',
  },
  Rare: {
    label: 'RARE',
    badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20',
    iconBg: 'bg-blue-500/10 border border-blue-500/20',
    card: 'border-blue-500/20 hover:border-blue-500/40 shadow-[0_0_12px_-3px_rgba(59,130,246,0.15)] bg-gradient-to-br from-blue-500/[0.03] via-transparent to-transparent',
    activeBtn: 'bg-blue-500 text-white shadow-sm hover:bg-blue-600 font-bold',
  },
  Normal: {
    label: 'NORMAL',
    badge: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/20',
    iconBg: 'bg-slate-500/10 border border-slate-500/20',
    card: 'border-border hover:border-muted-foreground/30 bg-muted/10',
    activeBtn: 'bg-foreground text-background shadow-sm hover:bg-foreground/90 font-bold',
  },
} as const;

interface EngravingCardProps {
  meta: InscriptionMeta;
  engravingData: ReadonlyArray<{ readonly lv: number; readonly effect: number; readonly minEnhance: number }>;
  value: number;
  max: number;
  isActive: boolean;
  onValueChange: (v: number) => void;
  getEffectText: (value: number) => string;
  toolLabel?: string;
  customIcon?: string;
}

export function EngravingCard({
  meta,
  engravingData,
  value,
  max,
  isActive,
  onValueChange,
  getEffectText,
  toolLabel = '도구',
  customIcon,
}: EngravingCardProps) {
  const style = GRADE_STYLES[meta.grade] ?? GRADE_STYLES.Normal;
  const minEnhance = (value > 0 ? engravingData[value - 1] : engravingData[0])?.minEnhance ?? 0;

  return (
    <div className={cn(
      "p-4 rounded-xl border flex flex-col justify-between transition-all duration-200 bg-card gap-3.5",
      style.card
    )}>
      <div className="flex gap-3 items-start">
        <div className={cn(
          "w-12 h-12 rounded-lg flex items-center justify-center shrink-0 overflow-hidden",
          style.iconBg
        )}>
          <Image
            src={customIcon || meta.image}
            alt={meta.name}
            width={28}
            height={28}
            unoptimized
            className="object-contain"
          />
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-1 flex-wrap">
            <span className="font-extrabold text-sm text-foreground tracking-tight leading-tight">{meta.name}</span>
            <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none", style.badge)}>
              {style.label}
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground leading-snug line-clamp-2">{meta.desc}</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] gap-2 pt-1 border-t border-border/50">
        <div className="font-mono">
          {value > 0 ? (
            <span className="font-bold text-foreground">{getEffectText(value)}</span>
          ) : (
            <span className="text-muted-foreground/60">비활성화됨</span>
          )}
        </div>
        {value > 0 && (
          isActive ? (
            <span className="text-[9px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
              적용 중
            </span>
          ) : (
            <span className="text-[9px] font-semibold text-destructive bg-destructive/10 border border-destructive/20 px-1.5 py-0.5 rounded">
              {toolLabel} {minEnhance}강 필요
            </span>
          )
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-[10px] font-bold text-muted-foreground shrink-0 w-8">레벨</span>
        <div className="flex flex-1 items-center gap-1 justify-between bg-muted/50 p-0.5 rounded-lg border border-border/40">
          {Array.from({ length: max + 1 }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onValueChange(idx)}
              className={cn(
                "flex-1 text-center py-1 text-xs font-mono rounded-md transition-all",
                value === idx
                  ? style.activeBtn
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
              )}
            >
              {idx}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
