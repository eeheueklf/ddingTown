"use client"

import { jobCategories } from "@/lib/config/menu"
import type { PrimaryJob } from "@/lib/types/user"
import { cn } from "@/lib/utils/format"

const JOB_LABEL: Record<PrimaryJob, string> = {
  miner: '채광인',
  farmer: '농부',
  fisher: '해양인',
  hunter: '사냥꾼',
}

interface JobBadgeProps {
  job: PrimaryJob
  inferred?: boolean
}

export function JobBadge({ job, inferred }: JobBadgeProps) {
  const cat = jobCategories.find(c => c.id === job)
  if (!cat) return null
  const Icon = cat.icon

  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full",
      cat.color.active,
      inferred && "opacity-80"
    )}>
      <Icon className="size-3" />
      {JOB_LABEL[job]}
      {inferred && <span className="text-[9px] font-normal opacity-70">· 추정</span>}
    </span>
  )
}
