"use client"

import { useState, useEffect } from "react"
import { Target, Plus, X, ChevronUp, ChevronDown, Coins, Check, Wand2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { cn } from "@/lib/utils/format"
import { SkillGoalPicker } from "./skill-goal-picker"
import { useGoals } from "@/features/(home)/auth/hooks/useGoals"
import type { GoalRow } from "@/features/(home)/profile/service/goalService"
import { useUser } from "@/features/_layouts/hooks/useUser"

type LocalGoal = GoalRow

let tmpCounter = 0
function genTmpId() {
  return `tmp_${++tmpCounter}`
}

export function GoalListSetting() {
  const { isLoggedIn } = useUser()
  const { goals: dbGoals, isFetched, save, isSaving, toggle } = useGoals()
  const [goals, setGoals] = useState<LocalGoal[]>([])
  const [deletedIds, setDeletedIds] = useState<string[]>([])
  const [isDirty, setIsDirty] = useState(false)
  const [synced, setSynced] = useState(false)

  useEffect(() => {
    if (isFetched && !synced) {
      setGoals(dbGoals)
      setSynced(true)
    }
  }, [isFetched, dbGoals, synced])

  const addGoal = () => {
    setGoals(prev => [...prev, { id: genTmpId(), title: "", gold: null, done_at: null }])
    setIsDirty(true)
  }

  const addSkillGoal = (title: string, gold: number) => {
    setGoals(prev => [...prev, { id: genTmpId(), title, gold: gold > 0 ? gold : null, done_at: null }])
    setIsDirty(true)
  }

  const removeGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id))
    if (!id.startsWith('tmp_')) {
      setDeletedIds(prev => [...prev, id])
    }
    setIsDirty(true)
  }

  const updateGoal = (id: string, changes: Partial<LocalGoal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...changes } : g))
    setIsDirty(true)
  }

  const handleToggle = (goal: LocalGoal) => {
    const nowDone = goal.done_at === null
    if (goal.id.startsWith('tmp_')) {
      updateGoal(goal.id, { done_at: nowDone ? new Date().toISOString() : null })
    } else {
      setGoals(prev => prev.map(g => g.id === goal.id ? { ...g, done_at: nowDone ? new Date().toISOString() : null } : g))
      toggle({ id: goal.id, done: nowDone })
    }
  }

  const moveUp = (index: number) => {
    if (index === 0) return
    setGoals(prev => {
      const next = [...prev]
      ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
      return next
    })
    setIsDirty(true)
  }

  const moveDown = (index: number) => {
    if (index === goals.length - 1) return
    setGoals(prev => {
      const next = [...prev]
      ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
      return next
    })
    setIsDirty(true)
  }

  const handleSave = async () => {
    await save({ goals, deletedIds })
    setDeletedIds([])
    setIsDirty(false)
    setSynced(false)
  }

  if (!isLoggedIn) return null

  return (
    <Card className="border-border/50 bg-card shadow-none overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Target className="w-4 h-4 text-primary" />
          내 목표
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        {goals.length === 0 ? (
          <p className="text-xs text-muted-foreground/50 text-center py-4">
            아직 목표가 없어요.
          </p>
        ) : (
          <div className="space-y-2">
            {goals.map((goal, index) => (
              <GoalItem
                key={goal.id}
                goal={goal}
                isFirst={index === 0}
                isLast={index === goals.length - 1}
                onUpdate={(changes) => updateGoal(goal.id, changes)}
                onRemove={() => removeGoal(goal.id)}
                onMoveUp={() => moveUp(index)}
                onMoveDown={() => moveDown(index)}
                onToggle={() => handleToggle(goal)}
              />
            ))}
          </div>
        )}

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={addGoal}
            className="flex flex-1 h-8 items-center justify-center gap-1.5 rounded-lg border border-dashed border-border/50 text-xs text-muted-foreground hover:text-foreground hover:border-border transition-colors"
          >
            <Plus className="size-3.5" />
            직접 추가
          </button>
          <SkillGoalPicker onAdd={addSkillGoal}>
            <button
              type="button"
              className="flex flex-1 h-8 items-center justify-center gap-1.5 rounded-lg border border-dashed border-border/50 text-xs text-muted-foreground hover:text-foreground hover:border-border transition-colors"
            >
              <Wand2 className="size-3.5" />
              스킬에서 추가
            </button>
          </SkillGoalPicker>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={!isDirty || isSaving}
          className={cn(
            "flex w-full h-9 items-center justify-center gap-2 rounded-lg px-4 text-xs font-bold transition-all",
            "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {isSaving && (
            <span className="animate-spin size-3 border-2 border-current border-t-transparent rounded-full" />
          )}
          {isSaving ? "저장 중..." : "목표 저장하기"}
        </button>
      </CardContent>
    </Card>
  )
}

function GoalItem({
  goal,
  isFirst,
  isLast,
  onUpdate,
  onRemove,
  onMoveUp,
  onMoveDown,
  onToggle,
}: {
  goal: LocalGoal
  isFirst: boolean
  isLast: boolean
  onUpdate: (changes: Partial<LocalGoal>) => void
  onRemove: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  onToggle: () => void
}) {
  const isDone = goal.done_at !== null

  return (
    <div className={cn(
      "rounded-lg px-2.5 py-2 border transition-colors",
      isDone ? "bg-muted/20 border-border/20" : "bg-background/50 border-border/40"
    )}>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            "shrink-0 size-4 rounded border transition-colors flex items-center justify-center",
            isDone
              ? "bg-primary border-primary text-primary-foreground"
              : "border-border/60 hover:border-primary/50"
          )}
        >
          {isDone && <Check className="size-2.5 stroke-[3]" />}
        </button>

        <input
          value={goal.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="목표를 입력하세요"
          className={cn(
            "flex-1 min-w-0 text-sm bg-transparent border-none outline-none",
            "placeholder:text-muted-foreground/35",
            isDone && "line-through text-muted-foreground/50"
          )}
        />

        <div className="flex flex-col shrink-0">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={isFirst}
            className="size-4 flex items-center justify-center rounded text-muted-foreground/40 hover:text-muted-foreground disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronUp className="size-3" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={isLast}
            className="size-4 flex items-center justify-center rounded text-muted-foreground/40 hover:text-muted-foreground disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronDown className="size-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 size-5 flex items-center justify-center rounded text-muted-foreground/40 hover:text-destructive transition-colors"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-1 pl-6 mt-1.5">
        <Coins className="size-3 text-amber-500/60 shrink-0" />
        <input
          type="number"
          value={goal.gold ?? ""}
          onChange={(e) => onUpdate({ gold: e.target.value ? Number(e.target.value) : null })}
          placeholder="금액"
          className="w-20 text-xs bg-transparent border-none outline-none text-muted-foreground/70 placeholder:text-muted-foreground/25"
        />
        <span className="text-xs text-muted-foreground/40">G</span>
      </div>
    </div>
  )
}
