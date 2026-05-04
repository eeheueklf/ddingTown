'use client';

import { useState } from 'react';

export interface Owner {
  id: string;
  minecraftUsername: string;
  nickname: string;
  level: number;
  imageUrl: string;
  comment: string;
  date: string;
}

export function useRankBoard() {
  const [selectedUser, setSelectedUser] = useState<Owner | null>(null);
  return { selectedUser, setSelectedUser };
}
