'use client';

import {Button} from '@/components/ui/button';
import {useFormStatus} from "react-dom";

interface SubmitButtonProps {
  children: React.ReactNode
  className?: string
  // pending?: boolean
}

/**
 * Server Action 제출 버튼
 * - useFormStatus로 자동 로딩 상태 관리
 * - 제출 중에는 버튼 비활성화 및 로딩 표시
 */
export function SubmitButton({ children, className/*, pending */}: SubmitButtonProps) {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      disabled={pending}
      className={className}
    >
      {pending ? '처리 중...' : children}
    </Button>
  )
}
