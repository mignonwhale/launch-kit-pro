import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        // 역할 1: 쿠키 읽기
        getAll() {
          return cookieStore.getAll()
        },
        // 역할 2: 쿠키 쓰기 (httpOnly 포함)
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Component에서는 쿠키 설정 불가 (읽기 전용)
            // Server Action, Route Handler에서만 가능
            // middleware가 이미 갱신했으므로 에러 무시하도록 세팅
            // 서버컴포넌트에서 호출 시, 에러를 잡아서 무시 (앱이 죽지 않도록)
          }
        },
      },
    }
  )
}