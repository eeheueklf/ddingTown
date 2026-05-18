import { SeafoodPurchaseCalculator } from "@/features/(home)/home/calculator/seafood-purchase"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "어패류 매입 계산기",
  description: "어패류 매입 수익 분석",
}

export default function SeafoodPurchasePage() {
  return <SeafoodPurchaseCalculator />
}
