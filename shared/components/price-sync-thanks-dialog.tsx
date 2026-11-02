"use client"

import { useEffect, useState, type ReactNode } from "react"
import { Sparkles } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/ui/dialog"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"

const notices: ReactNode[] = [
  <>
    창작모드 <strong className="text-foreground">썸띵</strong>에서 공예품/요리 시세 데이터를 공유하는 API를 열어주셔서,
    시세를 자동으로 가져올 수 있게 되었습니다.
  </>,
  <>
    공예품은 <strong className="text-foreground">매일 오전 3시 1분</strong>부터, 요리는 <strong className="text-foreground">초기화되는 날</strong>(1·3·6·9·12·15·18·21·24·27·30일) 같은 시간에 <strong className="text-foreground">10분 간격</strong>으로 썸띵에서 가격을 불러와요.
  </>,
  <>
    <strong className="text-foreground">직접 입력 하는 방식도</strong> 지금 방식 그대로 할 수 있습니다!♥️
  </>,
  <>
    10회 이상 입력해주신 분들은 도움 주신 분들에 이름을 올려두었습니다!
    지금까지 시세를 입력해주신 모든 분들 정말 감사합니다!🙇🏻‍♀️
  </>,
]

export function PriceSyncThanksDialog() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEYS.PRICE_SYNC_THANKS_DISMISSED) !== "1") {
        setOpen(true)
      }
    } catch {}
  }, [])

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRICE_SYNC_THANKS_DISMISSED, "1")
    } catch {}
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : dismiss())}>
      <DialogContent className="sm:max-w-md bg-background border border-border rounded-2xl shadow-xl p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4 border-b border-border/50">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-black font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded shadow-sm">
              <Sparkles className="w-3 h-3" />
              NOTICE
            </span>
          </div>
          <DialogTitle className="text-base font-bold text-foreground">
            시세 관련 안내사항입니다
          </DialogTitle>
        </DialogHeader>

        <ul className="p-6 space-y-3 text-xs text-muted-foreground leading-relaxed">
          {notices.map((content, i) => (
            <li key={i} className="flex gap-2">
              <span className="shrink-0 text-amber-500" aria-hidden="true">•</span>
              <p>{content}</p>
            </li>
          ))}
        </ul>

        <div className="bg-muted/25 px-6 py-3.5 border-t border-border/40 flex items-center justify-end">
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors cursor-pointer"
          >
            확인
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
