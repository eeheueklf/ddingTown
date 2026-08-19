"use client"


import { cdn } from '@/lib/utils/cdn'
import { useState } from "react"
import {
  Search, Box,
  Database,
  Shell,
  Fish
} from "lucide-react"
import {
  RECIPES, SEAFOOD_TYPES, SEAFOOD_SLUG, SUB_MATERIALS, ITEM_METADATA, SUB_MATERIAL_SLUG,
  INTERMEDIATE_ITEMS,
  type Recipe, type SeafoodType, type SubMaterial, type IntermediateItem
} from "@/lib/data/fisher"

// --- 1. UI용 헬퍼 함수 및 상수 ---

const CATEGORY_MAP = {
  seafood: "어패류",
  sub: "부재료",
  intermediate: "중간 재료",
  final: "최종 가공품"
} as const;

// --- 2. 메인 컴포넌트 ---

export function SeafoodInfoClient() {
  const [activeTab, setActiveTab] = useState<keyof typeof CATEGORY_MAP>("final");

  // 검색 필터링 로직
  return (
    <div className="bg-background text-foreground space-y-8">
      {/* 상단 헤더 */}
      <section className="max-w-6xl mx-auto space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
              <Fish className="w-8 h-8 text-blue-500" />
              연금 제작 정보
            </h1>
            <p className="text-muted-foreground text-sm">
              
            </p>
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
            {RECIPES.map((recipe) => (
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
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {SUB_MATERIALS.map(sub => (
              <div key={sub} className="bg-card p-3 rounded-2xl border border-border flex flex-col items-center gap-2 text-center group hover:border-blue-400 transition-colors">
                <img
                  src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub]}.png`)}
                  alt={sub}
                  className="w-10 h-10 [image-rendering:pixelated] group-hover:scale-110 transition-transform"
                />
                <span className="text-[11px] font-bold leading-tight">{sub}</span>
              </div>
            ))}
          </div>
        )}
        
        {activeTab === "intermediate" && (
          <div className="space-y-10">
            {([1, 2, 3] as const).map(tier => {
              const tierItems = INTERMEDIATE_ITEMS.filter(item => item.tier === tier);
              const l1Items = tierItems.filter(item => item.ingredients.some(ing => ing.type === "seafood"));
              const l2Items = tierItems.filter(item => item.ingredients.some(ing => ing.type === "item"));
              const { stars, color } = {
                1: { stars: "★", color: "text-slate-400" },
                2: { stars: "★★", color: "text-blue-500" },
                3: { stars: "★★★", color: "text-amber-500" },
              }[tier];
              return (
                <section key={tier} className="space-y-4">
                  <h2 className={`text-base font-black flex items-center gap-2 ${color}`}>
                    <span>{stars}</span>
                    <span>{tier}성 중간 재료</span>
                  </h2>
                  <div className="space-y-4">
                    {l1Items.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-muted-foreground">▸ 1단계</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                          {l1Items.map(item => <IntermediateItemCard key={item.name} item={item} />)}
                        </div>
                      </div>
                    )}
                    {l2Items.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-muted-foreground">▸ 2단계</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                          {l2Items.map(item => <IntermediateItemCard key={item.name} item={item} />)}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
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
                src={cdn(`/img/fisher/t/${recipe.id}.png`)} 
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
                    src={cdn(`/img/fisher/seafood/${r.star}star_${SEAFOOD_SLUG[r.seafood]}.png`)}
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
            <div className="flex flex-wrap gap-2">
              {Object.entries(recipe.subs).map(([name, amount]) => (
                <div key={name} className="flex items-center gap-2 bg-muted/50 p-1.5 pr-3 rounded-lg border border-border">
                  <img
                    src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[name as SubMaterial]}.png`)}
                    className="w-6 h-6 [image-rendering:pixelated]"
                    alt={name}
                  />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold leading-none">{name}</span>
                    <span className="text-xs font-black text-blue-600">{amount}개</span>
                  </div>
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
        src={cdn(`/img/fisher/seafood/${star}star_${SEAFOOD_SLUG[type]}.png`)}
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

function IntermediateItemCard({ item }: { item: IntermediateItem }) {
  return (
    <div className="bg-card p-4 rounded-2xl border border-border space-y-3 hover:border-blue-300 transition-colors">
      <div className="flex items-center gap-3">
        <img
          src={cdn(`/img/fisher/intermediate/${item.id}.png`)}
          alt={item.name}
          className="w-10 h-10 [image-rendering:pixelated] shrink-0"
        />
        <div className="min-w-0">
          <p className="text-sm font-bold leading-tight">{item.name}</p>
          {item.produces > 1 && (
            <p className="text-[11px] text-blue-500 font-bold">× {item.produces}개 생산</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        {item.ingredients.map((ing, i) => {
          if (ing.type === "seafood") return (
            <div key={i} className="flex items-center gap-1.5 text-xs">
              <img src={cdn(`/img/fisher/seafood/${ing.star}star_${SEAFOOD_SLUG[ing.name]}.png`)} alt={ing.name} className="w-5 h-5 [image-rendering:pixelated]" />
              <span className="text-muted-foreground truncate">{ing.name} {ing.star}성</span>
              <span className="ml-auto font-bold text-blue-600 shrink-0">{ing.amount}개</span>
            </div>
          );
          if (ing.type === "sub") return (
            <div key={i} className="flex items-center gap-1.5 text-xs">
              <img src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[ing.name]}.png`)} alt={ing.name} className="w-5 h-5 [image-rendering:pixelated]" />
              <span className="text-muted-foreground truncate">{ing.name}</span>
              <span className="ml-auto font-bold shrink-0">{ing.amount}개</span>
            </div>
          );
          if (ing.type === "item") {
            const meta = ITEM_METADATA[ing.name];
            return (
              <div key={i} className="flex items-center gap-1.5 text-xs">
                {meta?.id && <img src={cdn(`/img/fisher/intermediate/${meta.id}.png`)} alt={ing.name} className="w-5 h-5 [image-rendering:pixelated]" />}
                <span className="text-muted-foreground truncate">{ing.name}</span>
                <span className="ml-auto font-bold text-violet-600 shrink-0">{ing.amount}개</span>
              </div>
            );
          }
          return null;
        })}
      </div>
    </div>
  )
}