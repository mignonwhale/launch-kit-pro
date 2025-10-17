'use client'

import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {useActionState, useEffect, useState} from "react";
import {requestPasswordResetAction, updatePasswordAction} from "@/app/actions/auth";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
import {SubmitButton} from "@/components/auth/SubmitButton";
import {Session} from "@supabase/auth-js";

const initialRequestState = { error: '', success: false }
const initialUpdateState = { error: '' }

export default function ResetPasswordPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  // 이메일 입력 폼
  const [requestState, requestFormAction] = useActionState(requestPasswordResetAction, initialRequestState)

  // 비밀번호 변경 폼
  const [updateState, updateFormAction] = useActionState(updatePasswordAction, initialUpdateState)

  // 세션 확인 (비밀번호 변경 링크로 돌아온 경우 세션이 있음)
  useEffect(() => {
    const checkSession = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)
      setLoading(false)
    }
    checkSession().then()
  }, [])

  // 로딩 중
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    )
  }

  // 세션이 있으면 비밀번호 변경 폼 표시
  if (session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              새 비밀번호 설정
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              새로운 비밀번호를 입력해주세요.
            </p>
          </div>

          <div className="rounded-lg border bg-card p-8 shadow-sm">
            {/* 안내 메시지 */}
            <div className="mb-4 rounded-md bg-blue-50 dark:bg-blue-950 p-3 text-sm text-blue-800 dark:text-blue-200">
              <p className="font-medium mb-1">비밀번호 변경 안내</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>소셜 로그인 계정도 비밀번호를 추가하면 이메일로 로그인할 수 있습니다.</li>
                <li>기존 비밀번호와 동일한 비밀번호로도 변경 가능합니다.</li>
                <li>비밀번호는 최소 6자 이상이어야 합니다.</li>
              </ul>
            </div>
            <form
              action={updateFormAction}
              noValidate
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="password">새 비밀번호</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="새 비밀번호 입력 (최소 6자)"
                  className="h-12"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">비밀번호 확인</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="비밀번호 재입력"
                  className="h-12"
                  required
                />
              </div>

              {/* 서버 에러 표시 (Supabase 로그인 실패 등) */}
              {updateState?.error && (
                <p className="text-sm text-destructive">{updateState?.error}</p>
              )}

              <Button type="submit" className="w-full h-12">
                비밀번호 변경
              </Button>
            </form>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            <Link href="/login" className="font-medium text-foreground hover:underline">
              로그인하기
            </Link>
          </p>
        </div>
      </div>
    )
  }

  // 이메일 입력 폼 (기존 코드)
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            비밀번호 변경
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            가입하신 이메일 주소를 입력해주세요.
          </p>
        </div>

        <div className="rounded-lg border bg-card p-8 shadow-sm">
          {/* 안내 메시지 */}
          <div className="mb-4 rounded-md bg-blue-50 dark:bg-blue-950 p-3 text-sm text-blue-800 dark:text-blue-200">
            <p className="font-medium mb-1">비밀번호 변경 안내</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>입력하신 이메일로 비밀번호 변경 링크가 전송됩니다.</li>
              <li>소셜 로그인 계정도 비밀번호를 추가할 수 있습니다.</li>
              <li>링크는 24시간 동안 유효합니다.</li>
            </ul>
          </div>
          <form
            action={requestFormAction}
            noValidate
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                name="email"
                type="text"
                placeholder="example@mail.com"
                inputMode="email"
                className="h-12"
              />
            </div>

            {requestState?.error && (
              <p className="text-sm text-destructive">{requestState.error}</p>
            )}

            {requestState?.success && (
              <p className="text-sm text-green-600">이메일로 변경 링크가 전송되었습니다. 메일함을 확인해주세요.</p>
            )}

            <SubmitButton className="w-full h-12">
              비밀번호 변경 링크 전송
            </SubmitButton>
          </form>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          계정이 있다면?{' '}
          <Link href="/login" className="font-medium text-foreground hover:underline">
            로그인
          </Link>
        </p>
      </div>
    </div>
  )
}