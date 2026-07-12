'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Send, X, Calendar, MessageSquare, BadgeCheck, Camera, Pickaxe, Wheat, Fish, Sword, Trash2, Crown, Trophy } from 'lucide-react';
import { MinecraftBody, MinecraftProfile } from '@/shared/components/minecraft-preview';
import VerificationDialog from './verificationDialog';
import { useRankBoard } from '../hooks/useRankBoard';
import { RankBoardEntry } from '../service/verificationService';
import { toast } from 'sonner';
import Image from 'next/image';
import Link from 'next/link';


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

const ITEM_TYPE_GRADIENT: Record<string, string> = {
  pickaxe: 'from-amber-400/40 via-yellow-500/20 to-amber-900/30',
  stick: 'from-blue-400/40 via-blue-300/20 to-blue-900/30',
  sword: 'from-red-400/40 via-red-300/20 to-red-900/30',
  hoe: 'from-emerald-400/40 via-emerald-300/20 to-emerald-900/30',
};

const ITEM_TYPE_SPOTLIGHT: Record<string, string> = {
  pickaxe: 'rgba(245,158,11,0.15)',
  stick: 'rgba(59,130,246,0.15)',
  sword: 'rgba(239,68,68,0.15)',
  hoe: 'rgba(16,185,129,0.15)',
};

const ITEM_TYPE_ICON_COLOR: Record<string, string> = {
  pickaxe: 'text-amber-400',
  stick: 'text-blue-400',
  sword: 'text-red-400',
  hoe: 'text-emerald-400',
};

const ITEM_TYPE_LABEL_COLOR: Record<string, string> = {
  pickaxe: 'text-amber-400/60',
  stick: 'text-blue-400/60',
  sword: 'text-red-400/60',
  hoe: 'text-emerald-400/60',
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


function HoloOwnerCard({ owner, onSelect }: { owner: RankBoardEntry; onSelect: (o: RankBoardEntry) => void }) {
  const cardRef = React.useRef<HTMLButtonElement>(null);
  const [interacting, setInteracting] = React.useState(false);
  const snapTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [vars, setVars] = React.useState<React.CSSProperties>({
    '--tilt-x': '0deg', '--tilt-y': '0deg',
    '--px': '50%', '--py': '50%', '--gy': '50',
  } as React.CSSProperties);

  const handleMove = React.useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    clearTimeout(snapTimer.current);
    const rect = el.getBoundingClientRect();
    const mx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const my = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setInteracting(true);
    setVars({
      '--tilt-x': `${(my - 50) / 5}deg`,
      '--tilt-y': `${-(mx - 50) / 5}deg`,
      '--px': `${mx}%`, '--py': `${my}%`, '--gy': `${my}`,
    } as React.CSSProperties);
  }, []);

  const handleLeave = React.useCallback(() => {
    snapTimer.current = setTimeout(() => setInteracting(false), 60);
    setVars({
      '--tilt-x': '0deg', '--tilt-y': '0deg',
      '--px': '50%', '--py': '50%', '--gy': '50',
    } as React.CSSProperties);
  }, []);

  const gradient = ITEM_TYPE_GRADIENT[owner.itemType] ?? 'from-amber-400/40 via-yellow-500/20 to-amber-900/30';
  const spotlightColor = ITEM_TYPE_SPOTLIGHT[owner.itemType] ?? 'rgba(245,158,11,0.15)';
  const iconColor = ITEM_TYPE_ICON_COLOR[owner.itemType] ?? 'text-amber-400';
  const labelColor = ITEM_TYPE_LABEL_COLOR[owner.itemType] ?? 'text-white/40';

  return (
    <button
      ref={cardRef}
      onClick={() => onSelect(owner)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={vars}
      className={`group relative holo-card ${interacting ? 'interacting' : 'is-snapping'} flex flex-col items-center w-[120px] h-[190px] rounded-2xl p-[1.5px] bg-gradient-to-b ${gradient} shadow-lg transition-all duration-300 active:scale-[0.98] select-none cursor-pointer overflow-hidden`}
    >
      {/* Inner container */}
      <div className="relative w-full h-full rounded-[14px] overflow-hidden flex flex-col z-10">
        {/* Holographic Overlays */}

        {/* 아이템 타입별 스포트라이트 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `radial-gradient(circle at 50% 40%, ${spotlightColor} 0%, transparent 70%)` }}
        />

        {/* 상단 배지 */}
        <div className="absolute top-2 left-2 right-2 z-20 flex justify-between items-center pointer-events-none">
          {ITEM_TYPE_ICON[owner.itemType] ? (
            <span className={`flex w-5 h-5 items-center justify-center rounded-md border border-white/10 backdrop-blur-sm bg-black/50 ${iconColor}`}>
              <span className="scale-[0.8]">{ITEM_TYPE_ICON[owner.itemType]}</span>
            </span>
          ) : <div />}

          <span className="flex items-center gap-0.5 px-1.5 py-[3px] rounded-md bg-gradient-to-r from-amber-500 to-yellow-400 text-[9px] font-black text-black shadow-sm leading-none">
            <Crown className="w-2.5 h-2.5 shrink-0" />
            <span className="text-[11px] truncate max-w-full text-center leading-tight">
              {owner.nickname || owner.minecraftUsername}
            </span>
          </span>
        </div>

        {/* 캐릭터 바디 */}
        <div className="relative flex-1 w-full z-10 mt-4">
          <MinecraftBody
            avatarId={owner.minecraftUsername}
            className="w-full h-full transition-transform duration-300 group-hover:scale-105 rounded-none border-0"
          />
        </div>
      </div>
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
  const [isZoomed, setIsZoomed] = React.useState(false);
  const [selectedType, setSelectedType] = React.useState<FilterKey>('all');

  // 고대 대장간 아카이브 실시간 통계 계산
  const allOwners = React.useMemo(() => {
    return rankData.flatMap((r) => r.owners);
  }, [rankData]);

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
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [selectedUser, rankData]);

  const [showAllHistory, setShowAllHistory] = React.useState(false);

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
    return filteredRankData
      .filter((r) => r.level >= 15)
      .flatMap((r) => r.owners);
  }, [filteredRankData]);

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

      {/* 15강 왕좌 섹션 */}
      {heroOwners.length > 0 && (
        <div className="relative rounded-2xl overflow-hidden border border-border/60 bg-card shadow-sm">
          {/* 상단 골드 강조선 */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
          {/* 은은한 중앙 광원 */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_35%_at_50%_0%,rgba(251,191,36,0.06),transparent)] pointer-events-none" />

          {/* 헤더 */}
          <div className="relative px-6 pt-5 pb-4 flex flex-col items-center gap-2">
            <div className="relative">
              <div className="absolute inset-0 bg-amber-400/20 blur-lg rounded-full scale-[2.5]" />
              <Crown className="relative w-5 h-5 text-amber-500" />
            </div>
            <div className="flex items-center gap-3 mt-0.5">
              <div className="h-px w-8 bg-gradient-to-r from-transparent to-border" />
              <span className="text-[11px] font-black text-foreground uppercase tracking-[0.2em] shrink-0">
                종결
              </span>
              <div className="h-px w-8 bg-gradient-to-l from-transparent to-border" />
            </div>
          </div>

          {/* 달성자 카드 목록 — 포켓몬 카드 홀로 효과 */}
          <div className="relative overflow-x-auto custom-scrollbar-x">
            <div className="px-5 pb-5 flex gap-3 justify-center min-w-full w-fit">
              {heroOwners.map((owner) => (
                <HoloOwnerCard key={owner.id} owner={owner} onSelect={setSelectedUser} />
              ))}
            </div>
          </div>

          {/* 달성자 수 */}
          <div className="relative border-t border-border/40 py-2.5 px-6 flex items-center justify-center gap-1.5">
            <Crown className="w-3 h-3 text-amber-500/60" />
            <span className="text-[10px] font-semibold text-muted-foreground/60 dark:text-muted-foreground/80">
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
                        <MinecraftProfile avatarId={owner.minecraftUsername} />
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
        인증은 운영진 확인 후 등록됩니다 · 아바타를 클릭하면 상세 정보를 볼 수 있습니다
      </p>

      {/* 이미지 확대 모달 */}
      <AnimatePresence>
        {isZoomed && selectedUser?.imageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsZoomed(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 cursor-zoom-out"
          >
            <motion.img
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              src={selectedUser.imageUrl}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              alt="확대된 인증샷"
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
                <MinecraftProfile avatarId={selectedUser.minecraftUsername} id={selectedUser.profileId} className="hover:opacity-80 transition-opacity" />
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

                {/* 인증 이미지 */}
                <div className="rounded-xl overflow-hidden border border-border/40 bg-secondary/30">
                  {selectedUser.imageUrl ? (
                    <div className="relative group cursor-zoom-in" onClick={() => setIsZoomed(true)}>
                      <Image
                        src={selectedUser.imageUrl}
                        width={400}
                        height={260}
                        className="w-full h-auto block"
                        alt="인증샷"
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
                      <span className="text-xs">인증 이미지가 없습니다</span>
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
                    <p className="text-sm text-foreground leading-relaxed italic">"{selectedUser.comment}"</p>
                  </div>
                )}

                <div className="bg-secondary/25 border border-border/40 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">History</span>
                  </div>

                  <div className="overflow-x-auto pb-2 custom-scrollbar">
                    <div className="flex items-center gap-2 min-w-max px-1">
                      {userHistory.map((item, idx) => {
                        const isLast = idx === userHistory.length - 1;
                        const nextItem = !isLast ? userHistory[idx + 1] : null;

                        // 판정: nextItem 도구 종류의 이전 최고 수치와 비교
                        let statusLabel = "";
                        let statusColor = "";
                        if (nextItem) {
                          const prevSameType = userHistory
                            .slice(0, idx + 1)
                            .filter(h => h.itemType === nextItem.itemType);
                          if (prevSameType.length === 0) {
                            statusLabel = "도전 ⚒️";
                            statusColor = "text-blue-500 border-blue-200 bg-blue-50/50 dark:bg-blue-950/20";
                          } else {
                            const maxPrev = Math.max(...prevSameType.map(h => h.level));
                            if (nextItem.level > maxPrev) {
                              statusLabel = "성공 🟢";
                              statusColor = "text-emerald-500 border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20";
                            }
                          }
                        }

                        return (
                          <React.Fragment key={item.id}>
                            {/* 노드 카드 */}
                            <div className={`
                                flex flex-col items-center gap-1 p-2 rounded-lg border bg-card/60 shadow-xs shrink-0 w-24 text-center
                                ${item.id === selectedUser.id ? 'border-primary/50 ring-1 ring-primary/20 bg-primary/[0.02]' : 'border-border/50'}
                              `}>
                              <div className="flex items-center justify-center p-1.5 bg-muted rounded-md mb-0.5 relative">
                                {ITEM_TYPE_ICON[item.itemType] ? (
                                  <span className={ITEM_TYPE_THEME[item.itemType] || 'text-muted-foreground'}>
                                    {ITEM_TYPE_ICON[item.itemType]}
                                  </span>
                                ) : (
                                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                                )}
                                <span className="absolute -bottom-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-foreground px-1 text-[8px] font-black text-background border border-background">
                                  +{item.level}
                                </span>
                              </div>
                              <span className="text-[9px] font-bold text-foreground truncate max-w-full">
                                {item.itemType === 'pickaxe' && '곡괭이'}
                                {item.itemType === 'hoe' && '괭이'}
                                {item.itemType === 'stick' && '낚싯대'}
                                {item.itemType === 'sword' && '대검'}
                              </span>
                              <span className="text-[8px] text-muted-foreground/60 leading-none">
                                {item.date.replace(/^(202\d)\.\s*/, '')}
                              </span>
                            </div>

                            {/* 화살표 및 커넥터 라벨 */}
                            {!isLast && (
                              <div className="flex flex-col items-center justify-center gap-1 shrink-0 px-1">
                                <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full border ${statusColor}`}>
                                  {statusLabel}
                                </span>
                                <div className="w-10 h-0.5 border-t-2 border-dashed border-border/70" />
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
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
                            avatarId={comment.minecraftUsername}
                            id={comment.userId}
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
                  <span className="text-[11px]">{selectedUser.date} 인증됨</span>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/profile/${selectedUser.profileId}`}
                    prefetch={false}
                    onClick={() => setSelectedUser(null)}
                    className="flex-1 py-2.5 bg-secondary text-foreground rounded-xl text-sm font-bold hover:opacity-80 active:scale-[0.98] transition-all text-center"
                  >
                    프로필 보기
                  </Link>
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

      <div className="fixed bottom-8 right-8 z-50">
        <VerificationDialog />
      </div>
    </div>
  );
}