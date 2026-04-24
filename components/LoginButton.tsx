'use client'

import { createBrowserClient } from '@supabase/ssr'

export default function LoginButton() {
  // 클라이언트 환경 변수를 사용하여 브라우저 클라이언트 생성
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <button onClick={handleLogin} className="p-2 bg-[#5865F2] text-white rounded">
      디스코드로 로그인
    </button>
  )
}