'use client';

import { ChevronDown, MapPin } from "lucide-react"
import { useState } from "react"
import { NEWFEATURES } from "@/lib/config/whats-new";
import Image from "next/image";

function getMonthKey(date: string) {
  return date.slice(0, 7);
}

function getMonthLabel(date: string) {
  const [year, month] = date.split(".");
  return `${year}년 ${parseInt(month)}월`;
}

export function WhatsNewTimeline() {
  const [showAllMonths, setShowAllMonths] = useState(false);

  // ③ 히어로를 포함한 월 그룹 구성 — 모든 항목을 월별로 묶고 첫 항목에만 isLatest 플래그
  const monthGroups: { key: string; label: string; entries: (typeof NEWFEATURES[number] & { isLatest?: boolean })[] }[] = [];
  NEWFEATURES.forEach((entry, i) => {
    const key = getMonthKey(entry.date);
    const group = monthGroups.find((g) => g.key === key);
    const item = i === 0 ? { ...entry, isLatest: true } : entry;
    if (group) {
      group.entries.push(item);
    } else {
      monthGroups.push({ key, label: getMonthLabel(entry.date), entries: [item] });
    }
  });

  const visibleGroups = showAllMonths ? monthGroups : monthGroups.slice(0, 1);
  const hasMore = monthGroups.length > 1 && !showAllMonths;

  return (
    <div className="max-w-4xl mx-auto w-full px-4 py-12 md:py-16">
      {/* 헤더 부분 개선 */}
      <div className="mb-12 text-center">
        <div className="inline-flex items-center gap-2 bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm mb-4">
          <MapPin className="w-4 h-4" />
          띵타운 소식
        </div>
        <h2 className="mb-4 font-extrabold text-4xl md:text-5xl text-foreground tracking-tight">
          새로운 기능 <span className="text-violet-500">업데이트!</span>
        </h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          띵타운의 최신 기능과 수정 사항들을 확인해보세요!
        </p>
      </div>

      {visibleGroups.map((group) => (
        <div key={group.key} className="mb-12">
          {/* 월별 헤더 추가 */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-4 h-4 rounded-full bg-violet-500"></div>
            <h3 className="text-2xl font-bold text-foreground">{group.label}</h3>
            <div className="flex-1 h-px bg-border"></div>
          </div>

          <div className="space-y-6">
            {group.entries.map((update, idx) => {
                return (
                  <div
                    key={idx}
                    className={`flex flex-col md:flex-row gap-6 bg-card rounded-3xl p-6 border border-border shadow-lg hover:shadow-xl transition-shadow ${update.isLatest ? 'border-2 border-violet-500' : ''}`}
                  >
                    {/* 이미지 영역 */}
                    <div className="w-full md:w-[280px] h-[180px] rounded-2xl shrink-0 overflow-hidden relative border">
                        {update.isLatest && (
                        <div className="absolute top-3 left-3 bg-violet-500 text-white text-xs font-bold px-3 py-1 rounded-full z-10 ">
                            LATEST
                        </div>
                        )}
                      <Image width={280} height={180} src={update.img} alt={update.title} className=" w-full h-full object-cover transition-transform duration-300 hover:scale-105"/>
                    </div>

                    {/* 콘텐츠 영역 */}
                    <div className="flex flex-col gap-2 min-w-0 flex-1">
                      <div className="flex items-center gap-3 flex-wrap">

                        <time className="text-sm font-medium text-muted-foreground">
                          {update.date}
                        </time>
                      </div>
                      
                      <h4 className="text-2xl font-extrabold text-foreground leading-tight tracking-tight mt-1">
                        {update.title}
                      </h4>

                      <p className="text-base text-foreground/70 leading-relaxed mt-1">
                        {update.description}
                      </p>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      ))}

      {/* 더 보기 버튼 개선 */}
      {hasMore && (
        <div className="mt-12 flex justify-center">
          <button
            onClick={() => setShowAllMonths(true)}
            className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-muted hover:bg-muted/80 text-foreground text-base font-semibold transition-colors shadow-sm"
          >
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
            과거 업데이트 소식 더 보기
          </button>
        </div>
      )}
    </div>
  );
}