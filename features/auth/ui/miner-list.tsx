"use client"

import { useUser } from '@/features/auth/hooks/useUser';
import MinerTradeContents from './miner-trade-conetnt';

export default function MyMinerList() {
  const { user } = useUser();
  
  if (!user) return <div className="py-20 text-center text-muted-foreground">로그인이 필요합니다.</div>

  return (
    <MinerTradeContents user={user}/>
  );
}