'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, X, Calendar, MessageSquare, BadgeCheck, Camera, Pickaxe, Wheat, Fish, Sword, Trash2 } from 'lucide-react';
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

const ITEM_TYPE_THEME: Record<string, React.ReactNode> = {
pickaxe: 'bg-[#F8F4F1] text-[#795548]',
  stick: 'bg-blue-100 text-blue-600 border-blue-200',
  sword: 'bg-red-100 text-red-600 border-red-200',
  hoe: 'bg-emerald-100 text-emerald-600 border-emerald-200',
};

function getLevelColor(level: number): string {
  if (level >= 15) return 'text-rose-600';
  if (level >= 13) return 'text-amber-500';
  if (level >= 10) return 'text-purple-500';
  if (level >= 7) return 'text-sky-500';
  if (level >= 4) return 'text-emerald-500';
  return 'text-zinc-400';
}

export default function RankBoard() {
  const { rankData, selectedUser, setSelectedUser, 
    newComment, setNewComment, isSubmitting,
    currentUserId, handleCommentSubmit, handleCommentDelete
     } = useRankBoard();
  const [isZoomed, setIsZoomed] = React.useState(false);

  return (
    <div className="space-y-6">
      {/* 랭킹 테이블 */}
      <div className="border border-border/50 rounded-xl overflow-hidden bg-card">
        {rankData.map((rank, i) => (
          <div
            key={rank.level}
            className={`flex items-stretch transition-colors hover:bg-secondary/40 ${i < rankData.length - 1 ? 'border-b border-border/50' : ''}`}
          >
            {/* 강화 수치 */}
            <div className="w-20 md:w-24 shrink-0 flex flex-col items-center justify-center py-5 bg-secondary/20 border-r border-border/50">
              <span className="text-[9px] font-bold text-muted-foreground/60 tracking-[0.18em] uppercase mb-0.5">LV</span>
              <span className={`text-2xl font-black ${getLevelColor(rank.level)}`}>
                +{rank.level}
              </span>
            </div>

            {/* 유저 아바타 목록 */}
            <div className="flex-1 px-4 py-3 flex flex-wrap gap-2 items-center min-h-[72px]">
              {rank.owners.length > 0 ? (
                rank.owners.map((owner) => (
                <button
                  key={owner.id}
                  onClick={() => setSelectedUser(owner)}
                  className="group flex flex-col items-center gap-1.5 focus:outline-none"
                >
                  {/* 아바타 영역 */}
                  <div className="relative">
                    <MinecraftProfile avatarId={owner.minecraftUsername} />
                    {ITEM_TYPE_ICON[owner.itemType] && (
                      <span className={`
                        absolute -top-2 -left-2 z-10 flex w-7 h-7 items-center justify-center rounded-full border-2 border-background shadow-sm
                        ${ITEM_TYPE_THEME[owner.itemType] || 'bg-card text-muted-foreground border-border/60'}
                      `}
                      >
                        {ITEM_TYPE_ICON[owner.itemType]}
                      </span>
                    )}
                    {owner.comments.length > 0 && (
                    <span className="absolute -bottom-1 -right-1 z-10 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground border border-background">
                      {owner.comments.length}
                    </span>
                  )}
                  </div>
                  
                  {/* 닉네임 영역 */}
                  <span className="text-xs font-medium text-muted-foreground group-hover:text-success transition-colors truncate max-w-[80px] text-center">
                    {owner.nickname || owner.minecraftUsername}
                  </span>
                </button>
                ))
              ) : (
                <span className="text-muted-foreground/30 text-xs select-none">—</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 안내 문구 */}
      <p className="text-center text-[11px] text-muted-foreground/50">
        인증은 운영진 확인 후 등록됩니다 · 이미지를 클릭하면 상세 정보를 볼 수 있습니다
      </p>

      {/* 상세 모달 */}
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
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={selectedUser.imageUrl}
              className="max-w-full max-h-full object-contain shadow-2xl"
              alt="확대된 인증샷"
            />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: 'spring', damping: 22, stiffness: 300 }}
              // 모달 최대 높이 설정 및 내부 스크롤 허용
              className="relative w-full max-w-md max-h-[90vh] bg-card border border-border/50 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* 헤더 부분 (고정) */}
              <div className="p-5 pb-4 flex items-center gap-3.5 border-b border-border/50 shrink-0">
                <MinecraftProfile avatarId={selectedUser.minecraftUsername} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <h3 className="text-base font-bold text-foreground truncate">{selectedUser.name}</h3>
                    <BadgeCheck className="w-4 h-4 text-success shrink-0" />
                  </div>
                  <p className="text-xs text-muted-foreground">@{selectedUser.minecraftUsername}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.18em] block mb-0.5">강화</span>
                  <span className={`text-2xl font-black ${getLevelColor(selectedUser.level)}`}>
                    +{selectedUser.level}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="ml-2 p-1.5 rounded-full bg-secondary text-muted-foreground hover:bg-secondary/60 transition-colors focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 스크롤 가능한 컨텐츠 영역 */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
                {/* 1. 인증 정보 (기존 컨텐츠) */}
                <div className="space-y-4">
                  <div className="aspect-auto min-h-[200px] w-full rounded-xl bg-secondary border border-border/50 overflow-hidden flex items-start justify-center">
                    {selectedUser.imageUrl ? (
                      <Image
                        src={selectedUser.imageUrl}
                        width={300}
                        height={200}
                        className="w-full h-auto block cursor-zoom-in hover:opacity-95 transition-opacity"
                        alt="인증샷"
                        onClick={() => setIsZoomed(true)}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-[200px] gap-2 text-muted-foreground/40">
                        <Camera className="w-8 h-8" />
                        <span className="text-xs">인증 이미지가 없습니다.</span>
                      </div>
                    )}
                  </div>

                  <div className="bg-secondary/50 rounded-xl p-4 border border-border/50">
                    <div className="flex items-center gap-1.5 mb-2 text-muted-foreground">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.15em]">COMMENT</span>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed italic">
                      {selectedUser.comment}
                    </p>
                  </div>
                </div>

                
                {/* 2. 댓글 섹션 (추가됨) */}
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

              {/* 푸터 영역 (고정) */}
              <div className="p-4 border-t border-border/50 bg-card shrink-0">
                <div className="flex items-center justify-between text-muted-foreground mb-3 px-1">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-medium">{selectedUser.date} 인증됨</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="w-full py-2.5 bg-foreground text-background rounded-xl text-sm font-bold hover:opacity-90 transition-opacity"
                >
                  확인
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
