"use client"

import { useState, useRef, useEffect } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { Search, X, Loader2, User } from "lucide-react"
import { MinecraftProfile } from "@/shared/components/minecraft-preview"
import { useUserSearch } from "@/features/(home)/profile/hooks/useUserSearch"

const JOB_LABEL: Record<string, string> = {
  miner: '채광',
  farmer: '재배',
  fisher: '해양',
  hunter: '사냥',
}

export function UserSearchModal() {
  const [open, setOpen] = useState(false)
  const { query, setQuery, results, isLoading } = useUserSearch()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      setQuery("")
    }
  }, [open, setQuery])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(v => !v)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleSelect = (userId: string) => {
    router.push(`/profile/${userId}`)
    setOpen(false)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-3 h-8 rounded-full border border-border/50 text-muted-foreground text-xs hover:text-foreground hover:border-border transition-all bg-secondary/40"
        aria-label="유저 검색"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="hidden lg:inline">유저 검색</span>
      </button>

      {open && typeof document !== 'undefined' && createPortal(
        <>
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4 pointer-events-none">
            <div className="relative w-full max-w-md bg-card border border-border/60 rounded-2xl shadow-2xl overflow-hidden pointer-events-auto">
              {/* 검색 입력 */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/40">
                <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="마인크래프트 ID 또는 닉네임 검색..."
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
                />
                {isLoading
                  ? <Loader2 className="w-4 h-4 text-muted-foreground animate-spin shrink-0" />
                  : query && (
                    <button onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  )
                }
              </div>

              {/* 결과 */}
              <div className="max-h-[320px] overflow-y-auto">
                {!query.trim() ? (
                  <div className="flex flex-col items-center gap-2 py-10 text-muted-foreground/50">
                    <User className="w-8 h-8" />
                    <p className="text-xs">유저를 검색해보세요</p>
                  </div>
                ) : results.length === 0 && !isLoading ? (
                  <div className="py-10 text-center text-xs text-muted-foreground/50">
                    검색 결과가 없어요
                  </div>
                ) : (
                  <ul className="p-2 space-y-0.5">
                    {results.map((user) => (
                      <li key={user.id}>
                        <button
                          onClick={() => handleSelect(user.id)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary/60 transition-colors text-left"
                        >
                          <MinecraftProfile
                            avatarId={user.minecraft_id ?? undefined}
                            className="w-10 h-10 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {user.nickname || user.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              @{user.minecraft_id || user.name}
                            </p>
                          </div>
                          {user.primary_job && (
                            <span className="text-[10px] font-bold text-muted-foreground bg-secondary/80 px-2 py-0.5 rounded-full shrink-0">
                              {JOB_LABEL[user.primary_job] ?? user.primary_job}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* 단축키 안내 */}
              <div className="px-4 py-2 border-t border-border/30 flex items-center gap-3 text-[10px] text-muted-foreground/40">
                <span><kbd className="font-mono">ESC</kbd> 닫기</span>
                <span><kbd className="font-mono">↵</kbd> 이동</span>
              </div>
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  )
}
