"use client"

import { Copy, Check, ShoppingBag } from "lucide-react"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { PickaxeListing, Enchantment } from "@/lib/types"

interface PickaxeCardProps {
  listing: PickaxeListing
  onMarkSold: (id: string) => void
}

const enchantmentColors: Record<string, string> = {
  'Efficiency': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Fortune': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  'Unbreaking': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'Silk Touch': 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  'Mending': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
}

const lampTierColors: Record<string, string> = {
  'common': 'bg-gray-500/20 text-gray-400',
  'rare': 'bg-blue-500/20 text-blue-400',
  'epic': 'bg-purple-500/20 text-purple-400',
  'legendary': 'bg-amber-500/20 text-amber-400',
}

function formatEnchantment(ench: Enchantment): string {
  const romanNumerals = ['I', 'II', 'III', 'IV', 'V']
  return `${ench.name} ${romanNumerals[ench.level - 1] || ench.level}`
}

function formatPrice(price: number): string {
  if (price >= 1000000) return `${(price / 1000000).toFixed(1)}M`
  if (price >= 1000) return `${(price / 1000).toFixed(0)}K`
  return price.toString()
}

function formatTimeAgo(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (days > 0) return `${days}일 전`
  if (hours > 0) return `${hours}시간 전`
  if (minutes > 0) return `${minutes}분 전`
  return '방금 전'
}

export function PickaxeCard({ listing, onMarkSold }: PickaxeCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopyContact = async () => {
    const contact = listing.seller.discord || listing.seller.ign
    await navigator.clipboard.writeText(contact)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className={`
      group relative overflow-hidden border-border/50 transition-all duration-300
      ${listing.isSold 
        ? 'opacity-50 bg-secondary/20' 
        : 'bg-card/80 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5'
      }
    `}>
      {listing.isSold && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/60 z-10">
          <Badge variant="secondary" className="text-sm font-semibold">
            판매 완료
          </Badge>
        </div>
      )}
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge 
                variant="outline" 
                className={listing.category === 'sage' ? 'border-purple-500/50 text-purple-400' : 'border-gray-500/50 text-gray-400'}
              >
                {listing.category === 'sage' ? '세이지' : '일반'}
              </Badge>
              <span className="text-xs text-muted-foreground">{formatTimeAgo(listing.createdAt)}</span>
            </div>
            <h3 className="font-semibold text-foreground truncate">{listing.name}</h3>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-primary">{formatPrice(listing.price)}</p>
            <p className="text-xs text-muted-foreground">골드</p>
          </div>
        </div>

        {/* Enchantments */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {listing.enchantments.map((ench, idx) => (
            <Badge 
              key={idx} 
              variant="outline"
              className={`text-xs ${enchantmentColors[ench.name] || 'bg-secondary text-foreground'}`}
            >
              {formatEnchantment(ench)}
            </Badge>
          ))}
        </div>

        {/* Lamps */}
        {listing.lamps.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {listing.lamps.map((lamp, idx) => (
              <Badge 
                key={idx}
                variant="secondary"
                className={`text-xs ${lampTierColors[lamp.tier]}`}
              >
                {lamp.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Seller Info & Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center text-xs font-medium">
              {listing.seller.username.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm text-muted-foreground truncate max-w-[100px]">
              {listing.seller.username}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs"
              onClick={handleCopyContact}
              disabled={listing.isSold}
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 mr-1" />
                  복사됨
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 mr-1" />
                  연락처
                </>
              )}
            </Button>
            {!listing.isSold && (
              <Button
                size="sm"
                variant="secondary"
                className="h-8 text-xs"
                onClick={() => onMarkSold(listing.id)}
              >
                <ShoppingBag className="h-3 w-3 mr-1" />
                판매 처리
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
