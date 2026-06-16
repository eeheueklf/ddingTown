"use client"

import { useState, useEffect } from "react"
import { Wand2, Plus, Minus } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/ui/dialog"
import { cn } from "@/lib/utils/format"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import { SKILL as FISHER_SKILLS } from "@/features/(fisher)/fisher/setting/ui/FisherSkillTree"
import { MINER_SKILL } from "@/features/(miner)/miner/setting/ui/MinerSkillTree"
import { SKILL as FARMER_SKILLS } from "@/features/(farmer)/farmer/setting/ui/FarmerSkillTree"
import { SKILL as HUNTER_SKILLS } from "@/features/(hunter)/hunter/setting/ui/HunterSkillTree"

type JobType = "fisher" | "miner" | "farmer" | "hunter"

type SkillEntry = {
  key: string
  name: string
  data: { lv: number; gold: number }[]
  max: number
}

const JOB_META: Record<JobType, { label: string; activeClass: string; storageKey: string; skills: SkillEntry[] }> = {
  fisher: {
    label: "해양",
    activeClass: "text-blue-500 border-blue-500 bg-blue-500/10",
    storageKey: STORAGE_KEYS.FISHER_EXPERT_CONFIG,
    skills: Object.values(FISHER_SKILLS),
  },
  miner: {
    label: "채광",
    activeClass: "text-zinc-500 border-zinc-500/40 bg-zinc-500/10 dark:text-zinc-400 dark:border-zinc-400 dark:bg-zinc-500/15",
    storageKey: STORAGE_KEYS.MINER_EXPERT_CONFIG,
    skills: Object.values(MINER_SKILL),
  },
  farmer: {
    label: "재배",
    activeClass: "text-green-500 border-green-500 bg-green-500/10",
    storageKey: STORAGE_KEYS.FARMER_EXPERT_CONFIG,
    skills: Object.values(FARMER_SKILLS),
  },
  hunter: {
    label: "사냥",
    activeClass: "text-rose-500 border-rose-500 bg-rose-500/10",
    storageKey: STORAGE_KEYS.HUNTER_EXPERT_CONFIG,
    skills: Object.values(HUNTER_SKILLS),
  },
}

function calcGold(data: { gold: number }[], from: number, to: number): number {
  let total = 0
  for (let i = from; i < to; i++) total += data[i]?.gold ?? 0
  return total
}

interface SkillGoalPickerProps {
  onAdd: (title: string, gold: number) => void
  children: React.ReactNode
}

export function SkillGoalPicker({ onAdd, children }: SkillGoalPickerProps) {
  const [open, setOpen] = useState(false)
  const [job, setJob] = useState<JobType>("fisher")
  const [configs, setConfigs] = useState<Record<JobType, Record<string, number>>>({
    fisher: {}, miner: {}, farmer: {}, hunter: {},
  })
  const [targets, setTargets] = useState<Record<string, number>>({})

  useEffect(() => {
    if (!open) return
    const loaded = { fisher: {}, miner: {}, farmer: {}, hunter: {} } as Record<JobType, Record<string, number>>
    for (const j of Object.keys(JOB_META) as JobType[]) {
      try {
        const raw = localStorage.getItem(JOB_META[j].storageKey)
        loaded[j] = raw ? JSON.parse(raw) : {}
      } catch {
        loaded[j] = {}
      }
    }
    setConfigs(loaded)
    setTargets({})
  }, [open])

  const config = configs[job]
  const skills = JOB_META[job].skills

  const getTarget = (skill: SkillEntry) => {
    const cur = config[skill.key] ?? 0
    return targets[`${job}:${skill.key}`] ?? Math.min(cur + 1, skill.max)
  }

  const setTarget = (skill: SkillEntry, val: number) =>
    setTargets(prev => ({ ...prev, [`${job}:${skill.key}`]: val }))

  const handleAdd = (skill: SkillEntry) => {
    const cur = config[skill.key] ?? 0
    const tgt = getTarget(skill)
    const gold = calcGold(skill.data, cur, tgt)
    onAdd(`${skill.name} ${tgt}렙`, gold)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-4 pt-4 pb-0">
          <DialogTitle className="text-sm font-bold flex items-center gap-2">
            <Wand2 className="size-4 text-primary" />
            스킬 목표 추가
          </DialogTitle>
        </DialogHeader>

        {/* Job tabs */}
        <div className="flex gap-1.5 px-4 py-3">
          {(Object.keys(JOB_META) as JobType[]).map(j => (
            <button
              key={j}
              onClick={() => setJob(j)}
              className={cn(
                "flex-1 h-8 rounded-lg text-xs font-semibold transition-all border",
                job === j
                  ? JOB_META[j].activeClass
                  : "border-border/40 text-muted-foreground hover:border-border bg-background/50"
              )}
            >
              {JOB_META[j].label}
            </button>
          ))}
        </div>

        {/* Skill list */}
        <div className="px-4 pb-4 space-y-1.5 max-h-[420px] overflow-y-auto">
          {skills.map(skill => {
            const cur = config[skill.key] ?? 0
            const tgt = getTarget(skill)
            const maxed = cur >= skill.max
            const gold = maxed ? 0 : calcGold(skill.data, cur, tgt)

            return (
              <div
                key={skill.key}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2.5 py-2 border",
                  maxed
                    ? "bg-muted/20 border-border/20 opacity-40"
                    : "bg-background/50 border-border/40"
                )}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{skill.name}</p>
                  <p className="text-[10px] text-muted-foreground/60">
                    {cur}렙 / {skill.max}렙
                  </p>
                </div>

                {maxed ? (
                  <span className="text-[10px] text-muted-foreground/50 shrink-0">MAX</span>
                ) : (
                  <>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setTarget(skill, Math.max(cur + 1, tgt - 1))}
                        disabled={tgt <= cur + 1}
                        className="size-5 flex items-center justify-center rounded border border-border/40 text-muted-foreground hover:border-border disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                      >
                        <Minus className="size-2.5" />
                      </button>
                      <span className="text-sm font-bold w-5 text-center tabular-nums">{tgt}</span>
                      <button
                        type="button"
                        onClick={() => setTarget(skill, Math.min(skill.max, tgt + 1))}
                        disabled={tgt >= skill.max}
                        className="size-5 flex items-center justify-center rounded border border-border/40 text-muted-foreground hover:border-border disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                      >
                        <Plus className="size-2.5" />
                      </button>
                    </div>

                    <span className="text-xs text-amber-500 font-mono w-[58px] text-right shrink-0">
                      {gold > 0 ? `${gold.toLocaleString()}G` : "-"}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAdd(skill)}
                      className="shrink-0 h-6 px-2 rounded-md bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors"
                    >
                      추가
                    </button>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  )
}
