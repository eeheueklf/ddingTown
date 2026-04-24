// providers/query-provider.tsx
"use client"

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  // 컴포넌트 내부에서 useState를 사용하여 QueryClient를 초기화하면
  // Next.js의 클라이언트 사이드 렌더링 시 인스턴스가 단 한 번만 생성되도록 보장합니다.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // 전역 캐시 설정 (useUser에서 설정한 것과 별개로 기본값 지정 가능)
            staleTime: 60 * 1000 * 5, 
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}