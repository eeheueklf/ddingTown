import type { Metadata } from 'next'
import { CalculatorsView } from "@/features/(miner)/miner/calculator/calculators-view";

export const metadata: Metadata = {
  title: '직접제작 계산기',
  description: '곡괭이 직접제작의 최적 조합을 계산하는 도구입니다. 재료와 비용을 분석해 최고 효율을 찾아보세요.',
}

export default async function CalculatorPage(){
    
    return(
        <div className="space-y-6 max-w-4xl mx-auto w-full">   
            <CalculatorsView />
        </div>
    )
}