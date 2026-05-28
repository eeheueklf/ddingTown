"use client"

import { Coins, ChevronDown, ChevronUp } from "lucide-react"
import { useState, useEffect } from "react"
import { RECIPES } from "@/lib/data/fisher"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"

type OutlineProps = {
    result: { craftResults: Record<string, number> };
    useStack: boolean;
    onToggleStack: () => void;
    useSlot: boolean;
    onToggleSlot: () => void;
};

const TIER_CONFIG = [
    { tier: 0, label: "0성", stars: "◆", color: "text-purple-500", border: "border-purple-200 dark:border-purple-800/50", bg: "bg-purple-50/50 dark:bg-purple-900/10" },
    { tier: 1, label: "1성", stars: "★", color: "text-slate-400", border: "border-border", bg: "bg-muted/40" },
    { tier: 2, label: "2성", stars: "★★", color: "text-indigo-600", border: "border-blue-200 dark:border-blue-800/50", bg: "bg-blue-50/50 dark:bg-blue-900/10" },
    { tier: 3, label: "3성", stars: "★★★", color: "text-amber-500", border: "border-amber-200 dark:border-amber-800/50", bg: "bg-amber-50/50 dark:bg-amber-900/10" },
] as const;

function fmtQty(qty: number, useStack: boolean, useSlot: boolean, tier: number) {
    const slotSize = tier === 0 ? 33 : 50;
    if (useSlot && slotSize > 0) {
        const slots = Math.floor(qty / slotSize);
        const rem = qty % slotSize;
        if (slots === 0) return `${qty}개`;
        return rem > 0 ? `${slots}칸 ${rem}개` : `${slots}칸`;
    }
    if (!useStack || qty < 64) return `${qty}개`;
    const sets = Math.floor(qty / 64);
    const rem = qty % 64;
    return rem > 0 ? `${sets}셋 ${rem}개` : `${sets}셋`;
}

export function Outline({ result, useStack, onToggleStack, useSlot, onToggleSlot }: OutlineProps) {
    const { craftResults } = result;
    const hasResults = Object.keys(craftResults).length > 0;
    const [isExpanded, setIsExpanded] = useState(true);
    const [showName, setShowName] = useState(true);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.FISHER_OUTLINE_SHOWNAME);
            if (saved !== null) setShowName(saved !== "false");
        } catch { /* ignore */ }
    }, []);

    return (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <button
                onClick={() => setIsExpanded(v => !v)}
                className="w-full px-4 py-2.5 bg-muted/20 flex items-center justify-between gap-3 hover:bg-muted/40 transition-colors"
            >
                <h3 className="text-[13px] font-bold text-foreground flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-amber-500" />
                    완성품 요약
                </h3>
                <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setShowName(v => { const next = !v; localStorage.setItem(STORAGE_KEYS.FISHER_OUTLINE_SHOWNAME, String(next)); return next; })}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded transition-all ${showName
                                ? "bg-background border-blue-400 dark:border-blue-500 text-blue-700 dark:text-blue-300"
                                : "bg-background text-muted-foreground border-border hover:border-indigo-600 hover:text-indigo-600"
                                }`}
                        >
                            이름
                        </button>
                        <button
                            onClick={onToggleStack}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded transition-all ${useStack
                                ? "bg-background border-blue-400 dark:border-blue-500 text-blue-700 dark:text-blue-300"
                                : "bg-background text-muted-foreground border-border hover:border-indigo-600 hover:text-indigo-600"
                                }`}
                        >
                            세트
                        </button>
                        <button
                            onClick={onToggleSlot}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded transition-all ${useSlot
                                ? "bg-background border-blue-400 dark:border-blue-500 text-blue-700 dark:text-blue-300"
                                : "bg-background text-muted-foreground border-border hover:border-indigo-600 hover:text-indigo-600"
                                }`}
                        >
                            칸변환
                        </button>
                    </div>
                    <span className="text-muted-foreground">
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </span>
                </div>
            </button>

            {isExpanded && <div className="border-t border-border">
                {!hasResults ? (
                    <div className="p-4">
                        <div className="py-6 text-center text-xs text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-border">
                            현재 설정으로는 제작 시 오히려 손해를 보는 상태입니다.
                        </div>
                    </div>
                ) : (
                    <div className="divide-y divide-border/50">
                        {TIER_CONFIG.map(({ tier, label, stars, color, border, bg }) => {
                            const tierCrafts = Object.entries(craftResults)
                                .filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier)
                                .filter(([, qty]) => qty > 0);
                            if (tierCrafts.length === 0) return null;

                            return (
                                <div key={tier} className="px-4 py-2.5 flex items-center gap-3 flex-wrap">
                                    <div className={`text-[11px] font-black shrink-0 ${color}`}>{label}</div>
                                    <div className="flex flex-wrap items-center gap-y-1.5">
                                        {tierCrafts.map(([id, qty], idx) => {
                                            const recipe = RECIPES.find(r => r.id === id);
                                            if (!recipe) return null;
                                            return (
                                                <span key={id} className="flex items-center">
                                                    <span className="flex items-center gap-1.5 px-2">
                                                        <img
                                                            src={`/img/fisher/t/${id}.png`}
                                                            alt={recipe.name}
                                                            className="w-5 h-5 object-contain [image-rendering:pixelated] shrink-0"
                                                        />
                                                        {showName && <span className="text-xs font-medium text-foreground">{recipe.name}</span>}
                                                        <span className={`text-xs`}>{fmtQty(qty, useStack, useSlot, tier)}</span>
                                                    </span>
                                                    {idx < tierCrafts.length - 1 && <span className="w-px h-3.5 bg-border/70 shrink-0" />}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>}
        </div>
    );
}
