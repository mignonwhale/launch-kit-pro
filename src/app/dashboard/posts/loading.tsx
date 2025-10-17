import { Skeleton } from '@/components/ui/skeleton'

/**
 * 게시물 목록 페이지 로딩 상태
 *
 * Next.js의 loading.tsx 파일로, 페이지 로딩 중 Suspense fallback으로 자동 사용됨
 *
 * 구조:
 * - 헤더 (제목 + 개수 + 버튼)
 * - 테이블 (제목, 상태, 작성일, 작업)
 */
export default function PostsLoading() {
  return (
    <div className="space-y-6">
      {/* 헤더 skeleton */}
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-9 w-32" /> {/* 제목 */}
          <Skeleton className="h-5 w-40 mt-1" /> {/* 게시물 개수 */}
        </div>
        <Skeleton className="h-11 w-44" /> {/* 새 게시물 작성 버튼 */}
      </div>

      {/* 테이블 skeleton */}
      <div className="bg-card rounded-lg border">
        {/* 테이블 헤더 */}
        <div className="border-b p-4">
          <div className="flex gap-4">
            <Skeleton className="h-5 w-[50%]" /> {/* 제목 */}
            <Skeleton className="h-5 w-[15%]" /> {/* 상태 */}
            <Skeleton className="h-5 w-[20%]" /> {/* 작성일 */}
            <Skeleton className="h-5 w-[15%]" /> {/* 작업 */}
          </div>
        </div>

        {/* 테이블 행 skeleton */}
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="border-b p-4 last:border-b-0">
            <div className="flex items-center gap-4">
              <div className="w-[50%] space-y-2">
                <Skeleton className="h-5 w-full" /> {/* 제목 */}
                <Skeleton className="h-4 w-3/4" /> {/* excerpt */}
              </div>
              <Skeleton className="h-6 w-[15%] rounded-full" /> {/* 상태 뱃지 */}
              <Skeleton className="h-5 w-[20%]" /> {/* 날짜 */}
              <div className="w-[15%] flex justify-end gap-2">
                <Skeleton className="h-8 w-8 rounded" /> {/* 보기 버튼 */}
                <Skeleton className="h-8 w-8 rounded" /> {/* 수정 버튼 */}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
