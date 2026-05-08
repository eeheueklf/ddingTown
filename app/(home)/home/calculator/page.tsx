import type { Metadata } from 'next'
import { CalculatorsView } from "@/features/(home)/home/calculator/calculators-view";

export const metadata: Metadata = {
  title: '세이지 직접제작 계산기',
  description: '세이지 강화 비용을 계산하는 도구입니다. 재료와 비용을 분석해 최고 효율을 찾아보세요.',
}

export default async function CalculatorPage(){
    
    return(
        <div className="space-y-6 max-w-4xl mx-auto w-full">   
            <CalculatorsView />
        </div>
    )
}