"use client"


import { cdn } from '@/lib/utils/cdn'
import { RECIPES } from "@/lib/data/fisher"

type OutlineProps = {
    result: { craftResults: Record<string, number> };
    useStack: boolean;
    useSlot: boolean;
};

const TIER_CONFIG = [
    { tier: 0 },
    { tier: 1 },
    { tier: 2 },
    { tier: 3 },
] as const;

function fmtQty(qty: number, useStack: boolean, useSlot: boolean, tier: number) {
    const slotSize = tier === 0 ? 33 : 50;
    if (useSlot && slotSize > 0) {
        const slots = Math.floor(qty / slotSize);
        const rem = qty % slotSize;
        if (slots === 0) return `${qty}`;
        return rem > 0 ? `${slots}칸${rem}` : `${slots}칸`;
    }
    if (!useStack || qty < 64) return `${qty}`;
    const sets = Math.floor(qty / 64);
    const rem = qty % 64;
    return rem > 0 ? `${sets}셋${rem}` : `${sets}셋`;
}

export function Outline({ result, useStack, useSlot }: OutlineProps) {
    const { craftResults } = result;
    const hasResults = Object.keys(craftResults).length > 0;

    if (!hasResults) return null;

    const groups = TIER_CONFIG
        .map(({ tier }) => ({
            tier,
            crafts: Object.entries(craftResults)
                .filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier)
                .filter(([, qty]) => qty > 0),
        }))
        .filter(g => g.crafts.length > 0);

    return (
        <div className="flex flex-wrap items-center gap-1">
            {groups.flatMap(({ tier, crafts }, i) => [
                ...(i > 0 ? [<div key={`div-${tier}`} className="w-px h-10 bg-border mx-1 shrink-0" />] : []),
                ...crafts.map(([id, qty]) => {
                    const recipe = RECIPES.find(r => r.id === id);
                    if (!recipe) return null;
                    return (
                        <div
                            key={id}
                            title={recipe.name}
                            className="relative w-11 h-11 flex items-center justify-center cursor-default dark:bg-white/20 order border-border/80 rounded-sm overflow-hidden"
                        >
                            <img
                                src={cdn(`/img/fisher/t/${id}.png`)}
                                alt={recipe.name}
                                className="w-8 h-8 object-contain [image-rendering:pixelated]"
                            />
                            <span
                                className="absolute bottom-0 right-0 text-[13px] font-bold leading-none text-foreground font-mono bg-background/75 px-0.5 rounded-tl"
                            >
                                {fmtQty(qty, useStack, useSlot, tier)}
                            </span>
                        </div>
                    );
                }),
            ])}
        </div>
    );
}
