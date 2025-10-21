'use server'

import {createClient} from "@/lib/supabase/server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod"; // 검증 라이브러리

/**
 * Site URL 헬퍼 함수
 * - 환경 변수에서 NEXT_PUBLIC_SITE_URL을 가져옴
 * - 환경 변수가 없으면 기본값(localhost) 사용
 * - 마지막 슬래시(/) 제거하여 일관된 URL 생성
 *
 * @returns 정규화된 Site URL (슬래시 없음)
 */
function getSiteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  return url.replace(/\/$/, '') // 마지막 슬래시 제거
}

/**
 * 회원가입 폼 검증 스키마
 * - 이메일: 유효한 이메일 형식
 * - 비밀번호: 최소 6자
 * - 이름: 2-20자, 중복 공백 제거
 */
const signupSchema = z.object({
  email: z.email('유효한 이메일을 입력하세요.'),
  password: z.string().min(6, '비밀번호는 최소 6자 이상이어야 합니다.'),
  name: z.string()
    .min(2, '이름은 최소 2자 이상이어야 합니다.')
    .max(20, '이름은 최대 20자까지 입력 가능합니다.')
    .trim()
    .transform(val => val.replace(/\s+/g, ' '))// 중복 공백 제거
})

/**
 * 이메일/비밀번호 회원가입 Server Action
 * - Zod로 입력값 검증
 * - Supabase Auth로 회원가입 처리
 * - 이메일 인증 필요 (emailRedirectTo 설정)
 *
 * @param prevState - useActionState의 이전 상태 (undefined 허용)
 * @param formData - 폼 데이터 (email, password, name)
 * @returns { error: string | null, success: boolean }
 */
export async function signupAction(prevState: { error: string | null, success: boolean } | undefined, formData: FormData) {
  const supabase = await createClient()

  // FormData에서 입력값 추출
  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    name: formData.get('name') as string,
  }

  // Zod 검증
  const validated = signupSchema.safeParse(rawData)
  if (!validated.success) {
    const errors = z.treeifyError(validated.error)
    return {
      error: errors.properties?.email?.errors[0] || errors.properties?.password?.errors[0] || errors.properties?.name?.errors[0] || 'Invalid input',
      success: false
    }
  }

  // Supabase 회원가입 API 호출
  const {data, error} = await supabase.auth.signUp({
    email: validated.data.email,
    password: validated.data.password,
    options: {
      data: {
        full_name: validated.data.name, // user_metadata에 저장 (트리거에서 profiles.full_name으로 복사)
      },
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/dashboard`
    },
  })
  if (error) {
    return {error: '회원가입이 실패했습니다. 다시 시도해 주세요.', success: false}
  }

  // 이메일 인증이 필요한 경우
  if (!data.session) {
    return {error: null, success: true}
  }
}

/**
 * 로그인 폼 검증 스키마
 */
const loginSchema = z.object({
  email: z.email('유효한 이메일을 입력하세요.'),
  password: z.string().min(6, '비밀번호는 최소 6자 이상이어야 합니다.'),
})

/**
 * 이메일/비밀번호 로그인 Server Action
 * - Zod로 입력값 검증
 * - Supabase Auth로 로그인 처리
 * - 성공 시 /dashboard로 리다이렉트
 *
 * @param prevState - useActionState의 이전 상태
 * @param formData - 폼 데이터 (email, password)
 * @returns { error: string | null }
 */
export async function loginAction(prevState: { error: string | null }, formData: FormData) {

  const supabase = await createClient()

  // FormData에서 입력값 추출
  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  // Zod 검증
  const validated = loginSchema.safeParse(rawData)

  if (!validated.success) {
    const errors = z.treeifyError(validated.error)
    return {
      error: errors.properties?.email?.errors[0] || errors.properties?.password?.errors[0] || 'Invalid input'
    }
  }

  // Supabase 로그인 API 호출
  const {error} = await supabase.auth.signInWithPassword(validated.data)

  if (error) {
    return {error: '로그인이 실패했습니다. 다시 시도해 주세요.'}
  }

  // 로그인 성공 후 서버 캐시 갱신
  revalidatePath('/', 'layout')

  // 대시보드로 리다이렉트
  redirect('/dashboard')

}

/**
 * 소셜 로그인/회원가입 Server Action
 * - Google OAuth를 통한 로그인 및 회원가입 (자동 통합)
 * - 첫 로그인 시 자동 회원가입, 재로그인 시 기존 계정 사용
 * - Supabase Dashboard에서 Provider 활성화 필요
 * - 설정 가이드: docs/oauth-setup.md 참조
 *
 * @param provider - OAuth 제공자 ('google')
 * @returns 에러 발생 시 { error: string }, 성공 시 리다이렉트
 */
export async function loginForSocialAction(provider: 'google') {

  const supabase = await createClient()

  // Supabase OAuth 로그인 시작
  const {data, error} = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${getSiteUrl()}/auth/callback`, // 콜백 URL
      queryParams: {
        access_type: 'offline', // Google refresh token 받기
        prompt: 'consent',      // 항상 동의 화면 표시
      }
    }
  })

  if (error) {
    console.error(`${provider} login error:`, error)
    return {error: error.message}
  }

  // OAuth 제공자로 리다이렉트
  if (data.url) {
    redirect(data.url)
  }

  return {error: 'Failed to initiate OAuth flow'}
}


/**
 * 비밀번호 변경 요청 폼 검증 스키마
 */
const requestPasswordSchema = z.object({email: z.email('유효한 이메일을 입력하세요.')})

/**
 * 비밀번호 변경 이메일 전송 Server Action
 * - 이메일로 비밀번호 변경 링크 전송
 * - 사용자는 이메일 링크 클릭 후 비밀번호 변경 페이지로 이동
 *
 * @param prevState - useActionState의 이전 상태
 * @param formData - 폼 데이터 (email)
 * @returns { error: string | null, success: boolean }
 */
export async function requestPasswordResetAction(prevState: {
  error: string | null,
  success: boolean
}, formData: FormData) {

  const supabase = await createClient()

  // FormData에서 입력값 추출
  const rawData = {
    email: formData.get('email') as string,
  }

  // Zod 검증
  const validated = requestPasswordSchema.safeParse(rawData)
  if (!validated.success) {
    const errors = z.treeifyError(validated.error)
    return {
      error: errors.properties?.email?.errors[0] || 'Invalid input',
      success: false
    }
  }

  // Supabase 비밀번호 변경 이메일 전송
  const {error} = await supabase.auth.resetPasswordForEmail(validated.data.email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
  })

  if (error) {
    return {error: '이메일 전송에 실패했습니다. 관리자에게 문의해 주세요.', success: false}
  }

  return {error: null, success: true}
}


/**
 * 비밀번호 변경 폼 검증 스키마
 * - 비밀번호와 확인 비밀번호 일치 여부 검증
 */
const updatePasswordSchema = z.object({
  password: z.string().min(6, '비밀번호는 최소 6자 이상이어야 합니다.'),
  confirmPassword: z.string().min(6, '비밀번호는 최소 6자 이상이어야 합니다.'),
}).refine((data) => data.password === data.confirmPassword, {
  message: '비밀번호가 일치하지 않습니다.',
  path: ['confirmPassword'],
})

/**
 * 비밀번호 변경 Server Action
 * - 이메일 링크를 통해 접근한 사용자의 비밀번호 변경
 * - 성공 시 로그인 페이지로 리다이렉트
 *
 * @param prevState - useActionState의 이전 상태
 * @param formData - 폼 데이터 (password, confirmPassword)
 * @returns { error: string | null, success: boolean }
 */
export async function updatePasswordAction(prevState: { error: string | null }, formData: FormData) {

  const supabase = await createClient()

  // FormData에서 입력값 추출
  const rawData = {
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  }

  // Zod 검증 (비밀번호 일치 여부 포함)
  const validated = updatePasswordSchema.safeParse(rawData)
  if (!validated.success) {
    const errors = z.treeifyError(validated.error)
    return {
      error: errors.properties?.password?.errors[0] || errors.properties?.confirmPassword?.errors[0] || 'Invalid input'
    }
  }

  // Supabase 비밀번호 업데이트
  const {error} = await supabase.auth.updateUser({
    password: validated.data.password
  })

  if (error) {
    return {error: '비밀번호 변경에 실패했습니다. 다시 시도해 주세요.'}
  }

  // 비밀번호 변경 성공 후 서버 캐시 갱신
  revalidatePath('/', 'layout')

  // 로그인 페이지로 리다이렉트
  redirect('/login')
}

/**
 * 로그아웃 Server Action
 * - 현재 사용자 세션 종료
 * - 성공 시 로그인 페이지로 리다이렉트
 */
export async function logoutAction() {
  const supabase = await createClient()

  // Supabase 로그아웃 (세션 삭제)
  const {error} = await supabase.auth.signOut()

  if (error) {
    console.error('Logout error:', error)
    return {error: '로그아웃에 실패했습니다. 다시 시도해 주세요.'}
  }

  // 로그아웃 성공 후 서버 캐시 갱신
  revalidatePath('/', 'layout')

  // 로그인 페이지로 리다이렉트
  redirect('/login')
}