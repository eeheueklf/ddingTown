'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Send, X, Calendar, MessageSquare, BadgeCheck, Camera, Pickaxe, Wheat, Fish, Sword, Trash2, Crown, Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import { MinecraftBody, MinecraftProfile, MinecraftProfileMini } from '@/shared/components/minecraft-preview';
import VerificationDialog from './verificationDialog';
import { useRankBoard } from '../hooks/useRankBoard';
import { RankBoardEntry } from '../service/verificationService';
import { toast } from 'sonner';
const ITEM_TYPE_ICON: Record<string, React.ReactNode> = {
  pickaxe: <Pickaxe className="w-3.5 h-3.5" />,
  hoe: <Wheat className="w-3.5 h-3.5" />,
  stick: <Fish className="w-3.5 h-3.5" />,
  sword: <Sword className="w-3.5 h-3.5" />,
};

const ITEM_TYPE_THEME: Record<string, string> = {
  pickaxe: 'bg-[#F8F4F1] text-[#795548]',
  stick: 'bg-blue-100 text-blue-600 border-blue-200',
  sword: 'bg-red-100 text-red-600 border-red-200',
  hoe: 'bg-emerald-100 text-emerald-600 border-emerald-200',
};

const ITEM_TYPE_ICON_COLOR: Record<string, string> = {
  pickaxe: 'text-amber-400',
  stick: 'text-blue-400',
  sword: 'text-red-400',
  hoe: 'text-emerald-400',
};

const ITEM_TYPE_NAME: Record<string, string> = {
  pickaxe: '곡괭이',
  hoe: '괭이',
  stick: '낚싯대',
  sword: '대검',
};

const FILTER_TABS = [
  { key: 'all', label: '전체', icon: null },
  { key: 'pickaxe', label: '곡괭이', icon: <Pickaxe className="w-3.5 h-3.5" /> },
  { key: 'hoe', label: '괭이', icon: <Wheat className="w-3.5 h-3.5" /> },
  { key: 'stick', label: '낚싯대', icon: <Fish className="w-3.5 h-3.5" /> },
  { key: 'sword', label: '대검', icon: <Sword className="w-3.5 h-3.5" /> },
] as const;

type FilterKey = (typeof FILTER_TABS)[number]['key'];


function SceneCharacter({ owner, onSelect, displayDate }: { owner: RankBoardEntry; onSelect: (o: RankBoardEntry) => void; displayDate?: string }) {
  const iconColor = ITEM_TYPE_ICON_COLOR[owner.itemType] ?? 'text-amber-400';

  return (
    <button
      onClick={() => onSelect(owner)}
      className="flex flex-col items-center group shrink-0 focus:outline-none px-7"
    >
      <span className={`text-xs mb-2 ${iconColor} opacity-40 group-hover:opacity-70 transition-opacity`}>
        {ITEM_TYPE_ICON[owner.itemType]}
      </span>
      <div className="relative w-[84px] h-[144px] transition-transform duration-300 group-hover:-translate-y-3">
        <MinecraftBody
          avatarId={owner.minecraftUuid ?? owner.minecraftUsername}
          className="w-full h-full rounded-none border-0"
        />
      </div>
      <div className="w-9 h-[3px] bg-black/60 blur-[3px] rounded-full mt-0.5 mb-2.5 transition-all duration-300 group-hover:w-12 group-hover:opacity-50" />
      <span className="text-[13px] font-semibold text-violet-900/70 dark:text-violet-200/60 group-hover:text-violet-900 dark:group-hover:text-violet-100/90 transition-colors truncate max-w-[110px] text-center leading-tight">
        {owner.nickname || owner.minecraftUsername}
      </span>
      <span className="text-[11px] text-violet-700/50 dark:text-violet-500/40 group-hover:text-violet-700/80 dark:group-hover:text-violet-500/60 transition-colors mt-0.5">
        {(displayDate ?? owner.date).replace(/^(202\d)\.\s*/, '')}
      </span>
    </button>
  );
}

function getTier(level: number) {
  if (level >= 15) return {
    color: 'text-rose-500',
    rowBg: 'bg-rose-500/[0.04]',
    border: 'border-l-rose-500',
    gradient: 'from-rose-400 to-rose-600',
    icon: <Crown className="w-3.5 h-3.5 text-rose-400" />,
  };
  if (level >= 13) return {
    color: 'text-amber-500',
    rowBg: 'bg-amber-500/[0.04]',
    border: 'border-l-amber-400',
    gradient: 'from-amber-400 to-amber-600',
    icon: <Trophy className="w-3.5 h-3.5 text-amber-400" />,
  };
  if (level >= 10) return {
    color: 'text-purple-500',
    rowBg: 'bg-purple-500/[0.03]',
    border: 'border-l-purple-500',
    gradient: 'from-purple-400 to-purple-600',
    icon: null,
  };
  if (level >= 7) return {
    color: 'text-sky-500',
    rowBg: '',
    border: 'border-l-sky-400',
    gradient: 'from-sky-400 to-sky-500',
    icon: null,
  };
  if (level >= 4) return {
    color: 'text-emerald-500',
    rowBg: '',
    border: 'border-l-emerald-400',
    gradient: 'from-emerald-400 to-emerald-500',
    icon: null,
  };
  return {
    color: 'text-zinc-400',
    rowBg: '',
    border: 'border-l-zinc-200 dark:border-l-zinc-700',
    gradient: '',
    icon: null,
  };
}

export default function RankBoard() {
  const { rankData, selectedUser, setSelectedUser,
    newComment, setNewComment, isSubmitting,
    currentUserId, handleCommentSubmit, handleCommentDelete, refetch
  } = useRankBoard();
  const [zoomedImageUrl, setZoomedImageUrl] = React.useState<string | null>(null);
  const [selectedType, setSelectedType] = React.useState<FilterKey>('all');

  // 고대 대장간 아카이브 실시간 통계 계산
  const allOwners = React.useMemo(() => {
    return rankData.flatMap((r) => r.owners);
  }, [rankData]);

  const first15ByKey = React.useMemo(() => {
    const map = new Map<string, { iso: string; date: string }>();
    for (const o of allOwners) {
      if (o.level < 15) continue;
      const key = `${o.profileId}:${o.itemType}`;
      const prev = map.get(key);
      if (!prev || o.createdAtIso < prev.iso) {
        map.set(key, { iso: o.createdAtIso, date: o.date });
      }
    }
    return map;
  }, [allOwners]);

  const totalBlacksmiths = React.useMemo(() => {
    const usernames = new Set(allOwners.map((o) => o.minecraftUsername));
    return usernames.size;
  }, [allOwners]);

  const toolCounts = React.useMemo(() => {
    const counts = { pickaxe: 0, hoe: 0, stick: 0, sword: 0 };
    allOwners.forEach((o) => {
      if (o.itemType in counts) {
        counts[o.itemType as keyof typeof counts]++;
      }
    });
    return counts;
  }, [allOwners]);

  const toolMaxLevels = React.useMemo(() => {
    const maxLevels = { pickaxe: 0, hoe: 0, stick: 0, sword: 0 };
    allOwners.forEach((o) => {
      if (o.itemType in maxLevels) {
        if (o.level > maxLevels[o.itemType as keyof typeof maxLevels]) {
          maxLevels[o.itemType as keyof typeof maxLevels] = o.level;
        }
      }
    });
    return maxLevels;
  }, [allOwners]);

  const mostCommonLevel = React.useMemo(() => {
    if (allOwners.length === 0) return { level: 0, count: 0 };
    const counts: Record<number, number> = {};
    allOwners.forEach((o) => {
      counts[o.level] = (counts[o.level] || 0) + 1;
    });
    let maxLevel = 0;
    let maxCount = 0;
    Object.entries(counts).forEach(([lvlStr, cnt]) => {
      const lvl = Number(lvlStr);
      if (cnt > maxCount || (cnt === maxCount && lvl > maxLevel)) {
        maxCount = cnt;
        maxLevel = lvl;
      }
    });
    return { level: maxLevel, count: maxCount };
  }, [allOwners]);

  const userHistory = React.useMemo(() => {
    if (!selectedUser) return [];
    const allOwners = rankData.flatMap((r) => r.owners);
    return allOwners
      .filter((o) => o.minecraftUsername === selectedUser.minecraftUsername)
      .sort((a, b) => (a.createdAtIso < b.createdAtIso ? -1 : a.createdAtIso > b.createdAtIso ? 1 : 0));
  }, [selectedUser, rankData]);

  const [showAllHistory, setShowAllHistory] = React.useState(false);
  const [heroViewMode, setHeroViewMode] = React.useState<'scene' | 'grid'>('grid');
  const sceneScrollRef = React.useRef<HTMLDivElement>(null);
  const scroll = (dir: 'left' | 'right') => {
    const container = sceneScrollRef.current;
    if (!container) return;
    const item = container.querySelector('button') as HTMLElement | null;
    const itemWidth = item ? item.offsetWidth : 140;
    container.scrollBy({ left: dir === 'left' ? -(itemWidth * 5) : itemWidth * 5, behavior: 'smooth' });
  };

  const filteredRankData = React.useMemo(() => {
    // 도구 필터
    const typeFiltered = rankData.map((rank) => ({
      ...rank,
      owners: selectedType === 'all' ? rank.owners : rank.owners.filter((o) => o.itemType === selectedType),
    }));

    if (showAllHistory) return typeFiltered;

    // 최고강화만: 유저+도구 조합별 최고 레벨만 표시
    const bestLevel = new Map<string, number>();
    allOwners.forEach((o) => {
      const key = `${o.minecraftUsername}:${o.itemType}`;
      if ((bestLevel.get(key) ?? -1) < o.level) bestLevel.set(key, o.level);
    });

    return typeFiltered.map((rank) => {
      const seen = new Set<string>();
      return {
        ...rank,
        owners: rank.owners.filter((o) => {
          const key = `${o.minecraftUsername}:${o.itemType}`;
          if (bestLevel.get(key) !== rank.level || seen.has(key)) return false;
          seen.add(key);
          return true;
        }),
      };
    });
  }, [rankData, selectedType, allOwners, showAllHistory]);

  const heroOwners = React.useMemo(() => {
    const owners = filteredRankData
      .filter((r) => r.level >= 15)
      .flatMap((r) => r.owners);
    return [...owners].sort((a, b) => {
      const ai = first15ByKey.get(`${a.profileId}:${a.itemType}`)?.iso ?? a.createdAtIso;
      const bi = first15ByKey.get(`${b.profileId}:${b.itemType}`)?.iso ?? b.createdAtIso;
      return ai < bi ? 1 : ai > bi ? -1 : 0;
    });
  }, [filteredRankData, first15ByKey]);

  const regularRankData = React.useMemo(() => {
    return filteredRankData.filter((r) => r.level < 15);
  }, [filteredRankData]);

  return (
    <div className="space-y-4">
      {/* 고대 대장간 아카이브 (Ancient Forge Archives) */}
      {/* <div className="bg-card border border-border rounded-2xl shadow-sm p-6 text-foreground">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-5">
            <div className="flex items-center gap-3">
              <Crown className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-foreground">
                  명예의 전당
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-5 shrink-0">
              <div>
                <span className="text-[10px] text-muted-foreground block">유저</span>
                <span className="text-lg font-black text-foreground font-mono">{totalBlacksmiths}명</span>
              </div>
              <div className="h-6 w-px bg-border" />
              <div>
                <span className="text-[10px] text-muted-foreground block">등재 장비</span>
                <span className="text-lg font-black text-foreground font-mono">{allOwners.length}개</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {([
              { key: 'pickaxe', label: '곡괭이', icon: <Pickaxe className="w-3.5 h-3.5" />, color: 'text-[#795548]' },
              { key: 'hoe', label: '괭이', icon: <Wheat className="w-3.5 h-3.5" />, color: 'text-emerald-500' },
              { key: 'stick', label: '낚싯대', icon: <Fish className="w-3.5 h-3.5" />, color: 'text-blue-500' },
              { key: 'sword', label: '대검', icon: <Sword className="w-3.5 h-3.5" />, color: 'text-red-500' },
            ] as const).map(({ key, label, icon, color }) => (
              <div key={key} className="flex flex-col gap-2 px-4 py-3 rounded-xl bg-muted/60">
                <div className={`flex items-center gap-1.5 text-xs font-semibold ${color}`}>
                  {icon}
                  {label}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-black text-foreground">{toolCounts[key]}명</span>
                  <span className="text-[11px] text-primary font-mono">최고 +{toolMaxLevels[key]}</span>
                </div>
              </div>
            ))}
          </div>
          {mostCommonLevel.count > 0 && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground px-0.5">
              <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                <span className="font-bold text-foreground font-mono">+{mostCommonLevel.level}강</span>이 가장 많이 등재된 구간이에요.
              </span>
            </p>
          )}
        </div>
      </div> */}

      {/* 도구 필터 탭 */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedType(tab.key)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${selectedType === tab.key
                ? 'bg-foreground text-background border-foreground'
                : 'bg-card text-muted-foreground border-border/50 hover:border-border hover:text-foreground'
                }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowAllHistory(v => !v)}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all shrink-0 ${showAllHistory
            ? 'bg-foreground text-background border-foreground'
            : 'bg-card text-muted-foreground border-border/50 hover:border-border hover:text-foreground'
            }`}
        >
          {showAllHistory ? '이전 내역 숨기기' : '이전 내역 보기'}
        </button>
      </div>

      {/* 15강 종결 씬 */}
      {heroOwners.length > 0 && (
        <div
          className="relative rounded-2xl overflow-hidden bg-violet-100 dark:bg-[#0e0c1f]"
          style={{ border: '1px solid rgba(139,92,246,0.15)' }}
        >
          {/* 바닥 광원 */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_40%_at_50%_100%,rgba(139,92,246,0.08),transparent)] pointer-events-none" />

          {/* 좌우 페이드 + 화살표 (씬 모드에서만) */}
          {heroViewMode === 'scene' && (
            <>
              <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-violet-50 dark:from-[#080610] to-transparent z-10 flex items-center justify-start pl-2">
                <button onClick={() => scroll('left')} className="w-7 h-7 rounded-full bg-black/40 border border-violet-500/20 flex items-center justify-center text-violet-400/60 hover:text-violet-300 hover:bg-black/60 transition-all">
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
              <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-violet-50 dark:from-[#080610] to-transparent z-10 flex items-center justify-end pr-2">
                <button onClick={() => scroll('right')} className="w-7 h-7 rounded-full bg-black/40 border border-violet-500/20 flex items-center justify-center text-violet-400/60 hover:text-violet-300 hover:bg-black/60 transition-all">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}

          {/* 헤더 + 모드 토글 */}
          <div className="relative z-20 pt-3 pb-1 flex items-center justify-center gap-2">
            <Crown className="w-3.5 h-3.5 text-violet-500/60" />
            <div className="absolute right-3 top-3 flex rounded-full bg-violet-500/10 dark:bg-violet-500/15 p-0.5 border border-violet-500/20">
              <button
                onClick={() => setHeroViewMode('scene')}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-colors ${heroViewMode === 'scene' ? 'bg-violet-500 text-white' : 'text-violet-700/60 dark:text-violet-300/60 hover:text-violet-800 dark:hover:text-violet-200'}`}
              >
                목록
              </button>
              <button
                onClick={() => setHeroViewMode('grid')}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-colors ${heroViewMode === 'grid' ? 'bg-violet-500 text-white' : 'text-violet-700/60 dark:text-violet-300/60 hover:text-violet-800 dark:hover:text-violet-200'}`}
              >
                그리드
              </button>
            </div>
          </div>

          {heroViewMode === 'scene' ? (
            <>
              {/* 바닥선 */}
              <div className="absolute bottom-[58px] inset-x-0 h-px bg-gradient-to-r from-transparent via-violet-500/15 to-transparent" />

              {/* 스크롤 씬 */}
              <div ref={sceneScrollRef} className="overflow-x-auto py-3 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
                <div className="flex w-fit px-4">
                  {heroOwners.map((owner) => (
                    <SceneCharacter
                      key={owner.id}
                      owner={owner}
                      onSelect={setSelectedUser}
                      displayDate={first15ByKey.get(`${owner.profileId}:${owner.itemType}`)?.date}
                    />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="relative z-10 px-4 pt-2 pb-3">
              <div className="flex flex-wrap gap-x-3 gap-y-3 justify-center">
                {heroOwners.map((owner) => {
                  const iconColor = ITEM_TYPE_ICON_COLOR[owner.itemType] ?? 'text-amber-400';
                  const displayDate = first15ByKey.get(`${owner.profileId}:${owner.itemType}`)?.date ?? owner.date;
                  return (
                    <button
                      key={owner.id}
                      onClick={() => setSelectedUser(owner)}
                      className="group flex flex-col items-center w-14 focus:outline-none"
                      title={`${owner.nickname || owner.minecraftUsername} · ${displayDate}`}
                    >
                      <div className="relative">
                        <MinecraftProfileMini
                          avatarId={owner.minecraftUuid ?? owner.minecraftUsername}
                          className="w-12 h-12 rounded-md border-violet-500/20 group-hover:border-violet-500/60 transition-colors"
                        />
                        <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-violet-100 dark:bg-[#0e0c1f] border border-violet-500/30 flex items-center justify-center ${iconColor}`}>
                          <span className="scale-[0.55] origin-center">{ITEM_TYPE_ICON[owner.itemType]}</span>
                        </span>
                      </div>
                      <span className="mt-1 text-[10px] font-semibold text-violet-900/70 dark:text-violet-200/60 group-hover:text-violet-900 dark:group-hover:text-violet-100/90 transition-colors truncate max-w-full text-center leading-tight">
                        {owner.nickname || owner.minecraftUsername}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 달성자 수 */}
          <div className="relative z-20 pb-3.5 flex justify-center">
            <span className="text-[10px] text-violet-700/50 dark:text-violet-500/40 font-medium tracking-wide">
              {heroOwners.length}명이 +15강을 달성했습니다
            </span>
          </div>
        </div>
      )}

      {/* 구분선 */}

      {/* 랭킹 테이블 */}
      <div className="rounded-2xl overflow-hidden border border-border/40 shadow-sm bg-card">
        {regularRankData.map((rank, i) => {
          const tier = getTier(rank.level);
          return (
            <motion.div
              key={rank.level}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.025, duration: 0.2 }}
              className={`
                flex items-stretch border-l-[3px] ${tier.border} ${tier.rowBg}
                transition-colors
                ${i < regularRankData.length - 1 ? 'border-b border-border/40' : ''}
              `}
            >
              {/* 강화 수치 */}
              <div className="w-20 md:w-24 shrink-0 flex flex-col items-center justify-center py-4 gap-0.5">
                {tier.icon && <span className="mb-0.5">{tier.icon}</span>}
                <span className={`text-2xl font-black leading-none ${tier.color}`}>+{rank.level}</span>
                <span className="text-[9px] font-semibold text-muted-foreground/35 tracking-widest uppercase mt-0.5">강화</span>
              </div>

              {/* 유저 아바타 목록 */}
              <div className="flex-1 px-4 py-3 flex flex-wrap gap-2.5 items-center min-h-[72px] border-l border-border/30">
                {rank.owners.length > 0 ? (
                  rank.owners.map((owner) => (
                    <button
                      key={owner.id}
                      onClick={() => setSelectedUser(owner)}
                      className="group flex flex-col items-center gap-1 focus:outline-none"
                    >
                      <div className="relative">
                        <MinecraftProfile avatarId={owner.minecraftUuid ?? owner.minecraftUsername} />
                        {ITEM_TYPE_ICON[owner.itemType] && (
                          <span className={`
                            absolute -top-2 -left-2 z-10 flex w-6 h-6 items-center justify-center rounded-full border-2 border-background shadow-sm
                            ${ITEM_TYPE_THEME[owner.itemType] || 'bg-card text-muted-foreground'}
                          `}>
                            {ITEM_TYPE_ICON[owner.itemType]}
                          </span>
                        )}
                        {owner.comments.length > 0 && (
                          <span className="absolute -bottom-1.5 -right-1.5 z-10 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-primary text-primary-foreground text-[9px] font-black border-2 border-background shadow-sm px-1">
                            {owner.comments.length}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground transition-colors truncate max-w-[56px] text-center">
                          {owner.nickname || owner.minecraftUsername}
                        </span>
                        {owner.isNew && owner.isFirstTimer && (
                          <span className="text-[8px] font-black text-emerald-500 leading-none">NEW</span>
                        )}
                        {owner.isNew && !owner.isFirstTimer && (
                          <span className="text-[8px] font-black text-amber-500 leading-none">UP</span>
                        )}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="flex items-center gap-1.5 text-muted-foreground/30 dark:text-zinc-500 select-none mx-auto sm:mx-0">
                    <Lock className="w-3.5 h-3.5" />
                    <span className="text-[11px] italic">새로운 달성자를 기다리고 있습니다</span>
                  </div>
                )}
              </div>

              {/* 달성자 수 */}
              {rank.owners.length > 0 && (
                <div className="flex items-center justify-center pr-4 shrink-0">
                  <span className="text-[11px] font-bold text-muted-foreground/35 dark:text-zinc-400/80">{rank.owners.length}명</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* 안내 문구 */}
      <p className="text-center text-[11px] text-muted-foreground/40 dark:text-muted-foreground/80">
        공유는 운영진 확인 후 등록됩니다 · 아바타를 클릭하면 상세 정보를 볼 수 있습니다
      </p>

      {/* 이미지 확대 모달 */}
      <AnimatePresence>
        {zoomedImageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedImageUrl(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 cursor-zoom-out"
          >
            <motion.img
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              src={zoomedImageUrl}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              alt="확대된 공유샷"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 유저 상세 모달 */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: 'spring', damping: 24, stiffness: 320 }}
              className="relative w-full max-w-md max-h-[88vh] bg-card border border-border/50 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* 상단 티어 그라데이션 스트립 */}
              {getTier(selectedUser.level).gradient && (
                <div className={`h-[3px] w-full bg-gradient-to-r ${getTier(selectedUser.level).gradient} shrink-0`} />
              )}

              {/* 헤더 */}
              <div className="p-5 pb-4 flex items-center gap-3.5 border-b border-border/50 shrink-0">
                <MinecraftProfile avatarId={selectedUser.minecraftUuid ?? selectedUser.minecraftUsername} className="hover:opacity-80 transition-opacity" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <h3 className="text-base font-bold text-foreground truncate">
                      {selectedUser.nickname || selectedUser.name}
                    </h3>
                    <BadgeCheck className="w-4 h-4 text-success shrink-0" />
                  </div>
                  <p className="text-xs text-muted-foreground">@{selectedUser.minecraftUsername}</p>
                </div>
                <div className="text-right shrink-0 mr-1">
                  <span className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest block mb-0.5">강화</span>
                  <span className={`text-2xl font-black ${getTier(selectedUser.level).color}`}>
                    +{selectedUser.level}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 스크롤 컨텐츠 */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">

                {/* 공유 이미지 */}
                <div className="rounded-xl overflow-hidden border border-border/40 bg-secondary/30">
                  {selectedUser.imageUrl ? (
                    <div className="relative group cursor-zoom-in" onClick={() => setZoomedImageUrl(selectedUser.imageUrl)}>
                      <img
                        src={selectedUser.imageUrl}
                        width={400}
                        height={260}
                        className="w-full h-auto block"
                        alt="공유 스크린샷"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-medium bg-black/50 px-3 py-1.5 rounded-full backdrop-blur-sm">
                          클릭하여 확대
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[180px] gap-2 text-muted-foreground/30">
                      <Camera className="w-8 h-8" />
                      <span className="text-xs">공유 이미지가 없습니다</span>
                    </div>
                  )}
                </div>

                {/* 소감 */}
                {selectedUser.comment && (
                  <div className="bg-secondary/40 rounded-xl p-4 border border-border/40">
                    <div className="flex items-center gap-1.5 mb-2 text-muted-foreground">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">소감</span>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed italic">&quot;{selectedUser.comment}&quot;</p>
                  </div>
                )}

                <div className="bg-secondary/25 border border-border/40 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">History</span>
                  </div>

                  {(() => {
                    const LANE_ORDER: Array<'pickaxe' | 'hoe' | 'stick' | 'sword'> = ['pickaxe', 'hoe', 'stick', 'sword'];
                    const LANE_LABEL: Record<string, string> = {
                      pickaxe: '곡괭이', hoe: '괭이', stick: '낚싯대', sword: '대검',
                    };
                    const lanes = LANE_ORDER
                      .map((type) => ({ type, entries: userHistory.filter((h) => h.itemType === type) }))
                      .filter((l) => l.entries.length > 0);

                    return (
                      <div className="space-y-2">
                        {lanes.map((lane) => {
                          const maxLvl = Math.max(...lane.entries.map((e) => e.level));
                          return (
                            <div key={lane.type} className="flex items-stretch gap-2">
                              <div className="shrink-0 w-16 flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-md bg-muted/60 border border-border/40">
                                <span className={ITEM_TYPE_THEME[lane.type] || 'text-muted-foreground'}>
                                  {ITEM_TYPE_ICON[lane.type]}
                                </span>
                                <span className="text-[9px] font-bold text-foreground">{LANE_LABEL[lane.type]}</span>
                                <span className="text-[8px] text-muted-foreground/70">최고 +{maxLvl}</span>
                              </div>
                              <div className="flex-1 overflow-x-auto px-2 pt-2 pb-2 custom-scrollbar">
                                <div className="flex items-center gap-2 min-w-max">
                                  {lane.entries.map((item, idx) => {
                                    const isLast = idx === lane.entries.length - 1;
                                    const nextItem = !isLast ? lane.entries[idx + 1] : null;

                                    let statusLabel = "";
                                    let statusColor = "";
                                    if (nextItem) {
                                      const maxPrev = Math.max(...lane.entries.slice(0, idx + 1).map((h) => h.level));
                                      if (nextItem.level > maxPrev) {
                                        statusLabel = "성공";
                                        statusColor = "text-emerald-500 border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20";
                                      } else {
                                        statusLabel = "시도";
                                        statusColor = "text-muted-foreground border-border/60 bg-muted/40";
                                      }
                                    }

                                    const isSelected = item.id === selectedUser.id;
                                    return (
                                      <React.Fragment key={item.id}>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            if (isSelected) return;
                                            setSelectedUser(item);
                                            e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
                                          }}
                                          aria-current={isSelected ? 'true' : undefined}
                                          aria-label={`${LANE_LABEL[lane.type]} +${item.level} ${item.date} 인증으로 이동`}
                                          className={`
                                            relative flex flex-col items-center gap-1 p-2 rounded-lg border bg-card/60 shadow-xs shrink-0 w-20 text-center cursor-pointer transition-colors hover:border-primary/30 hover:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
                                            ${isSelected ? 'border-primary/50 ring-1 ring-primary/20 bg-primary/[0.02]' : 'border-border/50'}
                                          `}>
                                          {item.comments.length > 0 && (
                                            <span className="absolute -top-1.5 -right-1.5 z-10 flex h-4 min-w-[16px] items-center justify-center gap-0.5 rounded-full bg-primary px-1 text-[8px] font-bold text-primary-foreground border border-background">
                                              <MessageSquare className="w-2 h-2" />
                                              {item.comments.length}
                                            </span>
                                          )}
                                          <span className="flex h-6 min-w-[28px] items-center justify-center rounded-md bg-foreground px-1.5 text-[11px] font-black text-background">
                                            +{item.level}
                                          </span>
                                          <span className="text-[8px] text-muted-foreground/70 leading-none">
                                            {item.date.replace(/^(202\d)\.\s*/, '')}
                                          </span>
                                        </button>

                                        {!isLast && (
                                          <div className="flex flex-col items-center justify-center gap-1 shrink-0 px-1">
                                            <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full border ${statusColor}`}>
                                              {statusLabel}
                                            </span>
                                            <div className="w-8 h-0.5 border-t-2 border-dashed border-border/70" />
                                          </div>
                                        )}
                                      </React.Fragment>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* 댓글 섹션 */}
                <div className="space-y-4 pt-2 border-t border-border/50">
                  <div className="flex items-center gap-2 px-1">
                    <h4 className="text-sm font-black flex items-center gap-1.5 text-foreground">
                      댓글 <span className="text-primary text-xs font-bold">{selectedUser.comments.length}</span>
                    </h4>
                  </div>

                  {/* 댓글 목록 */}
                  <div className="space-y-1">
                    {selectedUser.comments.length > 0 && (
                      selectedUser.comments.map((comment) => (
                        <div key={comment.id} className="relative flex gap-3 p-3 rounded-xl hover:bg-secondary/30 transition-colors border border-transparent hover:border-border/30">
                          <MinecraftProfile
                            avatarId={comment.minecraftUuid ?? comment.minecraftUsername}
                            className="w-10 h-10 shrink-0 hover:opacity-80 transition-opacity"
                          />
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold">{comment.nickname || comment.minecraftUsername}</span>
                              <span className="text-[10px] text-muted-foreground">{comment.date}</span>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {comment.content}
                            </p>
                          </div>
                          {currentUserId === comment.userId && (
                            <button
                              onClick={() => handleCommentDelete(comment.id)}
                              className="group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-all"
                              title="댓글 삭제"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* 댓글 입력창 */}
                  <div className="relative mt-4">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="한마디를 남겨주세요!"
                      disabled={isSubmitting}
                      className="w-full min-h-[90px] p-3.5 pt-3 pb-12 text-xs bg-secondary/50 border border-border/50 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 resize-none transition-all disabled:opacity-50 placeholder:text-muted-foreground/50"
                    />
                    <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground/40 px-1">
                        {newComment.length} / 200
                      </span>
                      <button
                        onClick={handleCommentSubmit}
                        disabled={!newComment.trim() || isSubmitting}
                        className="p-2.5 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 shadow-lg shadow-primary/20"
                      >
                        <Send className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-pulse' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 푸터 */}
              <div className="p-4 border-t border-border/50 bg-card shrink-0">
                <div className="flex items-center gap-1.5 text-muted-foreground/60 mb-3 px-0.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span className="text-[11px]">{(selectedUser.level >= 15 ? (first15ByKey.get(`${selectedUser.profileId}:${selectedUser.itemType}`)?.date ?? selectedUser.date) : selectedUser.date)} 공유됨</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="flex-1 py-2.5 bg-foreground text-background rounded-xl text-sm font-bold hover:opacity-90 active:scale-[0.98] transition-all"
                  >
                    닫기
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-8 right-8 z-50">
        <VerificationDialog />
      </div>
    </div>
  );
}