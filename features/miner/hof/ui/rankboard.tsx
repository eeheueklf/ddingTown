'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X, Calendar, MessageSquare, BadgeCheck, Camera } from 'lucide-react';
import { MinecraftProfile } from '@/features/auth/components/minecraft-preview';
import VerificationDialog from './verificationDialog';
import { useRankBoard, Owner } from '../hooks/useRankBoard';

interface LevelRank {
  level: number;
  owners: Owner[];
}

function getLevelColor(level: number): string {
  if (level >= 15) return 'text-rose-600'; // Godly
  if (level >= 13) return 'text-amber-500'; // Legendary
  if (level >= 10) return 'text-purple-500'; // Epic
  if (level >= 7) return 'text-sky-500'; // Rare
  if (level >= 4) return 'text-emerald-500'; // Advanced
  return 'text-zinc-400'; // Normal
};

const LEVELS = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

const MOCK_DATA: LevelRank[] = LEVELS.map(lv => ({
  level: lv,
  owners: lv === 15 ? [
    { id: '0', minecraftUsername: 'Notch', nickname: '노치', level: 15, imageUrl: '', comment: '15강 달성! 한 번에 붙었습니다.', date: '2026. 05. 01' },
  ] : lv === 12 ? [
    { id: '1', minecraftUsername: 'Steve', nickname: '광부왕', level: 12, imageUrl: 'https://images.unsplash.com/photo-1599336216240-3ee798957427?q=80&w=800', comment: '드디어 12강 달성! 띵타운 계산기 진짜 정확하네요.', date: '2026. 05. 04' },
    { id: '2', minecraftUsername: 'Alex', nickname: '행운아', level: 12, imageUrl: '', comment: '운 좋게 스트레이트로 붙었습니다.', date: '2026. 05. 03' },
  ] : lv === 9 ? [
    { id: '3', minecraftUsername: 'MHF_Villager', nickname: '마을이장', level: 9, imageUrl: '', comment: '9강 찍고 수익률 떡상 중!', date: '2026. 05. 02' },
  ] : [],
}));

export default function RankBoard() {
  const { selectedUser, setSelectedUser } = useRankBoard();

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-success/10 rounded-xl">
          <Trophy className="w-5 h-5 text-success" />
        </div>
        <div>
          <h1 className="text-lg font-black tracking-tight text-foreground">명예의 전당</h1>
          <p className="text-xs text-muted-foreground">세이지 곡괭이 강화 인증 현황</p>
        </div>
      </div>

      {/* 랭킹 테이블 */}
      <div className="border border-border/50 rounded-xl overflow-hidden bg-card">
        {MOCK_DATA.map((rank, i) => (
          <div
            key={rank.level}
            className={`flex items-stretch transition-colors hover:bg-secondary/40 ${i < MOCK_DATA.length - 1 ? 'border-b border-border/50' : ''}`}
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
                    title={owner.nickname}
                    className="relative w-11 h-11 rounded-xl bg-secondary border border-border/50 overflow-hidden hover:border-success hover:ring-2 hover:ring-success/20 transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-success"
                  >
                    <MinecraftProfile avatarId={owner.minecraftUsername}/>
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
              className="relative w-full max-w-md bg-card border border-border/50 rounded-2xl overflow-hidden shadow-2xl"
            >
              {/* 닫기 버튼 */}
              <button
                onClick={() => setSelectedUser(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-secondary text-muted-foreground hover:bg-secondary/60 transition-colors z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-5 pb-4 flex items-center gap-3.5 border-b border-border/50">
                <div className="w-14 h-14 rounded-xl border border-border/50 bg-secondary overflow-hidden shrink-0">
                  <MinecraftProfile avatarId={selectedUser.minecraftUsername}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <h3 className="text-base font-bold text-foreground truncate">{selectedUser.nickname}</h3>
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
              </div>

              {/* 인증 컨텐츠 */}
              <div className="p-5 space-y-4">
                {/* 인증샷 */}
                <div className="aspect-video w-full rounded-xl bg-secondary border border-border/50 overflow-hidden flex items-center justify-center">
                  {selectedUser.imageUrl ? (
                    <img
                      src={selectedUser.imageUrl}
                      className="w-full h-full object-cover"
                      alt="인증샷"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground/40">
                      <Camera className="w-8 h-8" />
                      <span className="text-xs">인증 이미지가 없습니다.</span>
                    </div>
                  )}
                </div>

                {/* 코멘트 */}
                <div className="bg-secondary/50 rounded-xl p-4 border border-border/50">
                  <div className="flex items-center gap-1.5 mb-2 text-muted-foreground">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.15em]">Comment</span>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed italic">
                    &ldquo;{selectedUser.comment}&rdquo;
                  </p>
                </div>

                {/* 날짜 */}
                <div className="flex items-center justify-end gap-1.5 text-muted-foreground">
                  <Calendar className="w-3.5 h-3.5" />
                  <span className="text-[11px]">{selectedUser.date} 인증됨</span>
                </div>
              </div>

              {/* 하단 액션 */}
              <div className="px-5 pb-5">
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
        <VerificationDialog/>
      </div>
    </div>
  );
}
