'use client'

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { loginAction, socialLoginAction } from "@/app/actions/auth"
import { useActionState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useEffect } from "react"
import Link from "next/link"

/**
 * 서버 액션 초기 상태
 * - error: 서버에서 반환된 에러 메시지
 */
const initialState = { error: '' }

/**
 * 로그인 폼 검증 스키마 (Zod)
 * - 클라이언트에서 실시간 검증에 사용
 * - 서버(auth.ts)에도 동일한 스키마 존재 (이중 검증)
 */
const loginSchema = z.object({
  email: z.string().email('유효한 이메일을 입력하세요.'),
  password: z.string().min(6, '비밀번호는 최소 6자 이상이어야 합니다.'),
})

/**
 * Zod 스키마에서 TypeScript 타입 자동 추론
 * type LoginForm = { email: string; password: string }
 */
type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  /**
   * useActionState: Server Action과 상태 관리
   * - state: 서버에서 반환된 상태 (error 메시지 등)
   * - formAction: Server Action을 호출하는 함수
   */
  const [state, formAction] = useActionState(loginAction, initialState)

  /**
   * react-hook-form: 폼 상태 관리 및 검증
   * - register: Input 필드를 폼에 연결
   * - handleSubmit: 폼 제출 시 검증 후 콜백 실행
   * - errors: 각 필드별 검증 에러
   * - setError: 수동으로 에러 설정 (서버 에러용)
   * - resolver: Zod 스키마로 검증
   * - mode: 'onChange' - 입력할 때마다 실시간 검증
   */
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
  })

  /**
   * 서버 에러를 클라이언트 폼 에러로 동기화
   * - 서버에서 반환된 에러(state.error)를 폼의 root 에러로 설정
   * - 예: "Invalid login credentials" 같은 Supabase 에러
   */
  useEffect(() => {
    if (state?.error) {
      setError('root', { message: state.error })
    }
  }, [state?.error, setError])

  /**
   * 폼 제출 핸들러
   * - 클라이언트 검증 통과 시에만 실행됨
   * - FormData 생성 후 Server Action 호출
   */
  const onSubmit = (data: LoginForm) => {
    // 검증된 데이터를 FormData로 변환
    const formData = new FormData()
    formData.append('email', data.email)
    formData.append('password', data.password)

    // Server Action 호출 (auth.ts의 loginAction)
    formAction(formData)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        {/* 헤더 */}
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            로그인
          </h1>
        </div>

        {/* 로그인 폼 */}
        <div className="rounded-lg border bg-card p-8 shadow-sm">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate // 브라우저 기본 검증 비활성화 (Zod로 검증)
            className="space-y-4"
          >
            {/* 이메일 입력 필드 */}
            <div className="space-y-2">
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                type="text"
                placeholder="example@mail.com"
                inputMode="email" // 모바일에서 이메일 키보드 표시
                className="h-12"
                {...register('email')} // react-hook-form 연결
              />
              {/* 클라이언트 검증 에러 표시 */}
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            {/* 비밀번호 입력 필드 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">비밀번호</Label>
                <Link
                  href="/reset-password"
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  비밀번호 찾기
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                className="h-12"
                {...register('password')} // react-hook-form 연결
              />
              {/* 클라이언트 검증 에러 표시 */}
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>
            {/* 로그인 버튼 */}
            <Button type="submit" className="w-full h-12">
              로그인
            </Button>

            {/* 서버 에러 표시 (Supabase 로그인 실패 등) */}
            {errors.root && (
              <p className="text-sm text-destructive">{errors.root.message}</p>
            )}

            {/* 구분선 */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
            </div>

            {/* 소셜 로그인 버튼들 */}
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full h-12"
                onClick={async () => {
                  await socialLoginAction('google')
                }}
              >
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                구글로 계속하기
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full h-12"
                onClick={async () => {
                  await socialLoginAction('kakao')
                }}
              >
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M12 3c5.799 0 10.5 3.664 10.5 8.185 0 4.52-4.701 8.184-10.5 8.184a13.5 13.5 0 0 1-1.727-.11l-4.408 2.883c-.501.265-.678.236-.472-.413l.892-3.678c-2.88-1.46-4.785-3.99-4.785-6.866C1.5 6.665 6.201 3 12 3z"
                  />
                </svg>
                카카오로 계속하기
              </Button>
            </div>
          </form>
        </div>

        {/* 회원가입 링크 */}
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/signup" className="font-medium text-foreground hover:underline">
            회원가입하기
          </Link>
        </p>
      </div>
    </div>
  )
}