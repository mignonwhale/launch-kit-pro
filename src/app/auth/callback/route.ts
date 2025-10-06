import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * OAuth 콜백 라우트
 * - Google, Kakao 로그인 후 리디렉션되는 엔드포인트
 * - Authorization code를 세션으로 교환
 * - 로그인 성공 시 /dashboard로 이동
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const origin = requestUrl.origin

  if (code) {
    const supabase = await createClient()

    // Authorization code를 세션으로 교환
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error('OAuth Callback error:', error)
      // 에러 발생 시 로그인 페이지로 리디렉션 (에러 메시지 포함)
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(error.message)}`
      )
    }
  }

  // 로그인 성공 시 대시보드로 리디렉션
  return NextResponse.redirect(`${origin}/dashboard`)
}
