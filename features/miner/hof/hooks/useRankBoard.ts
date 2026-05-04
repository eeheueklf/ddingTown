'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getRankBoardData } from '../service/verificationService';

export interface Owner {
  id: string;
  minecraftUsername: string;
  nickname: string;
  level: number;
  imageUrl: string;
  comment: string;
  date: string;
}

export interface LevelRank {
  level: number;
  owners: Owner[];
}

const LEVELS = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

export function useRankBoard(itemType: string) {
  const [selectedUser, setSelectedUser] = useState<Owner | null>(null);

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['rankBoard', itemType],
    queryFn: () => getRankBoardData(itemType), 
    staleTime: 1000 * 60 * 5,
  });

  const rankData: LevelRank[] = LEVELS.map(level => ({
    level,
    owners: entries.filter(e => e.level === level),
  }));

  return { rankData, isLoading, selectedUser, setSelectedUser };
}
