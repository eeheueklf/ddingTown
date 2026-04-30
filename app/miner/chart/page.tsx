"use client"
import { DashboardHome } from "@/app/miner/dashboard/dashboard-home";

export default async function MarketPage(){
    return(
        <div className="space-y-6 max-w-4xl mx-auto w-full">   
            <DashboardHome />
        </div>
    )
}