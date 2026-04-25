"use client"

import * as React from "react"
import { Badge } from "@/features/not/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/features/not/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/features/not/ui/dialog"
import { ScrollArea } from "@/features/not/ui/scroll-area"
import { UpdatePost, updateHistory } from "@/types/updateLogs"

export function DashboardHome() {
  const [selectedUpdate, setSelectedUpdate] = React.useState<UpdatePost | null>(null)

  return (
    <div className="space-y-6">
      {/* 카드 배경과 테두리를 테마 변수에 맞게 설정 */}
      <Card className="rounded-xl border border-border bg-secondary/20 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-foreground">업데이트 내역</CardTitle>
          <p className="text-xs text-muted-foreground">최근 기록을 시간순으로 확인해요.</p>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[260px] pr-3">
            <div className="flex flex-col gap-3">
              {updateHistory.map((u) => (
                <button
                  key={`history-${u.id}`}
                  type="button"
                  onClick={() => setSelectedUpdate(u)}
                  // bg-white 대신 bg-secondary/50 등을 사용하여 테마 대응
                  className="w-full rounded-lg bg-secondary/40 p-4 text-left transition-colors hover:bg-secondary/80"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{u.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{u.summary}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {/* 날짜 배지는 강조를 위해 primary 컬러 활용 가능 */}
                        <Badge className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90">
                          {u.date}
                        </Badge>
                        {(u.tags ?? []).slice(0, 2).map((t) => (
                          <Badge
                            key={`history-${u.id}-${t}`}
                            variant="secondary"
                            className="rounded-2xl bg-muted text-muted-foreground hover:bg-muted"
                          >
                            {t}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <Badge variant="outline" className="rounded-2xl border-border text-muted-foreground">
                        자세히
                      </Badge>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* 다이얼로그 배경 및 텍스트 컬러 대응 */}
      <Dialog
        open={!!selectedUpdate}
        onOpenChange={(open) => {
          if (!open) setSelectedUpdate(null)
        }}
      >
        <DialogContent className="max-w-xl rounded-3xl border-border bg-card text-foreground">
          <DialogHeader>
            <DialogTitle className="text-base text-foreground">
              {selectedUpdate?.title ?? "업데이트"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {selectedUpdate?.date ? (
                <Badge className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90">
                  {selectedUpdate.date}
                </Badge>
              ) : null}
              {(selectedUpdate?.tags ?? []).map((t) => (
                <Badge 
                  key={`dialog-${t}`} 
                  variant="secondary" 
                  className="rounded-2xl bg-secondary text-secondary-foreground"
                >
                  {t}
                </Badge>
              ))}
            </div>
            <div className="space-y-2">
              {selectedUpdate?.summary ? (
                <p className="text-sm font-medium text-foreground">{selectedUpdate.summary}</p>
              ) : null}
              {selectedUpdate?.body ? (
                <div className="whitespace-pre-wrap text-sm text-muted-foreground leading-relaxed">
                  {selectedUpdate.body}
                </div>
              ) : null}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}