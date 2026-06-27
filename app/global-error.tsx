'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="ko">
      <body>
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
          <h2 className="text-xl font-semibold">심각한 오류가 발생했습니다</h2>
          <p className="text-sm text-gray-500">잠시 후 다시 시도해 주세요.</p>
          <button
            onClick={reset}
            className="px-4 py-2 text-sm rounded-md bg-black text-white hover:opacity-80"
          >
            다시 시도
          </button>
        </div>
      </body>
    </html>
  )
}
