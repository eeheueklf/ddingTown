"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/features/not/ui/card"
import { Input } from "@/features/not/ui/input"
import { Button } from "@/features/not/ui/button"
import { Badge } from "@/features/not/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select"
import { Search, Copy, Check, Filter, Grid3X3, List, Sparkles, Zap, Shield, Gem, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface Pickaxe {
  id: string
  name: string
  category: 'vanilla' | 'sage'
  price: number
  enchantments: { name: string; level: string }[]
  lampOptions: string[]
  seller: string
  sellerId: string
  listedAt: Date
  sold: boolean
}

const mockPickaxes: Pickaxe[] = [
  {
    id: "1",
    name: "Legendary Miner's Pick",
    category: "sage",
    price: 45000000,
    enchantments: [
      { name: "Efficiency", level: "V" },
      { name: "Fortune", level: "III" },
      { name: "Durability", level: "IV" }
    ],
    lampOptions: ["Speed II", "Luck I"],
    seller: "DiamondKing",
    sellerId: "DK#1234",
    listedAt: new Date(Date.now() - 1000 * 60 * 30),
    sold: false
  },
  {
    id: "2",
    name: "Fortune Hunter",
    category: "vanilla",
    price: 12500000,
    enchantments: [
      { name: "Fortune", level: "IV" },
      { name: "Efficiency", level: "III" }
    ],
    lampOptions: [],
    seller: "MiningPro",
    sellerId: "MP#5678",
    listedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    sold: false
  },
  {
    id: "3",
    name: "Speed Demon",
    category: "sage",
    price: 28000000,
    enchantments: [
      { name: "Efficiency", level: "V" },
      { name: "Speed", level: "III" }
    ],
    lampOptions: ["Speed III"],
    seller: "FastMiner",
    sellerId: "FM#9012",
    listedAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
    sold: true
  },
  {
    id: "4",
    name: "Budget Breaker",
    category: "vanilla",
    price: 3500000,
    enchantments: [
      { name: "Efficiency", level: "II" },
      { name: "Fortune", level: "I" }
    ],
    lampOptions: [],
    seller: "NewMiner22",
    sellerId: "NM#3456",
    listedAt: new Date(Date.now() - 1000 * 60 * 15),
    sold: false
  },
  {
    id: "5",
    name: "The Excavator",
    category: "sage",
    price: 67500000,
    enchantments: [
      { name: "Efficiency", level: "V" },
      { name: "Fortune", level: "IV" },
      { name: "Durability", level: "V" },
      { name: "Luck", level: "II" }
    ],
    lampOptions: ["Speed III", "Luck II", "Fortune I"],
    seller: "EliteCrafter",
    sellerId: "EC#7890",
    listedAt: new Date(Date.now() - 1000 * 60 * 60),
    sold: false
  },
  {
    id: "6",
    name: "Starter Pick Plus",
    category: "vanilla",
    price: 1200000,
    enchantments: [
      { name: "Efficiency", level: "I" }
    ],
    lampOptions: [],
    seller: "HelpfulVet",
    sellerId: "HV#2345",
    listedAt: new Date(Date.now() - 1000 * 60 * 45),
    sold: false
  },
]

const enchantIcons: Record<string, typeof Sparkles> = {
  Efficiency: Zap,
  Fortune: Gem,
  Durability: Shield,
  Speed: Sparkles,
  Luck: Sparkles,
}

export function MarketplaceTab() {
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("newest")
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [localSoldState, setLocalSoldState] = useState<Record<string, boolean>>({})

  const filteredPickaxes = useMemo(() => {
    let result = [...mockPickaxes]

    // Apply local sold state
    result = result.map(p => ({
      ...p,
      sold: localSoldState[p.id] !== undefined ? localSoldState[p.id] : p.sold
    }))

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.seller.toLowerCase().includes(query) ||
        p.enchantments.some(e => e.name.toLowerCase().includes(query))
      )
    }

    // Category filter
    if (categoryFilter !== "all") {
      result = result.filter(p => p.category === categoryFilter)
    }

    // Sort
    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        result.sort((a, b) => b.price - a.price)
        break
      case "newest":
        result.sort((a, b) => b.listedAt.getTime() - a.listedAt.getTime())
        break
    }

    // Move sold items to bottom
    result.sort((a, b) => (a.sold ? 1 : 0) - (b.sold ? 1 : 0))

    return result
  }, [searchQuery, categoryFilter, sortBy, localSoldState])

  const handleCopyId = async (sellerId: string) => {
    await navigator.clipboard.writeText(sellerId)
    setCopiedId(sellerId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleToggleSold = (id: string) => {
    setLocalSoldState(prev => ({
      ...prev,
      [id]: !prev[id] && !mockPickaxes.find(p => p.id === id)?.sold
    }))
  }

  const formatTime = (date: Date) => {
    const diff = Date.now() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    return `${Math.floor(hours / 24)}d ago`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Trading Floor</h2>
          <p className="text-muted-foreground">Browse and list pickaxes</p>
        </div>
        <Button className="bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40">
          + List New Pickaxe
        </Button>
      </div>

      {/* Filters */}
      <Card className="glass-card-solid border-0">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search pickaxes, enchantments, or sellers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white"
              />
            </div>
            <div className="flex gap-2">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[140px] bg-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="vanilla">Vanilla</SelectItem>
                  <SelectItem value="sage">Sage</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[140px] bg-white">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-low">Price: Low</SelectItem>
                  <SelectItem value="price-high">Price: High</SelectItem>
                </SelectContent>
              </Select>
              <div className="hidden md:flex border rounded-lg overflow-hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(viewMode === 'grid' && "bg-muted")}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(viewMode === 'list' && "bg-muted")}
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className={cn(
        "grid gap-4",
        viewMode === 'grid' ? "md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
      )}>
        {filteredPickaxes.map((pickaxe) => {
          const isSold = localSoldState[pickaxe.id] !== undefined 
            ? localSoldState[pickaxe.id] 
            : pickaxe.sold

          return (
            <Card 
              key={pickaxe.id}
              className={cn(
                "glass-card-solid border-0 transition-all duration-300 group relative overflow-hidden",
                isSold && "opacity-60 grayscale"
              )}
            >
              {/* SOLD Stamp */}
              {isSold && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                  <div className="text-5xl font-black text-red-500/40 -rotate-12 border-4 border-red-500/40 px-4 py-1 rounded-lg">
                    SOLD
                  </div>
                </div>
              )}

              <CardContent className="p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-foreground">{pickaxe.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge 
                        variant="secondary" 
                        className={cn(
                          "text-xs font-semibold",
                          pickaxe.category === 'sage' 
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200" 
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        )}
                      >
                        {pickaxe.category === 'sage' ? 'Sage' : 'Vanilla'}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(pickaxe.listedAt)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-foreground">
                      {(pickaxe.price / 1000000).toFixed(1)}M
                    </p>
                    <p className="text-xs text-muted-foreground">Gold</p>
                  </div>
                </div>

                {/* Enchantments */}
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Enchantments</p>
                  <div className="flex flex-wrap gap-1.5">
                    {pickaxe.enchantments.map((ench, idx) => {
                      const Icon = enchantIcons[ench.name] || Sparkles
                      return (
                        <Badge 
                          key={idx} 
                          variant="outline" 
                          className="text-xs font-medium gap-1 bg-white hover:bg-muted cursor-default"
                        >
                          <Icon className="h-3 w-3" />
                          {ench.name} {ench.level}
                        </Badge>
                      )
                    })}
                  </div>
                </div>

                {/* Lamp Options */}
                {pickaxe.lampOptions.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Lamp Options</p>
                    <div className="flex flex-wrap gap-1.5">
                      {pickaxe.lampOptions.map((lamp, idx) => (
                        <Badge 
                          key={idx} 
                          variant="secondary" 
                          className="text-xs bg-amber-50 text-amber-700 border-amber-200"
                        >
                          {lamp}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                      <span className="text-xs font-bold text-slate-600">
                        {pickaxe.seller.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{pickaxe.seller}</p>
                      <p className="text-xs text-muted-foreground">{pickaxe.sellerId}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyId(pickaxe.sellerId)}
                      className="gap-1.5"
                    >
                      {copiedId === pickaxe.sellerId ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy ID
                        </>
                      )}
                    </Button>
                    <Button
                      variant={isSold ? "secondary" : "outline"}
                      size="sm"
                      onClick={() => handleToggleSold(pickaxe.id)}
                      className={cn(
                        isSold && "bg-red-100 text-red-700 border-red-200 hover:bg-red-200"
                      )}
                    >
                      {isSold ? "Unsold" : "Mark Sold"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredPickaxes.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No pickaxes found matching your criteria</p>
        </div>
      )}
    </div>
  )
}
