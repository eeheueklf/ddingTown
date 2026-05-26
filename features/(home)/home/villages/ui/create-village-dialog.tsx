"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/ui/dialog"
import { Button } from "@/shared/ui/button"
import { Switch } from "@/shared/ui/switch"
import { Plus, Loader2, Home } from "lucide-react"
import { useCreateVillage, useCurrentUserId } from "../hooks/use-villages"
import { toast } from "sonner"

export function CreateVillageDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [one_liner, setOneLiner] = useState("")
  const [description, setDescription] = useState("")
  const [is_recruiting, setIsRecruiting] = useState(true)
  const [discord_url, setDiscordUrl] = useState("")
  const userId = useCurrentUserId()
  const { mutateAsync, isPending } = useCreateVillage()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!userId) { toast.error("로그인이 필요합니다."); return }
    if (!name.trim()) { toast.error("마을 이름을 입력해주세요."); return }

    try {
      await mutateAsync({
        name: name.trim(),
        description: description.trim(),
        one_liner: one_liner.trim(),
        is_recruiting,
        discord_url: discord_url.trim(),
        userId,
      })
      toast.success("마을이 생성되었습니다.")
      setOpen(false)
      setName("")
      setOneLiner("")
      setDescription("")
      setIsRecruiting(true)
      setDiscordUrl("")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "마을 생성에 실패했습니다. (유저 비공개?)")
    }
  }

  if (!userId) return null

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold rounded-xl shadow-xs transition-all active:scale-[0.98]">
          <Plus className="w-3.5 h-3.5" />
          내 마을 등록하기
        </Button>
      </DialogTrigger>
      <DialogContent className="w-sm max-w-sm overflow-hidden p-6 gap-0 max-h-[85vh] flex flex-col">
        <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-emerald-400 to-teal-500" />

        <DialogHeader className="pb-4 border-b border-border/40 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base font-black">
            <Home className="w-4 h-4 text-emerald-500 shrink-0" />
            내 마을 등록하기
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4 overflow-y-auto flex-1 pr-1">
          {/* 마을 이름 */}
          <FieldGroup label="마을 이름" required counter={`${name.length}/20`}>
            <input
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-border/80 bg-muted/10 focus:bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 placeholder:text-muted-foreground/40 font-semibold"
              placeholder="마을 이름을 입력하세요"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
              autoFocus
            />
          </FieldGroup>

          {/* 한 줄 소개 */}
          <FieldGroup label="한 줄 소개" counter={`${one_liner.length}/50`}>
            <input
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-border/80 bg-muted/10 focus:bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 placeholder:text-muted-foreground/40"
              placeholder="마을을 한 줄로 소개해 보세요"
              value={one_liner}
              onChange={(e) => setOneLiner(e.target.value)}
              maxLength={50}
            />
          </FieldGroup>

          {/* 상세 소개 */}
          <FieldGroup label="상세 소개" counter={`${description.length}/100`}>
            <textarea
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-border/80 bg-muted/10 focus:bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 resize-none placeholder:text-muted-foreground/40 leading-relaxed"
              placeholder="마을에 대해 자세히 적어보세요 (선택)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              maxLength={100}
            />
          </FieldGroup>

          {/* 디스코드 초대 링크 */}
          <FieldGroup label="디스코드 초대 링크">
            <input
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-border/80 bg-muted/10 focus:bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 placeholder:text-muted-foreground/40"
              placeholder="https://discord.gg/..."
              value={discord_url}
              onChange={(e) => setDiscordUrl(e.target.value)}
            />
          </FieldGroup>

          {/* 모집 상태 */}
          <div className="flex items-center justify-between px-1">
            <div>
              <p className="text-[11px] font-bold text-muted-foreground/80 tracking-wider">모집 상태</p>
              <p className="text-[10px] text-muted-foreground/50 mt-0.5">
                {is_recruiting ? '🟢 현재 멤버를 모집 중입니다' : '🔴 모집을 마감했습니다'}
              </p>
            </div>
            <Switch
              checked={is_recruiting}
              onCheckedChange={setIsRecruiting}
            />
          </div>

          <div className="pt-2 pb-1">
            <Button
              type="submit"
              className="w-full h-11 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-105 active:scale-[0.98] text-white font-bold rounded-xl shadow-xs transition-all duration-200 border-0 flex items-center justify-center gap-1.5"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  마을 건설 중...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  마을 건설하기
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function FieldGroup({
  label,
  required,
  counter,
  children,
}: {
  label: string
  required?: boolean
  counter?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold text-muted-foreground/80 tracking-wider flex items-center gap-1">
          {label}
          {required && <span className="text-destructive font-mono">*</span>}
        </label>
        {counter && (
          <span className="text-[10px] text-muted-foreground/50 font-medium font-mono">{counter}</span>
        )}
      </div>
      {children}
    </div>
  )
}
