import { DashboardHome } from "@/features/miner/dashboard";
import { MarketAnalysis } from "@/features/views/market-analysis";

export default async function MarketPage(){
    return(
        <div className="space-y-6 max-w-4xl mx-auto w-full">   
            <DashboardHome />
        </div>
    )
}