"use client"

import { AdvancedSkillAnalyzer } from "@/features/not/features/advanced-skill-analyzer"

export function SkillGuide() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">스킬 가이드</h1>
        <p className="text-muted-foreground">
          ROI 분석, 성장 예측, 업그레이드 추천을 한 번에
        </p>
      </div>

      {/* Main Content */}
      <AdvancedSkillAnalyzer />
    </div>
  )
}
