import { ItemCard } from "@/components/item-card"
import { useUser } from "@/features/_layouts/hooks/useUser"

export function InventoryList() {
  const { user } = useUser()

  // 임시 데이터 (나중에 Supabase에서 가져오게 됩니다)
  const items = [
    { id: "1", name: "다이아몬드 곡괭이", description: "단단한 광석을 캘 때 유용합니다.", imageUrl: "/items/pickaxe.png", rarity: "Epic", count: 1 },
    { id: "2", name: "철 광석", description: "제련하여 철 주괴를 만들 수 있습니다.", imageUrl: "/items/iron_ore.png", rarity: "Common", count: 64 },
  ]

  return (
    <div className="grid grid-cols-4 gap-3 p-4 bg-background rounded-2xl border border-border/50">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  )
}