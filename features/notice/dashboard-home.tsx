"use client"

import * as React from "react"
import { Megaphone, CalendarDays, Tag, ExternalLink, Info } from "lucide-react" 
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
import Link from "next/link"

export function DashboardHome() {
  const [selectedUpdate, setSelectedUpdate] = React.useState<UpdatePost | null>(null)

  return (
    <div className="space-y-6">
      <Card className="border-border/50 bg-secondary/20 shadow-none overflow-hidden">
        <CardHeader className="border-b pb-3">
          <div className="flex items-center gap-3">
            {/* 공지사항 느낌의 아이콘 포인트 */}
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              {/* 타이틀 크기 약간 키움 */}
              <CardTitle className="text-base font-bold text-foreground">
                업데이트 내역
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                띵타운의 최근 변화를 시간순으로 확인해요.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0"> {/* ScrollArea 여백 조정을 위해 p-0 */}
          <ScrollArea className="h-[300px]"> {/* 높이 약간 조절 */}
            <div className="flex flex-col">
              {updateHistory.map((u, index) => (
                <button
                  key={`history-${u.id}`}
                  type="button"
                  onClick={() => setSelectedUpdate(u)}
                  // bg-white 대신 bg-secondary/50 등을 사용하여 테마 대응
                  className={`w-full p-5 text-left transition-colors hover:bg-muted/50 ${
                    // 마지막 아이템이 아니면 하단 선 추가
                    index !== updateHistory.length - 1 ? 'border-b border-border' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        {/* 띵타운 포인트 컬러: 골드 뱃지 적용 */}
                        <Badge className="rounded-md bg-gold text-gold-foreground hover:bg-gold/90 font-mono text-[11px] px-1.5 py-0">
                          <CalendarDays className="w-3 h-3 mr-1 inline-block" />
                          {u.date}
                        </Badge>
                        <p className="truncate text-sm font-semibold text-foreground flex-1">
                          {u.title}
                        </p>
                      </div>
                      
                      <p className="line-clamp-1 text-xs text-muted-foreground pl-1">
                        {u.summary}
                      </p>
                      
                      {u.tags && u.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pl-1 pt-1">
                          {u.tags.slice(0, 3).map((t) => (
                            <Badge
                              key={`history-${u.id}-${t}`}
                              variant="secondary"
                              className="rounded bg-secondary text-secondary-foreground hover:bg-secondary text-[11px] px-1.5 py-0"
                            >
                              # {t}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* 다이얼로그 디자인 수정 */}
      <Dialog
        open={!!selectedUpdate}
        onOpenChange={(open) => {
          if (!open) setSelectedUpdate(null)
        }}
      >
        {/* 모서리 값을 rounded-xl로 맞춤, p-7로 여백 확대 */}
        <DialogContent className="max-w-xl rounded-xl border-border bg-card text-foreground p-7 gap-0">
          <DialogHeader className="pb-5 border-b border-border mb-5">
            <DialogTitle className="text-lg font-bold text-foreground">
              {selectedUpdate?.title ?? "업데이트 상세 내용"}
            </DialogTitle>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              {selectedUpdate?.date && (
                <Badge className="rounded-md bg-gold text-gold-foreground hover:bg-gold/90 font-mono">
                  <CalendarDays className="w-3.5 h-3.5 mr-1.5 inline-block" />
                  {selectedUpdate.date}
                </Badge>
              )}
              {(selectedUpdate?.tags ?? []).map((t) => (
                <Badge 
                  key={`dialog-${t}`} 
                  variant="secondary" 
                  className="rounded bg-secondary text-secondary-foreground hover:bg-secondary"
                >
                  <Tag className="w-3 h-3 mr-1 inline-block" />
                  {t}
                </Badge>
              ))}
            </div>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh] pr-4 -mr-4"> {/* 본문 스크롤 처리 */}
            <div className="space-y-6">
              {selectedUpdate?.summary && (
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  <p className="text-sm font-semibold text-foreground leading-relaxed">
                    {selectedUpdate.summary}
                  </p>
                </div>
              )}
              
              {selectedUpdate?.body && (
                <div className="whitespace-pre-wrap text-sm text-muted-foreground leading-relaxed pl-1">
                  {selectedUpdate.body}
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  )
}