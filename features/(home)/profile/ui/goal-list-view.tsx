import { Target, Coins, Check } from "lucide-react"
import { cn } from "@/lib/utils/format"
import type { GoalRow } from "@/features/(home)/profile/service/goalService"

export function GoalListView({ goals }: { goals: GoalRow[] }) {
  if (goals.length === 0) return null

  const active = goals.filter(g => g.done_at === null)
  const done = goals.filter(g => g.done_at !== null)

  return (
    <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm space-y-3">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Target className="w-4 h-4 text-primary" />
        <span className="text-xs font-bold uppercase tracking-widest">내 목표</span>
      </div>

      <div className="space-y-1.5">
        {active.map((goal, index) => (
          <div key={goal.id} className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-muted-foreground/40 w-4 text-right shrink-0 tabular-nums">
              {index + 1}
            </span>
            <span className="flex-1 text-sm text-foreground">{goal.title}</span>
            {goal.gold != null && (
              <span className="text-xs text-amber-500 font-mono shrink-0 flex items-center gap-0.5">
                <Coins className="size-3" />
                {goal.gold.toLocaleString()}G
              </span>
            )}
          </div>
        ))}

        {done.length > 0 && active.length > 0 && (
          <div className="border-t border-border/30 my-2" />
        )}

        {done.map((goal) => (
          <div key={goal.id} className="flex items-center gap-2.5">
            <Check className={cn("size-3.5 text-primary/50 shrink-0")} />
            <span className="flex-1 text-sm text-muted-foreground/50 line-through">{goal.title}</span>
            {goal.gold != null && (
              <span className="text-xs text-muted-foreground/30 font-mono shrink-0 line-through">
                {goal.gold.toLocaleString()}G
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
