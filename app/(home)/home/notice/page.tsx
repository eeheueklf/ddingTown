import type { Metadata } from 'next'
import { NoticeBoard } from "@/features/(home)/home/notice/notice-board";

export const metadata: Metadata = {
  title: '공지사항',
  description: '띵타이쿤 서버의 최신 공지사항을 확인하세요.',
}

export default async function Notice(){
    return(
        <div className="space-y-6 max-w-4xl mx-auto w-full">   
            <NoticeBoard limit={100}/>
        </div>
    )
}