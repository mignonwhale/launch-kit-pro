import Link from 'next/link'
import { FileText, Edit } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Database } from '@/lib/database.types'

type Post = Database['public']['Tables']['posts']['Row']

interface RecentPostsProps {
  posts: Post[]
}

const statusConfig = {
  draft: { label: '임시저장', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  published: { label: '발행됨', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  archived: { label: '보관됨', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
}

export function RecentPosts({ posts }: RecentPostsProps) {
  if (posts.length === 0) {
    return (
      <div className="bg-card rounded-lg border p-12 text-center">
        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">게시물이 없습니다</h3>
        <p className="text-muted-foreground mb-6">첫 게시물을 작성해보세요!</p>
        <Link href="/dashboard/posts/new">
          <Button>새 게시물 작성</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-lg border overflow-hidden">
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">최근 게시물</h2>
          <Link
            href="/dashboard/posts"
            className="text-sm font-medium text-primary hover:text-primary/80"
          >
            전체 보기 →
          </Link>
        </div>
      </div>
      <ul className="divide-y">
        {posts.slice(0, 5).map((post) => (
          <li key={post.id} className="px-6 py-4 hover:bg-accent/50 transition-colors">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <Link href={`/dashboard/posts/${post.id}`}>
                  <h3 className="text-base font-medium text-foreground hover:text-primary truncate">
                    {post.title}
                  </h3>
                </Link>
                <div className="flex items-center gap-3 mt-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      statusConfig[post.status].color
                    }`}
                  >
                    {statusConfig[post.status].label}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {new Date(post.created_at).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </div>
              <Link href={`/dashboard/posts/${post.id}/edit`}>
                <Button variant="ghost" size="sm">
                  <Edit className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
