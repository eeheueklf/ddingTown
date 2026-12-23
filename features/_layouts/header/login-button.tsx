'use client'

import { getSupabaseBrowserClient } from '@/shared/service/supabase-browser-client'

export default function LoginButton() {
  const supabase = getSupabaseBrowserClient()

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <button onClick={handleLogin} className="cursor-pointer flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors">
      <span className="sm:hidden">로그인</span>
      <span className="hidden sm:inline">디스코드로 로그인</span>
    </button>
  )
}