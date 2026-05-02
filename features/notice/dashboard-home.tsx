"use client"

import * as React from "react"
import { CalendarDays, Wrench } from "lucide-react" 
import { Badge } from "@/features/not/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/features/not/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/features/not/ui/dialog"
import { ScrollArea } from "@/features/not/ui/scroll-area"
import { NOTICES, Notice } from '@/public/notice'

export function DashboardHome() {
  const [selectedUpdate, setSelectedUpdate] = React.useState<Notice | null>(null)
  const updatesOnly = NOTICES.filter(n => n.type === 'update');

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card className="shadow-none overflow-hidden border-gray-200 dark:border-zinc-800 rounded-2xl ">
        <CardHeader className="px-6 py-5 border-b border-gray-100 ">
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold text-gray-900 dark:text-zinc-100 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-green-500" />
              업데이트 내역
            </CardTitle>
            <p className="text-sm text-gray-500 dark:text-zinc-400">
              띵타운 마켓의 최신 업데이트 소식을 확인하세요.
            </p>
          </div>
        </CardHeader>
        
        <CardContent className="p-0"> 
          <ScrollArea className="h-[350px]">
            <div className="flex flex-col divide-y divide-gray-100 dark:divide-zinc-800">
              {updatesOnly.map((u) => (
                <button
                  key={`history-${u.id}`}
                  type="button"
                  onClick={() => setSelectedUpdate(u)}
                  className="group w-full px-6 py-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-zinc-800/50"
                >
                  <div className="flex items-center gap-4">
                    {/* 업데이트 전용 뱃지로 고정 */}
                    <span className="shrink-0 px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400">
                      <Wrench className="w-3.5 h-3.5" />
                      업데이트
                    </span>
                    <div className="flex flex-col">
                      <span className="text-base font-semibold text-gray-900 dark:text-zinc-100 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                        {u.title}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-zinc-500 mt-0.5">
                        {u.date}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Dialog
        open={!!selectedUpdate}
        onOpenChange={(open) => {
          if (!open) setSelectedUpdate(null)
        }}
      >
        <DialogContent className="max-w-2xl rounded-2xl border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-foreground p-0 gap-0 overflow-hidden shadow-2xl">
          <DialogHeader className="px-7 py-6 border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                {/* 모달 내부 업데이트 뱃지도 고정 */}
                <span className="px-2.5 py-1 text-xs font-semibold rounded-md flex items-center w-fit gap-1.5 bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400">
                  <Wrench className="w-3.5 h-3.5" />
                  업데이트
                </span>
                <Badge variant="outline" className="rounded-md font-mono text-gray-500 dark:text-zinc-400 border-gray-200 dark:border-zinc-700 bg-transparent">
                  <CalendarDays className="w-3.5 h-3.5 mr-1.5 inline-block" />
                  {selectedUpdate?.date}
                </Badge>
              </div>
              <DialogTitle className="text-xl font-bold text-gray-900 dark:text-zinc-100 leading-snug">
                {selectedUpdate?.title ?? "상세 내용"}
              </DialogTitle>
            </div>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh]">
            <div className="p-7">
              {selectedUpdate?.content && (
                <div className="whitespace-pre-wrap text-[15px] text-gray-700 dark:text-zinc-300 leading-relaxed">
                  {selectedUpdate.content}
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  )
}