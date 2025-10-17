'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react'
import Link from 'next/link'

/**
 * 게시물 목록 페이지 에러 바운더리
 *
 * Next.js의 error.tsx 파일로, 페이지 렌더링 중 발생한 에러를 자동으로 잡아냄
 *
 * Props:
 * - error: Error 객체 (에러 메시지 포함)
 * - reset: 에러 상태를 리셋하고 페이지를 다시 렌더링하는 함수
 *
 * 주요 에러 시나리오:
 * - 데이터베이스 연결 실패
 * - 게시물 조회 권한 오류
 * - 네트워크 타임아웃
 */
interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function PostsError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // 에러를 콘솔에 로깅 (개발 환경에서 디버깅용)
    console.error('Posts error:', error)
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
            게시물을 불러올 수 없습니다
          </h2>
          <p className="text-muted-foreground">
            게시물 목록을 가져오는 중 오류가 발생했습니다.
            잠시 후 다시 시도해주세요.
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
          <Link href="/dashboard">
            <Button variant="outline" className="gap-2 w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4" />
              대시보드로
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}