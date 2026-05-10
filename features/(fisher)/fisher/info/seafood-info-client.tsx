"use client"

import { useState } from "react"
import { 
  Search, Info, ChevronRight, Layers, Box, Droplets, 
  ArrowRight, Database, ExternalLink, 
  Shell
} from "lucide-react"
import { 
  RECIPES, SEAFOOD_TYPES, SEAFOOD_SLUG, SUB_MATERIALS, 
  type Recipe, type SeafoodType, type SubMaterial 
} from "@/lib/data/fisher"

// --- 1. UI용 헬퍼 함수 및 상수 ---

const CATEGORY_MAP = {
  seafood: "기초 어패류",
  sub: "기타 부재료",
  intermediate: "중간 제작 아이템",
  final: "최종 가공품"
} as const;

// --- 2. 메인 컴포넌트 ---

export function SeafoodInfoClient() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<keyof typeof CATEGORY_MAP>("final");

  // 검색 필터링 로직
  const filteredRecipes = RECIPES.filter(r => 
    r.name.includes(searchTerm) || r.id.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 space-y-8">
      {/* 상단 헤더 */}
      <section className="max-w-6xl mx-auto space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
              <Database className="w-8 h-8 text-blue-500" />
              어패류 제작 백과사전
            </h1>
            <p className="text-muted-foreground text-sm">
              기초 재료부터 최종 가공품까지 모든 조합법과 상세 수치를 확인하세요.
            </p>
          </div>
          
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text"
              placeholder="아이템 이름으로 검색..."
              className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* 카테고리 탭 */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {(Object.entries(CATEGORY_MAP) as [keyof typeof CATEGORY_MAP, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === key 
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" 
                : "bg-card border border-border text-muted-foreground hover:border-blue-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <main className="max-w-6xl mx-auto">
        {/* 1. 최종 가공품 섹션 (Pre-computed 데이터 활용) */}
        {activeTab === "final" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredRecipes.map((recipe) => (
              <FinalItemCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}

        {/* 2. 기초 어패류 섹션 */}
        {activeTab === "seafood" && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[1, 2, 3].map(star => (
              SEAFOOD_TYPES.map(type => (
                <BaseSeafoodCard key={`${type}${star}`} type={type} star={star as any} />
              ))
            ))}
          </div>
        )}

        {/* 3. 기타 부재료 섹션 */}
        {activeTab === "sub" && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {SUB_MATERIALS.map(sub => (
              <div key={sub} className="bg-card p-4 rounded-2xl border border-border flex flex-col items-center gap-2 text-center">
                <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center font-bold text-muted-foreground">
                  {sub[0]}
                </div>
                <span className="text-xs font-bold">{sub}</span>
              </div>
            ))}
          </div>
        )}
        
        {/* 중간 재료 섹션 - MASTER_DATA 구조를 보여줄 수 있는 시각화 필요 */}
        {activeTab === "intermediate" && (
          <div className="text-center py-20 bg-card border border-dashed border-border rounded-3xl">
            <Layers className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground">중간 단계 아이템의 상세 조합 트리 뷰는 준비 중입니다.</p>
          </div>
        )}
      </main>
    </div>
  )
}

// --- 3. 하위 UI 컴포넌트 ---

function FinalItemCard({ recipe }: { recipe: Recipe }) {
  return (
    <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all group">
      <div className="p-6 space-y-6">
        {/* 아이템 헤더 */}
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity" />
              <img 
                src={`/img/fisher/t/${recipe.id}.png`} 
                alt={recipe.name} 
                className="relative w-16 h-16 [image-rendering:pixelated] object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                  recipe.tier === 0 ? "bg-purple-100 text-purple-600" :
                  recipe.tier === 3 ? "bg-amber-100 text-amber-600" :
                  recipe.tier === 2 ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-600"
                }`}>
                  TIER {recipe.tier}
                </span>
                <span className="text-xs font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md">
                  {recipe.baseValue.toLocaleString()} G
                </span>
              </div>
              <h3 className="text-xl font-black mt-1">{recipe.name}</h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* 총 해산물 요구량 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
              <Shell className="w-3 h-3" /> 총 어패류 필요량
            </h4>
            <div className="flex flex-wrap gap-2">
              {recipe.req.map((r, i) => (
                <div key={i} className="flex items-center gap-2 bg-muted/50 p-1.5 pr-3 rounded-lg border border-border">
                  <img 
                    src={`/img/fisher/seafood/${r.star}star_${SEAFOOD_SLUG[r.seafood]}.png`}
                    className="w-6 h-6 [image-rendering:pixelated]"
                    alt={r.seafood}
                  />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold leading-none">{r.seafood}</span>
                    <span className="text-xs font-black text-blue-600">{r.amount}개</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 총 부재료 요구량 */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
              <Box className="w-3 h-3" /> 총 부재료 필요량
            </h4>
            <div className="grid grid-cols-1 gap-1">
              {Object.entries(recipe.subs).map(([name, amount]) => (
                <div key={name} className="flex justify-between items-center text-xs p-1.5 bg-muted/30 rounded-md">
                  <span className="text-muted-foreground">{name}</span>
                  <span className="font-bold">{amount}개</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function BaseSeafoodCard({ type, star }: { type: SeafoodType, star: 1 | 2 | 3 }) {
  const stars = "★".repeat(star);
  const color = star === 3 ? "text-amber-500" : star === 2 ? "text-blue-500" : "text-slate-400";

  return (
    <div className="bg-card p-4 rounded-2xl border border-border flex flex-col items-center gap-2 group hover:border-blue-400 transition-colors">
      <img 
        src={`/img/fisher/seafood/${star}star_${SEAFOOD_SLUG[type]}.png`}
        className="w-10 h-10 [image-rendering:pixelated] group-hover:scale-110 transition-transform"
        alt={type}
      />
      <div className="text-center">
        <p className={`text-[10px] font-black leading-none mb-1 ${color}`}>{stars}</p>
        <p className="text-sm font-bold">{type}</p>
      </div>
    </div>
  )
}