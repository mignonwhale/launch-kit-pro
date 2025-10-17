import { Skeleton } from '@/components/ui/skeleton'

/**
 * 대시보드 메인 페이지 로딩 상태
 *
 * Next.js의 loading.tsx 파일로, 페이지 로딩 중 Suspense fallback으로 자동 사용됨
 *
 * 구조:
 * - 환영 섹션 skeleton
 * - 빠른 액션 버튼 skeleton
 * - 통계 카드 4개 skeleton
 * - 최근 게시물 목록 skeleton
 */
export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      {/* 환영 섹션 skeleton */}
      <div>
        <Skeleton className="h-10 w-80" /> {/* 제목 */}
        <Skeleton className="h-6 w-64 mt-2" /> {/* 날짜 */}
      </div>

      {/* 빠른 액션 버튼 skeleton */}
      <div className="flex gap-4">
        <Skeleton className="h-11 w-44" /> {/* 새 게시물 작성 버튼 */}
        <Skeleton className="h-11 w-36" /> {/* 게시물 관리 버튼 */}
      </div>

      {/* 통계 카드 skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="border rounded-lg p-6 space-y-4 bg-card"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-24" /> {/* 제목 */}
              <Skeleton className="h-10 w-10 rounded-full" /> {/* 아이콘 */}
            </div>
            <Skeleton className="h-8 w-16" /> {/* 숫자 */}
            <Skeleton className="h-4 w-32" /> {/* 설명 */}
          </div>
        ))}
      </div>

      {/* 최근 게시물 섹션 skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" /> {/* "최근 게시물" 제목 */}
        <div className="border rounded-lg overflow-hidden">
          {/* 테이블 헤더 */}
          <div className="bg-muted/50 border-b px-6 py-4">
            <div className="flex gap-4">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-32" />
            </div>
          </div>
          {/* 테이블 행 skeleton */}
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="border-b px-6 py-4 last:border-b-0">
              <div className="flex items-center gap-4">
                <Skeleton className="h-5 w-72" /> {/* 제목 */}
                <Skeleton className="h-5 w-20" /> {/* 상태 */}
                <Skeleton className="h-5 w-28" /> {/* 날짜 */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
