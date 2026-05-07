import type { Metadata } from 'next'
import { JobBoard } from "@/app/miner/dashboard/job-board";

export const metadata: Metadata = {
  title: '일거리 게시판',
  description: '띵타이쿤 서버의 채굴 일거리와 의뢰를 확인하세요.',
}

export default async function MarketPage(){
    return(
        <JobBoard />
    )
}