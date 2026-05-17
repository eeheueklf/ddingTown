import type { Metadata } from 'next'
import { Suspense } from 'react'
import { SageView } from "@/features/(home)/home/calculator/sage-view"

export const metadata: Metadata = {
  title: '강화 계산기',
  description: '세이지 강화 비용과 도구 도감을 한 곳에서 확인하세요.',
}

export default function CalculatorPage() {
  return (
    <Suspense fallback={<div className="h-32 animate-pulse rounded-xl bg-muted/40" />}>
      <SageView />
    </Suspense>
  )
}
