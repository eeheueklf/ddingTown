'use client';

import { useState } from 'react';
import { Megaphone, Wrench, ChevronDown } from 'lucide-react';
import { NOTICES } from '@/lib/data/notice';

const ITEMS_PER_PAGE = 5;

export function WhatsNewTimeline() {
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const visibleNotices = NOTICES.slice(0, visibleCount);
  const hasMore = visibleCount < NOTICES.length;

  return (
    <div className="max-w-3xl mx-auto w-full">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-foreground mb-3">공지사항</h1>
        <p className="text-muted-foreground text-lg">
          띵타운 업데이트 내역을 확인하세요
        </p>
      </div>

      <div className="relative">
        <div className="absolute left-[7.5rem] top-0 bottom-0 w-px bg-border/50 hidden sm:block" />

        <div className="space-y-10">
          {visibleNotices.map((notice) => (
            <div key={notice.id} className="flex flex-col sm:flex-row gap-3 sm:gap-0">
              <div className="sm:w-28 shrink-0 sm:text-right sm:pr-6 pt-0.5">
                <time className="text-sm text-muted-foreground font-medium">{notice.date}</time>
              </div>

              <div className="hidden sm:flex items-start justify-center w-6 shrink-0 relative z-10">
                <div
                  className={`w-3 h-3 rounded-full mt-1 ring-2 ring-background ${
                    notice.type === 'notice' ? 'bg-blue-500' : 'bg-green-500'
                  }`}
                />
              </div>

              <div className="flex-1 sm:pl-6 pb-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full mb-2 ${
                    notice.type === 'notice'
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
                      : 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400'
                  }`}
                >
                  {notice.type === 'notice' ? (
                    <Megaphone className="w-3 h-3" />
                  ) : (
                    <Wrench className="w-3 h-3" />
                  )}
                  {notice.type === 'notice' ? '공지' : '업데이트'}
                </span>

                <h2 className="text-lg font-semibold text-foreground mb-2">{notice.title}</h2>

                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {notice.content.trim()}
                </p>
              </div>
            </div>
          ))}
        </div>

        {hasMore && (
          <div className="mt-10 flex justify-center sm:pl-34">
            <button
              onClick={() => setVisibleCount((v) => v + ITEMS_PER_PAGE)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-border/60 text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors"
            >
              <ChevronDown className="w-4 h-4" />
              더 보기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
