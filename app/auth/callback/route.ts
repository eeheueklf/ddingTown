// app/auth/callback/route.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url) // 전체 URL 객체 생성
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next') ?? '/'
console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)
  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: (cookiesToSet) => cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
        },
      }
    )
    
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      // requestUrl.origin을 사용하여 절대 경로 생성
      return NextResponse.redirect(new URL(next, requestUrl.origin))
    }
    
    // 에러 로그 확인용 (터미널에 찍힘)
    console.error('Auth error:', error)
  }

  // 실패 시 에러 페이지로 이동
  return NextResponse.redirect(new URL('/auth/auth-code-error', requestUrl.origin))
}