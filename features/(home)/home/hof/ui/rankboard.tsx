'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Send, X, Calendar, MessageSquare, BadgeCheck, Camera, Pickaxe, Wheat, Fish, Sword, Trash2, Crown, Trophy } from 'lucide-react';
import { MinecraftProfile } from '@/shared/components/minecraft-preview';
import VerificationDialog from './verificationDialog';
import { useRankBoard } from '../hooks/useRankBoard';
import Image from 'next/image';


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

const FILTER_TABS = [
  { key: 'all', label: '전체', icon: null },
  { key: 'pickaxe', label: '곡괭이', icon: <Pickaxe className="w-3.5 h-3.5" /> },
  { key: 'hoe', label: '괭이', icon: <Wheat className="w-3.5 h-3.5" /> },
  { key: 'stick', label: '낚싯대', icon: <Fish className="w-3.5 h-3.5" /> },
  { key: 'sword', label: '대검', icon: <Sword className="w-3.5 h-3.5" /> },
] as const;

type FilterKey = (typeof FILTER_TABS)[number]['key'];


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
    currentUserId, handleCommentSubmit, handleCommentDelete
  } = useRankBoard();
  const [isZoomed, setIsZoomed] = React.useState(false);
  const [selectedType, setSelectedType] = React.useState<FilterKey>('all');

  const filteredRankData = rankData.map((rank) => ({
    ...rank,
    owners: selectedType === 'all' ? rank.owners : rank.owners.filter((o) => o.itemType === selectedType),
  }));

  return (
    <div className="space-y-4">
      {/* 도구 필터 탭 */}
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

      {/* 랭킹 테이블 */}
      <div className="rounded-2xl overflow-hidden border border-border/40 shadow-sm bg-card">
        {filteredRankData.map((rank, i) => {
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
                ${i < filteredRankData.length - 1 ? 'border-b border-border/40' : ''}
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
                          <span className="absolute -bottom-1 -right-1 z-10 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground border border-background">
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
                  <div className="flex items-center gap-1.5 text-muted-foreground/30 select-none mx-auto sm:mx-0">
                    <Lock className="w-3.5 h-3.5" />
                    <span className="text-[11px] italic">새로운 달성자를 기다리고 있습니다</span>
                  </div>
                )}
              </div>

              {/* 달성자 수 */}
              {rank.owners.length > 0 && (
                <div className="flex items-center justify-center pr-4 shrink-0">
                  <span className="text-[11px] font-bold text-muted-foreground/35">{rank.owners.length}명</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* 안내 문구 */}
      <p className="text-center text-[11px] text-muted-foreground/40">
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
                <MinecraftProfile avatarId={selectedUser.minecraftUsername} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <h3 className="text-base font-bold text-foreground truncate">{selectedUser.name}</h3>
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
                            className="w-10 h-10 shrink-0"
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
                <button
                  onClick={() => setSelectedUser(null)}
                  className="w-full py-2.5 bg-foreground text-background rounded-xl text-sm font-bold hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  닫기
                </button>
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
