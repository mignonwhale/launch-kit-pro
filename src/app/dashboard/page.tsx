import { createClient } from '@/lib/supabase/server'
import { FileText, CheckCircle2, FileEdit, Archive, Plus } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { RecentPosts } from '@/components/dashboard/RecentPosts'
import { getPostsStats, getPosts } from '@/app/actions/post'

export default async function Dashboard() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 통계 조회
  const { stats } = await getPostsStats()

  // 최근 게시물 조회
  const { posts } = await getPosts()

  return (
    <div className="space-y-8">
      {/* 환영 섹션 */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          안녕하세요, {user?.user_metadata?.full_name ? user?.user_metadata?.full_name : user?.email?.split('@')[0]}님!
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2">
          {new Date().toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long',
          })}
        </p>
      </div>

      {/* 빠른 액션 */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <Link href="/dashboard/posts/new" className="flex-1 sm:flex-none">
          <Button size="lg" className="gap-2 w-full sm:w-auto">
            <Plus className="h-5 w-5" />
            새 게시물 작성
          </Button>
        </Link>
        <Link href="/dashboard/posts" className="flex-1 sm:flex-none">
          <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
            <FileText className="h-5 w-5" />
            게시물 관리
          </Button>
        </Link>
      </div>

      {/* 통계 카드 */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="전체 게시물"
            value={stats.total}
            icon={FileText}
            colorClass="text-blue-600"
            description="작성한 모든 게시물"
          />
          <StatsCard
            title="발행됨"
            value={stats.published}
            icon={CheckCircle2}
            colorClass="text-green-600"
            description="공개된 게시물"
          />
          <StatsCard
            title="임시저장"
            value={stats.draft}
            icon={FileEdit}
            colorClass="text-muted-foreground"
            description="작성 중인 게시물"
          />
          <StatsCard
            title="보관됨"
            value={stats.archived}
            icon={Archive}
            colorClass="text-orange-600"
            description="보관된 게시물"
          />
        </div>
      )}

      {/* 최근 게시물 */}
      <RecentPosts posts={posts} />
    </div>
  )
}
