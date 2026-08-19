"use client"


import { cdn } from '@/lib/utils/cdn'
import { useState, useEffect, useRef } from "react"
import { X, ChevronUp, ChevronDown, Check } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { useGoals } from "@/features/(home)/auth/hooks/useGoals"
import type { GoalRow } from "@/features/(home)/profile/service/goalService"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { motion, AnimatePresence } from "framer-motion"

type LocalGoal = GoalRow

let tmpCounter = 0
function genTmpId() {
  return `tmp_${++tmpCounter}`
}

const jobStyles: Record<string, { aura: string; border: string; accent: string }> = {
  miner: {
    aura: "from-zinc-500/15 via-neutral-500/5 to-transparent",
    border: "hover:border-zinc-500/30",
    accent: "text-zinc-500 dark:text-zinc-400",
  },
  farmer: {
    aura: "from-emerald-500/15 via-teal-500/5 to-transparent",
    border: "hover:border-emerald-500/30",
    accent: "text-emerald-500 dark:text-emerald-400",
  },
  fisher: {
    aura: "from-blue-500/15 via-indigo-500/5 to-transparent",
    border: "hover:border-blue-500/30",
    accent: "text-blue-500 dark:text-blue-400",
  },
  hunter: {
    aura: "from-rose-500/15 via-red-500/5 to-transparent",
    border: "hover:border-rose-500/30",
    accent: "text-rose-500 dark:text-rose-400",
  },
  default: {
    aura: "from-primary/10 via-primary/5 to-transparent",
    border: "hover:border-primary/30",
    accent: "text-primary",
  },
}

export function GoalListSetting() {
  const { isLoggedIn, user } = useUser()
  const { goals: dbGoals, isFetched, save, isSaving, toggle } = useGoals()
  const [goals, setGoals] = useState<LocalGoal[]>([])
  const [deletedIds, setDeletedIds] = useState<string[]>([])
  const [isDirty, setIsDirty] = useState(false)
  const [newTitle, setNewTitle] = useState("")

  const selectedJob = user?.primary_job || ""
  const activeStyle = jobStyles.miner
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const syncedForUserRef = useRef<string | null>(null)

  useEffect(() => {
    if (!isFetched || syncedForUserRef.current === (user?.id ?? null)) return
    setGoals(dbGoals)
    setDeletedIds([])
    setIsDirty(false)
    syncedForUserRef.current = user?.id ?? null
  }, [isFetched, dbGoals, user?.id])

  // 텍스트 편집만 디바운스 저장
  useEffect(() => {
    if (!isDirty) return
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(async () => {
      await save({ goals, deletedIds })
      setDeletedIds([])
      setIsDirty(false)
    }, 1500)
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goals, deletedIds, isDirty])

  // 구조 변경(추가/삭제/순서/토글)은 즉시 저장 후 DB에서 최신 ID 동기화
  const saveNow = async (newGoals: LocalGoal[], newDeletedIds: string[]) => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
    setIsDirty(false)
    await save({ goals: newGoals, deletedIds: newDeletedIds })
    setDeletedIds([])
    // 저장 후 DB에서 최신 데이터(실제 UUID 등)를 다시 동기화
    syncedForUserRef.current = null
  }

  const addGoal = (title: string) => {
    const trimmed = title.trim()
    if (!trimmed) return
    const newGoal: LocalGoal = { id: genTmpId(), title: trimmed, done_at: null }
    const next = [...goals, newGoal]
    setGoals(next)
    setNewTitle("")
    saveNow(next, deletedIds).catch(() => {})
  }

  const removeGoal = (id: string) => {
    const next = goals.filter(g => g.id !== id)
    const newDeletedIds = id.startsWith('tmp_') ? deletedIds : [...deletedIds, id]
    setGoals(next)
    setDeletedIds(newDeletedIds)
    saveNow(next, newDeletedIds).catch(() => {})
  }

  const updateGoal = (id: string, changes: Partial<LocalGoal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...changes } : g))
    setIsDirty(true)
  }

  const handleToggle = (goal: LocalGoal) => {
    const nowDone = goal.done_at === null
    const doneAt = nowDone ? new Date().toISOString() : null
    const updated = { ...goal, done_at: doneAt }
    const without = goals.filter(g => g.id !== goal.id)
    const next = nowDone
      ? [...without, updated]
      : (() => {
          const activeCount = without.filter(g => g.done_at === null).length
          return [...without.slice(0, activeCount), updated, ...without.slice(activeCount)]
        })()
    setGoals(next)
    if (!goal.id.startsWith('tmp_')) toggle({ id: goal.id, done: nowDone })
    saveNow(next, deletedIds).catch(() => {})
  }

  const moveUp = (index: number) => {
    if (index === 0) return
    const next = [...goals]
    ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
    setGoals(next)
    saveNow(next, deletedIds).catch(() => {})
  }

  const moveDown = (index: number) => {
    if (index === goals.length - 1) return
    const next = [...goals]
    ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
    setGoals(next)
    saveNow(next, deletedIds).catch(() => {})
  }

  if (!isLoggedIn) return null

  return (
    <div className={cn(
      "glass-card relative overflow-hidden rounded-2xl flex flex-col gap-4 border border-border/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 p-5",
      activeStyle.border
    )}>
      {/* 직업별 배경 아우라 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedJob || "default"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className={cn("absolute inset-0 bg-gradient-to-b pointer-events-none filter blur-xl opacity-60", activeStyle.aura)}
        />
      </AnimatePresence>

      {/* 카드 헤더 */}
      <div className="relative z-10 flex items-center justify-between pb-1 select-none">
        <h3 className="text-sm font-bold flex items-center gap-2 text-foreground">
          <img src={cdn("/img/shared/profile/heart_icon.png")} width={16} height={16} alt="heart" className="pixel-art shrink-0" />
          내 목표
        </h3>
        {(isSaving || isDirty) && (
          <span className="text-[10px] text-muted-foreground/50 font-medium flex items-center gap-1">
            <span className="animate-spin size-2.5 border border-current border-t-transparent rounded-full inline-block" />
            저장 중
          </span>
        )}
      </div>

      {/* 목표 리스트 */}
      <div className="relative z-10 flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-0.5">
        {goals.length === 0 ? (
          <p className="text-xs text-muted-foreground/50 text-center py-8 border border-dashed border-border/30 rounded-xl bg-background/20 select-none">
            아직 추가된 목표가 없어요.
          </p>
        ) : (() => {
          const activeGoals = goals.filter(g => g.done_at === null)
          const doneGoals = goals.filter(g => g.done_at !== null)
          return (
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {activeGoals.map((goal, i) => (
                  <GoalItem
                    key={goal.id}
                    goal={goal}
                    isFirst={i === 0}
                    isLast={i === activeGoals.length - 1}
                    showOrder={true}
                    onUpdate={(changes) => updateGoal(goal.id, changes)}
                    onRemove={() => removeGoal(goal.id)}
                    onMoveUp={() => moveUp(goals.indexOf(goal))}
                    onMoveDown={() => moveDown(goals.indexOf(goal))}
                    onToggle={() => handleToggle(goal)}
                    selectedJob={selectedJob}
                  />
                ))}
              </AnimatePresence>
              {doneGoals.length > 0 && activeGoals.length > 0 && (
                <div className="border-t border-border/25 my-1" />
              )}
              <AnimatePresence initial={false}>
                {doneGoals.map((goal) => (
                  <GoalItem
                    key={goal.id}
                    goal={goal}
                    isFirst={false}
                    isLast={false}
                    showOrder={false}
                    onUpdate={(changes) => updateGoal(goal.id, changes)}
                    onRemove={() => removeGoal(goal.id)}
                    onMoveUp={() => {}}
                    onMoveDown={() => {}}
                    onToggle={() => handleToggle(goal)}
                    selectedJob={selectedJob}
                  />
                ))}
              </AnimatePresence>
            </div>
          )
        })()}
      </div>

      {/* 새 목표 입력칸 */}
      <div className="relative z-10 pt-1">
        <input
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") addGoal(newTitle) }}
          placeholder="목표를 입력하고 Enter"
          className="w-full h-9 px-3.5 rounded-xl border border-dashed border-border/60 bg-background/40 text-[16px] sm:text-xs font-semibold text-foreground placeholder:text-muted-foreground/35 outline-none focus:border-border/80 focus:bg-background/60 transition-all duration-200"
        />
      </div>
    </div>
  )
}

function GoalItem({
  goal,
  isFirst,
  isLast,
  showOrder,
  onUpdate,
  onRemove,
  onMoveUp,
  onMoveDown,
  onToggle,
  selectedJob,
}: {
  goal: LocalGoal
  isFirst: boolean
  isLast: boolean
  showOrder: boolean
  onUpdate: (changes: Partial<LocalGoal>) => void
  onRemove: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  onToggle: () => void
  selectedJob: string
}) {
  const isDone = goal.done_at !== null

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group rounded-xl px-3 py-2.5 border transition-all duration-300 flex items-center gap-2",
        isDone
        && "bg-muted/10 border-border/20 opacity-60"
      )}
    >
      {/* 체크박스 */}
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "shrink-0 size-[18px] rounded-md border flex items-center justify-center transition-all duration-300 cursor-pointer",
          isDone
            ? selectedJob === "miner" && "bg-zinc-500 border-zinc-500 text-zinc-100" ||
            selectedJob === "farmer" && "bg-emerald-500 border-emerald-500 text-emerald-100" ||
            selectedJob === "fisher" && "bg-blue-500 border-blue-500 text-blue-100" ||
            selectedJob === "hunter" && "bg-rose-500 border-rose-500 text-rose-100" ||
            "bg-primary border-primary text-primary-foreground"
            : "border-border/60 hover:border-primary/50 bg-background/50 hover:scale-105"
        )}
      >
        {isDone && (
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 20 }}
          >
            <Check className="size-3 stroke-[3.5]" />
          </motion.div>
        )}
      </button>

      {/* 목표 제목 입력 */}
      <input
        value={goal.title}
        onChange={(e) => onUpdate({ title: e.target.value })}
        placeholder="목표를 입력하세요"
        className={cn(
          "flex-1 min-w-0 text-[16px] sm:text-xs bg-transparent border-none outline-none p-0 focus:ring-0 font-semibold text-foreground/90 transition-all",
          "placeholder:text-muted-foreground/30",
          isDone && "line-through text-muted-foreground/45 font-medium"
        )}
      />

      {/* 호버 컨트롤 */}
      <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-[54px] justify-end">
        {showOrder && (
          <>
            <button
              type="button"
              onClick={onMoveUp}
              disabled={isFirst}
              className="size-5 flex items-center justify-center rounded-md hover:bg-muted text-muted-foreground/40 hover:text-foreground disabled:opacity-0 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <ChevronUp className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={onMoveDown}
              disabled={isLast}
              className="size-5 flex items-center justify-center rounded-md hover:bg-muted text-muted-foreground/40 hover:text-foreground disabled:opacity-0 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <ChevronDown className="size-3.5" />
            </button>
          </>
        )}
        <button
          type="button"
          onClick={onRemove}
          className="size-5 flex items-center justify-center rounded-md hover:bg-destructive/15 text-muted-foreground/40 hover:text-destructive transition-all cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </motion.div>
  )
}
