'use server'

import {createClient} from "@/lib/supabase/server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod"; // 검등 라이브러리

const loginSchema = z.object({
  email: z.email('유효한 이메일을 입력하세요.'),
  password: z.string().min(6, '비밀번호는 최소 6자 이상이어야 합니다.'),
})

export async function loginAction(prevState: { error: string | null }, formData: FormData) {

  const supabase = await createClient()

  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  // Validation 체크
  const validated = loginSchema.safeParse(rawData)

  if (!validated.success) {
    // Validation 실패 시 에러 반환
    const errors = z.treeifyError(validated.error)
    return {
      error: errors.properties?.email?.errors[0] || errors.properties?.password?.errors[0] || 'Invalid input'
    }
  }

  // 로그인 시도
  const { error } = await supabase.auth.signInWithPassword(validated.data)

  // 에러 발생 시 에러 반환 (여기서 함수 종료)
  if (error) {
    console.log("### error.message:", error.message); // XXX test code
    return {error: '유효하지 않은 계정입니다.'}
  }

  // 로그인 후 서버에서 캐시된 데이터를 새로고침
  revalidatePath('/', 'layout') 

  redirect('/dashboard')

}

/**
 * 소셜 로그인 Server Action
 * - Google OAuth를 통한 로그인
 * - Supabase Dashboard에서 Provider 활성화 필요
 * - 설정 가이드: docs/oauth-setup.md 참조
 */
export async function loginForSocialAction(provider: 'google') {

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`, // callback 처리 api 호출
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      }
    }
  })

  if (error) {
    console.error(`${provider} login error:`, error)
    return { error: error.message }
  }

  // OAuth는 리디렉션 URL을 반환
  if (data.url) {
    redirect(data.url)
  }

  return { error: 'Failed to initiate OAuth flow' }
}


const requestPasswordSchema = z.object({ email: z.email('유효한 이메일을 입력하세요.')})
export async function requestPasswordResetAction(prevState: { error: string | null, success: boolean }, formData: FormData) {

  const supabase = await createClient()

  const rawData = {
    email: formData.get('email') as string,
  }

  // Validation 체크
  const validated = requestPasswordSchema.safeParse(rawData)
  if (!validated.success) {
    // Validation 실패 시 에러 반환
    const errors = z.treeifyError(validated.error)
    return {
      error: errors.properties?.email?.errors[0] || 'Invalid input',
      success: false
    }
  }

  const { error } = await supabase.auth.resetPasswordForEmail(validated.data.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/reset-password`,
  })

  // 에러 발생 시 에러 반환 (여기서 함수 종료)
  if (error) {
    console.log("### error.message:", error.message); // XXX test code
    return {error: '이메일 전송에 실패했습니다. 관리자에게 문의해 주세요.', success: false}
  }

  return {error: null, success: true}
}


const updatePasswordSchema = z.object({
  password: z.string().min(6, '비밀번호는 최소 6자 이상이어야 합니다.'),
  confirmPassword: z.string().min(6, '비밀번호는 최소 6자 이상이어야 합니다.'),
}).refine((data) => data.password === data.confirmPassword, {
  message: '비밀번호가 일치하지 않습니다.',
  path: ['confirmPassword'],
})

export async function updatePasswordAction(prevState: { error: string | null, success: boolean }, formData: FormData) {

  const supabase = await createClient()

  const rawData = {
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  }

  // Validation 체크
  const validated = updatePasswordSchema.safeParse(rawData)
  if (!validated.success) {
    // Validation 실패 시 에러 반환
    const errors = z.treeifyError(validated.error)
    return {
      error: errors.properties?.password?.errors[0] || errors.properties?.confirmPassword?.errors[0] || 'Invalid input',
      success: false
    }
  }

  // 비밀번호 변경
  const { error } = await supabase.auth.updateUser({
    password: validated.data.password
  })

  // 에러 발생 시 에러 반환
  if (error) {
    console.log("### error.message:", error.message); // XXX test code
    return {error: '비밀번호 변경에 실패했습니다. 다시 시도해 주세요.', success: false}
  }

  // 비밀번호 변경 후 로그인 페이지로 리다이렉트
  revalidatePath('/', 'layout')
  redirect('/login')

  return {error: null, success: true} // 실제 사용은 안하지만 형식 상 필요
}