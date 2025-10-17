import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

/**
 * 설정 페이지 로딩 상태
 *
 * Next.js의 loading.tsx 파일로, 페이지 로딩 중 Suspense fallback으로 자동 사용됨
 *
 * 구조:
 * - 헤더 (제목 + 설명)
 * - 프로필 정보 카드
 * - 계정 설정 카드
 */
export default function SettingsLoading() {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* 헤더 skeleton */}
      <div>
        <Skeleton className="h-9 w-32" /> {/* 제목 */}
        <Skeleton className="h-5 w-80 mt-2" /> {/* 설명 */}
      </div>

      {/* 프로필 정보 카드 */}
      <Card>
        <CardHeader>
          <CardTitle>프로필 정보</CardTitle>
          <CardDescription>회원님의 기본 정보를 확인하세요.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 아바타 섹션 skeleton */}
          <div className="flex items-center gap-6">
            <Skeleton className="h-24 w-24 rounded-full" /> {/* 아바타 */}
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" /> {/* 텍스트 */}
              <Skeleton className="h-9 w-40" /> {/* 버튼 */}
            </div>
          </div>

          <Separator />

          {/* 정보 리스트 skeleton */}
          <div className="space-y-4">
            {/* 이름 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Skeleton className="h-5 w-20" /> {/* 레이블 */}
              <div className="sm:col-span-2 flex items-center gap-2">
                <Skeleton className="h-5 w-40" /> {/* 값 */}
                <Skeleton className="h-8 w-16" /> {/* 수정 버튼 */}
              </div>
            </div>

            {/* 이메일 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-56 sm:col-span-2" />
            </div>

            {/* 가입일 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-44 sm:col-span-2" />
            </div>

            {/* 계정 연동 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-6 w-36 sm:col-span-2 rounded-full" /> {/* 뱃지 */}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 계정 설정 카드 */}
      <Card>
        <CardHeader>
          <CardTitle>계정 설정</CardTitle>
          <CardDescription>
            비밀번호 변경 및 로그아웃을 할 수 있습니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 비밀번호 변경 skeleton */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" /> {/* 제목 */}
              <Skeleton className="h-4 w-48" /> {/* 설명 */}
            </div>
            <Skeleton className="h-9 w-24" /> {/* 버튼 */}
          </div>

          <Separator />

          {/* 로그아웃 skeleton */}
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-52" />
            </div>
            <Skeleton className="h-9 w-24" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}