import Link from 'next/link';
import {Edit, Eye, FileText, Plus} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from '@/components/ui/table';
import {getPosts} from '@/app/actions/post';
import type {Database} from '@/lib/database.types';

type Post = Database['public']['Tables']['posts']['Row']

// Record를 사용하여 타입 안전성 보장
const statusConfig = {
  draft: { label: '임시저장', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  published: { label: '발행됨', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  archived: { label: '보관됨', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
} as const

export default async function PostsPage() {

  // 게시물 조회
  const { posts }: {posts: Post[]} = await getPosts()

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">게시물</h1>
          <p className="text-muted-foreground mt-1">
            전체 {posts.length}개의 게시물
          </p>
        </div>
        <Link href="/dashboard/posts/new" className="sm:self-auto">
          <Button size="lg" className="gap-2 w-full sm:w-auto">
            <Plus className="h-5 w-5" />
            <span className="sm:inline">새 게시물 작성</span>
          </Button>
        </Link>
      </div>

      {/* 게시물 목록 */}
      {posts.length === 0 ? (
        <div className="bg-card rounded-lg border p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            게시물이 없습니다
          </h3>
          <p className="text-muted-foreground mb-6">첫 게시물을 작성해보세요!</p>
          <Link href="/dashboard/posts/new">
            <Button>새 게시물 작성</Button>
          </Link>
        </div>
      ) : (
        <>
          {/* 데스크톱 테이블 뷰 (lg 이상) */}
          <div className="hidden lg:block bg-card rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50%]">제목</TableHead>
                  <TableHead className="w-[15%]">상태</TableHead>
                  <TableHead className="w-[20%]">작성일</TableHead>
                  <TableHead className="w-[15%] text-right">작업</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.map((post) => (
                  <TableRow key={post.id} className="hover:bg-accent/50">
                    <TableCell>
                      <Link
                        href={`/dashboard/posts/${post.id}`}
                        className="font-medium text-foreground hover:text-primary line-clamp-1"
                      >
                        {post.title}
                      </Link>
                      {post.excerpt && (
                        <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                          {post.excerpt}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          statusConfig[post.status].color
                        }`}
                      >
                        {statusConfig[post.status].label}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(post.created_at).toLocaleDateString('ko-KR', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/dashboard/posts/${post.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/dashboard/posts/${post.id}/edit`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* 모바일 카드 뷰 (lg 미만) */}
          <div className="lg:hidden space-y-4">
            {posts.map((post) => (
              <div
                key={post.id}
                className="bg-card rounded-lg border p-4 hover:bg-accent/50 transition-colors"
              >
                <div className="space-y-3">
                  {/* 제목 */}
                  <Link
                    href={`/dashboard/posts/${post.id}`}
                    className="block"
                  >
                    <h3 className="font-medium text-foreground hover:text-primary line-clamp-2">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {post.excerpt}
                      </p>
                    )}
                  </Link>

                  {/* 상태 및 날짜 */}
                  <div className="flex items-center gap-3">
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

                  {/* 액션 버튼 */}
                  <div className="flex items-center gap-2 pt-2 border-t">
                    <Link href={`/dashboard/posts/${post.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full gap-2">
                        <Eye className="h-4 w-4" />
                        보기
                      </Button>
                    </Link>
                    <Link href={`/dashboard/posts/${post.id}/edit`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full gap-2">
                        <Edit className="h-4 w-4" />
                        수정
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
