'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { addVerificationComment, deleteVerificationComment, getRankBoardData, RankBoardEntry } from '../service/verificationService';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';

export interface LevelRank {
  level: number;
  owners: RankBoardEntry[];
}
const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
const LEVELS = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

export function useRankBoard() {
  const [selectedUser, setSelectedUser] = useState<RankBoardEntry | null>(null);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // 1. 초기 유저 정보 로드
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id || null);
    };
    fetchUser();
  }, []);

  // 2. 명예의 전당 데이터 쿼리
  const { data: entries = [], isLoading, refetch } = useQuery({
    queryKey: ['rankBoard'],
    queryFn: () => getRankBoardData(),
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

   // 3. 선택된 유저 정보 동기화 (댓글 실시간 반영용)
  const currentSelectedUser = selectedUser 
    ? entries.find(e => e.id === selectedUser.id) || selectedUser 
    : null;
  
  // 4. 레벨별 랭킹 데이터 가공[cite: 10]
  const rankData: LevelRank[] = LEVELS.map(level => ({
    level,
    owners: entries.filter(e => e.level === level),
  }));

  // 5. 댓글 작성 로직[cite: 8]
  const handleCommentSubmit = async () => {
    if (!currentSelectedUser || !newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addVerificationComment(currentSelectedUser.id, newComment);
      setNewComment('');
      await refetch();
    } catch (err) {
      // 서비스 레이어에서 toast 처리됨
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // 6. 댓글 삭제 로직[cite: 8]
  const handleCommentDelete = async (commentId: string) => {
    if (!confirm('댓글을 정말 삭제하시겠습니까?')) return;

    try {
      await deleteVerificationComment(commentId);
      toast.success('댓글이 삭제되었습니다.');
      await refetch();
    } catch (err) {
      toast.error('삭제에 실패했습니다.');
    }
  };
  
  return { 
    // 데이터 및 로딩 상태
    rankData, 
    isLoading, 
    
    // 선택된 유저 관련
    selectedUser: currentSelectedUser, 
    setSelectedUser, 
    
    // 댓글 관련 상태 및 액션[cite: 7, 8]
    newComment, 
    setNewComment,
    isSubmitting,
    currentUserId,
    handleCommentSubmit,
    handleCommentDelete,
    
    // 수동 갱신
    refetch 
  };
}