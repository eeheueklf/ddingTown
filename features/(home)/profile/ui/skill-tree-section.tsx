"use client"

import { useState, useMemo } from "react"
import { Pickaxe, Fish, Sword, Wheat } from "lucide-react"
import { FisherSkillTree } from "@/features/(fisher)/fisher/setting/ui/FisherSkillTree"
import type { FisherConfig } from "@/features/(fisher)/fisher/setting/service/fisher-simulator-service"
import { MinerSkillTree } from "@/features/(miner)/miner/setting/ui/MinerSkillTree"
import type { MinerExpertConfig } from "@/features/(miner)/miner/setting/hooks/useMinerSimulator"
import { FarmerSkillTree } from "@/features/(farmer)/farmer/setting/ui/FarmerSkillTree"
import type { FarmerConfig } from "@/features/(farmer)/farmer/setting/hooks/useFarmerSimulator"
import { HunterSkillTree } from "@/features/(hunter)/hunter/setting/ui/HunterSkillTree"
import type { HunterConfig } from "@/features/(hunter)/hunter/setting/hooks/useHunterSimulator"

const TAB_META = {
  fisher: { label: '해양', icon: Fish, color: 'text-blue-400', activeBg: 'bg-blue-500/15', title: '해양 전문가 스킬트리' },
  miner: { label: '채광', icon: Pickaxe, color: 'text-zinc-400', activeBg: 'bg-zinc-500/15', title: '채광 전문가 스킬트리' },
  farmer: { label: '재배', icon: Wheat, color: 'text-green-400', activeBg: 'bg-green-500/15', title: '재배 전문가 스킬트리' },
  hunter: { label: '사냥', icon: Sword, color: 'text-rose-400', activeBg: 'bg-rose-500/15', title: '사냥 전문가 스킬트리' },
} as const

export function SkillTreeSection({
  fisherConfig,
  minerConfig,
  farmerConfig,
  hunterConfig,
  primaryJob,
}: {
  fisherConfig: FisherConfig | null
  minerConfig: MinerExpertConfig | null
  farmerConfig: FarmerConfig | null
  hunterConfig: HunterConfig | null
  primaryJob: string | null
}) {
  const hasFisher = fisherConfig && Object.values(fisherConfig).some(v => v > 0)
  const hasMiner = minerConfig && Object.values(minerConfig).some(v => v > 0)
  const hasFarmer = farmerConfig && Object.values(farmerConfig).some(v => v > 0)
  const hasHunter = hunterConfig && Object.values(hunterConfig).some(v => v > 0)

  const availableTabs = useMemo(() => {
    const tabs: ('fisher' | 'miner' | 'farmer' | 'hunter')[] = []
    if (hasFisher) tabs.push('fisher')
    if (hasMiner) tabs.push('miner')
    if (hasFarmer) tabs.push('farmer')
    if (hasHunter) tabs.push('hunter')
    return tabs
  }, [hasFisher, hasMiner, hasFarmer, hasHunter])

  const [skillTab, setSkillTab] = useState<'fisher' | 'miner' | 'farmer' | 'hunter'>(() => {
    const job = primaryJob as 'fisher' | 'miner' | 'farmer' | 'hunter' | null
    if (job && availableTabs.includes(job)) return job
    return availableTabs[0] ?? 'fisher'
  })

  if (availableTabs.length === 0) return null

  const activeTab = availableTabs.includes(skillTab) ? skillTab : availableTabs[0]
  const meta = TAB_META[activeTab]
  const IconComp = meta.icon

  return (
    <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground">
          <IconComp className={`w-4 h-4 ${meta.color}`} />
          <span className="text-xs font-bold uppercase tracking-widest">{meta.title}</span>
        </div>
        {availableTabs.length > 1 && (
          <div className="flex items-center gap-1 bg-muted/40 rounded-lg p-0.5">
            {availableTabs.map((tab) => {
              const m = TAB_META[tab]
              const Icon = m.icon
              return (
                <button
                  key={tab}
                  onClick={() => setSkillTab(tab)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                    activeTab === tab
                      ? `${m.activeBg} ${m.color} shadow-sm`
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {m.label}
                </button>
              )
            })}
          </div>
        )}
      </div>
      {activeTab === 'fisher' && hasFisher && (
        <FisherSkillTree levels={fisherConfig as unknown as Record<string, number>} />
      )}
      {activeTab === 'miner' && hasMiner && (
        <MinerSkillTree levels={minerConfig as unknown as Record<string, number>} />
      )}
      {activeTab === 'farmer' && hasFarmer && (
        <FarmerSkillTree levels={farmerConfig as unknown as Record<string, number>} />
      )}
      {activeTab === 'hunter' && hasHunter && (
        <HunterSkillTree levels={hunterConfig as unknown as Record<string, number>} />
      )}
    </div>
  )
}
