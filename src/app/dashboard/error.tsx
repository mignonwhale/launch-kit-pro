'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, Home, RefreshCw } from 'lucide-react'
import Link from 'next/link'

/**
 * 대시보드 메인 페이지 에러 바운더리
 *
 * Next.js의 error.tsx 파일로, 페이지 렌더링 중 발생한 에러를 자동으로 잡아냄
 *
 * Props:
 * - error: Error 객체 (에러 메시지 포함)
 * - reset: 에러 상태를 리셋하고 페이지를 다시 렌더링하는 함수
 *
 * 참고:
 * - 반드시 Client Component여야 함 ('use client' 필수)
 * - Server Component에서 발생한 에러도 잡아냄
 * - 개발 환경에서는 에러 스택이 콘솔에 출력됨
 */
interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function DashboardError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // 에러를 콘솔에 로깅 (개발 환경에서 디버깅용)
    console.error('Dashboard error:', error)
  }, [error])

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="max-w-md w-full space-y-8 text-center">
        {/* 에러 아이콘 */}
        <div className="flex justify-center">
          <div className="rounded-full bg-destructive/10 p-6">
            <AlertCircle className="h-12 w-12 text-destructive" />
          </div>
        </div>

        {/* 에러 메시지 */}
        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-foreground">
            문제가 발생했습니다
          </h2>
          <p className="text-muted-foreground">
            대시보드를 불러오는 중 오류가 발생했습니다.
          </p>
          {process.env.NODE_ENV === 'development' && (
            <details className="mt-4 text-left">
              <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                에러 상세 정보 (개발 모드)
              </summary>
              <pre className="mt-2 p-4 bg-muted rounded-lg text-xs overflow-auto max-h-40">
                {error.message}
              </pre>
            </details>
          )}
        </div>

        {/* 액션 버튼 */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            다시 시도
          </Button>
          <Link href="/">
            <Button variant="outline" className="gap-2 w-full sm:w-auto">
              <Home className="h-4 w-4" />
              홈으로
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
