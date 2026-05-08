'use client';

import { useState } from 'react';
import { Megaphone, Wrench, ChevronDown } from 'lucide-react';
import { NOTICES } from '@/lib/data/notice';

export function NoticeBoard({ 
  showOnlyUpdates = false, 
  limit = 3
}: { 
  showOnlyUpdates?: boolean;
  limit?: number;
}) {  const [expandedId, setExpandedId] = useState<string | null>(NOTICES[0].id);

  const toggleNotice = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const filteredNotices = (
    showOnlyUpdates ? NOTICES.filter((n) => n.type === 'update') : NOTICES
  ).slice(0, limit);

  return (
    <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
      {/* 헤더 영역 */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50">
        <h2 className="text-xl font-bold text-gray-900 dark:text-zinc-100 flex items-center gap-2">
          <Megaphone className="w-6 h-6 text-blue-500" />
          업데이트 및 공지
        </h2>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
          띵타운의 새로운 소식과 개발 일지를 확인하세요.
        </p>
      </div>

      {/* 리스트 영역 */}
      <div className="divide-y divide-gray-100 dark:divide-zinc-800">
        {filteredNotices.map((notice) => {
          const isExpanded = expandedId === notice.id;
          
          return (
            <div key={notice.id} className="flex flex-col">
              {/* 제목 버튼 (클릭 영역) */}
              <button
                onClick={() => toggleNotice(notice.id)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  {/* 태그 뱃지 */}
                  <span
                    className={`shrink-0 px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 ${
                      notice.type === 'notice'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
                        : 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400'
                    }`}
                  >
                    {notice.type === 'notice' ? (
                      <Megaphone className="w-3.5 h-3.5" />
                    ) : (
                      <Wrench className="w-3.5 h-3.5" />
                    )}
                    {notice.type === 'notice' ? '공지' : '업데이트'}
                  </span>
                  
                  {/* 제목 */}
                  <div className="flex flex-col">
                    <span className="text-base font-semibold text-gray-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {notice.title}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-zinc-500 mt-0.5">
                      {notice.date}
                    </span>
                  </div>
                </div>

                {/* 화살표 아이콘 */}
                <ChevronDown
                  className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* 내용 영역 (펼쳐짐) */}
              {isExpanded && (
                <div className="px-6 py-6 bg-gray-50/50 dark:bg-zinc-800/30 border-t border-gray-100 dark:border-zinc-800">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    {/* whitespace-pre-wrap을 사용하여 줄바꿈(\n)을 그대로 렌더링합니다. */}
                    <p className="whitespace-pre-wrap text-gray-700 dark:text-zinc-300 leading-relaxed text-[15px]">
                      {notice.content}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}