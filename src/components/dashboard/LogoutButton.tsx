'use client'

import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'
import { logoutAction } from '@/app/actions/auth'
import { LogOut } from 'lucide-react'
import {useActionState} from "react";

/**
 * 로그아웃 버튼 클라이언트 컴포넌트
 * - useFormStatus로 로딩 상태 표시
 * - logoutAction (Server Action) 호출
 */
function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button
      type="submit"
      variant="destructive"
      disabled={pending}
      className="w-full sm:w-auto"
    >
      <LogOut className="h-4 w-4" />
      {pending ? '로그아웃 중...' : '로그아웃'}
    </Button>
  )
}

export function LogoutButton() {
  const [state, formAction] = useActionState(logoutAction, {error: ''});
  void state; // 명시적으로 사용하지 않음을 표시

  return (
    <form action={formAction}>
      <SubmitButton />
    </form>
  )
}