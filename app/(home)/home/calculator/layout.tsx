import { CalculatorNav } from "@/features/(home)/home/calculator/calculator-nav"

export default function CalculatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-5 max-w-4xl mx-auto w-full">
      <CalculatorNav />
      <div>{children}</div>
    </div>
  )
}
