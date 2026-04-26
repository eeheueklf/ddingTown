"use client"

import { RecruitmentBoard } from "@/features/not/features/recruitment-board"

export function JobBoard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">구인 게시판</h1>
        <p className="text-muted-foreground">
          마을 모집 공고와 광부 구인·구직 정보를 모았어요
        </p>
      </div>

      {/* Main Content */}
      <RecruitmentBoard />
    </div>
  )
}
