'use client'

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { loginAction, loginForSocialAction } from "@/app/actions/auth"
import { useActionState } from "react"
import Link from "next/link"
import { SubmitButton } from "@/components/auth/submit-button"

/**
 * 서버 액션 초기 상태
 */
const initialState = { error: '' }

/**
 * 로그인 페이지
 * - 순수 Server Actions 패턴
 * - HTML5 기본 검증 + 서버 Zod 검증
 * - useFormStatus로 로딩 상태 자동 관리
 */
export default function LoginPage() {
  const [state, formAction] = useActionState(loginAction, initialState)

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
          <form action={formAction} className="space-y-4">
            {/* 이메일 입력 필드 */}
            <div className="space-y-2">
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="example@mail.com"
                inputMode="email"
                className="h-12"
                required
              />
            </div>

            {/* 비밀번호 입력 필드 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">비밀번호</Label>
                <Link
                  href="/reset-password"
                  className="text-xs text-muted-foreground hover:underline"
                >
                  비밀번호 변경
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="비밀번호 입력"
                className="h-12"
                required
                minLength={6}
              />
            </div>

            {/* 서버 에러 표시 */}
            {state?.error && (
              <p className="text-sm text-destructive">{state.error}</p>
            )}

            {/* 로그인 버튼 */}
            <SubmitButton className="w-full h-12">
              로그인
            </SubmitButton>

            {/* 구분선 */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
            </div>

            {/* 소셜 로그인 버튼 */}
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full h-12"
                onClick={async () => {
                  await loginForSocialAction('google')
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
            </div>
          </form>
        </div>

        {/* 회원가입 링크 */}
        <p className="text-center text-sm text-muted-foreground">
          계정이 없다면? {' '}
          <Link href="/signup" className="font-medium text-foreground hover:underline">
            회원가입하기
          </Link>
        </p>
      </div>
    </div>
  )
}
