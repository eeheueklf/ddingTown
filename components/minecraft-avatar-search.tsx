// components/shared/minecraft-avatar-search.tsx
"use client"

import { useState } from "react"
import { Search, Users } from "lucide-react"
import { Input } from "@/features/not/ui/input" // shadcn/ui input 사용 가정
import { cn } from "@/lib/utils"

export function MinecraftAvatarSearch() {
  const [nickname, setNickname] = useState("")
  // 입력이 완료되거나 검색 버튼을 눌렀을 때 이미지를 갱신하기 위한 상태
  const [searchTarget, setSearchTarget] = useState("Steve") // 기본값은 스티브

  // Crafatar API URL 생성 함수
  const getAvatarUrl = (name: string) => {
    // size는 패딩을 고려해 96px, default=MHF_Steve는 유저를 못 찾았을 때 기본값
    return `https://minotar.net/avatar/${name}/96`
  }

  const handleSearch = () => {
    if (nickname.trim()) {
      // 입력된 닉네임으로 검색 타겟을 변경하여 이미지를 리렌더링
      setSearchTarget(nickname.trim())
    }
  }

  // 엔터키 지원
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="flex flex-col gap-4 p-4 border border-border/50 rounded-2xl bg-secondary/20 max-w-sm">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground">광부 스킨 검색</h3>
          <p className="text-xs text-muted-foreground">마크 닉네임을 입력해서 얼굴을 확인하세요.</p>
        </div>
      </div>

      <div className="flex items-center gap-4 border border-border/50 rounded-xl bg-background p-3">
        {/* 아바타 표시 영역 */}
        <div className="size-16 rounded-xl overflow-hidden border-2 border-primary/20 bg-muted shrink-0 flex items-center justify-center">
          <img 
            src={getAvatarUrl(searchTarget)} 
            alt={`${searchTarget}'s Minecraft skin`}
            className="size-full object-cover [image-rendering:pixelated]" // pixelated는 마크 특유의 도트느낌 유지
            loading="lazy"
          />
        </div>

        {/* 입력 및 검색 영역 */}
        <div className="flex-1 flex flex-col gap-2">
          <div className="relative">
            <Input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="닉네임 입력 (예: Hirilog)"
              className="h-9 px-3 rounded-lg text-sm bg-secondary/50"
            />
          </div>
          <button
            onClick={handleSearch}
            className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            얼굴 불러오기
          </button>
        </div>
      </div>
      
      {searchTarget && searchTarget !== "Steve" && (
          <p className="text-[11px] text-center text-muted-foreground mt-1">
              현재 <span className="font-bold text-foreground">{searchTarget}</span> 님의 스킨을 보고 있습니다.
          </p>
      )}
    </div>
  )
}