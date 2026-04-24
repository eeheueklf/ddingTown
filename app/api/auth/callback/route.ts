import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request)
  const code = searchParams.get('code')
  // 로그인 성공 후 보낼 페이지 (기본값은 홈 '/')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const cookieStore = cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
          set(name: string, value: string, options: CookieOptions) {
            cookieStore.set({ name, value, ...options })
          },
          remove(name: string, options: CookieOptions) {
            cookieStore.set({ name, value: '', ...options })
          },
        },
      }
    )

    // 디스코드에서 준 일회용 code를 실제 유저 세션(쿠키)으로 교환합니다.
    // 이 순간 Supabase에 유저가 등록되고, 트리거가 있다면 profiles 테이블에도 데이터가 쌓입니다.
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // 로그인 실패 시 에러 페이지로 보냅니다.
  return NextResponse.redirect(`${origin}/auth/auth-error`)
}