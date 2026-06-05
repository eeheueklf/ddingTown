import type { Metadata } from 'next'
import { SeafoodSalesCalculator } from "@/features/(home)/home/calculator/seafood-sales-calculator"

export const metadata: Metadata = {
  title: '어패류 판매 계산기',
  description: '어패류 수량과 단가를 입력해 수수료 5%를 반영한 실수익을 계산합니다.',
}

export default function SeafoodSalesPage() {
  return <SeafoodSalesCalculator />
}
