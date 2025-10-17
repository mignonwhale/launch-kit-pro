import { Skeleton } from '@/components/ui/skeleton'

/**
 * 게시물 상세 페이지 로딩 상태
 *
 * Next.js의 loading.tsx 파일로, 페이지 로딩 중 Suspense fallback으로 자동 사용됨
 *
 * 구조:
 * - 헤더 (뒤로가기 + 수정/삭제 버튼)
 * - 아티클 (제목 + 메타 정보 + 본문)
 */
export default function PostDetailLoading() {
  return (
    <div className="min-h-screen bg-background">
      {/* 헤더 skeleton */}
      <header className="bg-background border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-24" /> {/* 목록으로 버튼 */}
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-16" /> {/* 수정 버튼 */}
              <Skeleton className="h-9 w-16" /> {/* 삭제 버튼 */}
            </div>
          </div>
        </div>
      </header>

      {/* 본문 skeleton */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <article className="bg-card rounded-xl shadow-sm border p-8">
          {/* 제목 skeleton */}
          <Skeleton className="h-10 w-3/4 mb-4" />

          {/* 메타 정보 skeleton */}
          <div className="flex items-center gap-4 mb-8 pb-8 border-b">
            <Skeleton className="h-10 w-10 rounded-full" /> {/* 아바타 */}
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" /> {/* 작성자 */}
              <Skeleton className="h-4 w-32" /> {/* 날짜 */}
            </div>
          </div>

          {/* 본문 skeleton */}
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <div className="pt-4">
              <Skeleton className="h-64 w-full rounded-lg" /> {/* 이미지 */}
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </article>
      </main>
    </div>
  )
}