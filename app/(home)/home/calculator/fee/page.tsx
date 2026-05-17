import type { Metadata } from 'next'
import { FeeCalculator } from "@/features/(home)/home/calculator/fee-calculator"

export const metadata: Metadata = {
  title: '수수료 계산기',
  description: '거래 수수료 5%를 반영한 판매가·목표 수익을 계산합니다.',
}

export default function FeeCalculatorPage() {
  return <FeeCalculator />
}
