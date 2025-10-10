import Link from 'next/link'
import { Plus, FileText, Edit, Trash2, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getPosts } from '@/app/actions/post'
import type { Database } from '@/lib/database.types'

// PostStatus 타입 추출
type PostStatus = Database['public']['Tables']['posts']['Row']['status']

// Record를 사용하여 타입 안전성 보장
const statusConfig: Record<PostStatus, { label: string; color: string }> = {
  draft: { label: '임시저장', color: 'bg-gray-100 text-gray-700' },
  published: { label: '발행됨', color: 'bg-green-100 text-green-700' },
  archived: { label: '보관됨', color: 'bg-orange-100 text-orange-700' },
} as const

export default async function PostsPage() {

  // 게시물 조회
  const { posts } = await getPosts()

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">게시물</h1>
          <p className="text-gray-600 mt-1">
            전체 {posts.length}개의 게시물
          </p>
        </div>
        <Link href="/dashboard/posts/new">
          <Button size="lg" className="gap-2">
            <Plus className="h-5 w-5" />
            새 게시물 작성
          </Button>
        </Link>
      </div>

      {/* 게시물 목록 */}
      {posts.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            게시물이 없습니다
          </h3>
          <p className="text-gray-600 mb-6">첫 게시물을 작성해보세요!</p>
          <Link href="/dashboard/posts/new">
            <Button>새 게시물 작성</Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200">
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
                <TableRow key={post.id} className="hover:bg-gray-50">
                  <TableCell>
                    <Link
                      href={`/dashboard/posts/${post.id}`}
                      className="font-medium text-gray-900 hover:text-blue-600 line-clamp-1"
                    >
                      {post.title}
                    </Link>
                    {post.excerpt && (
                      <p className="text-sm text-gray-500 line-clamp-1 mt-1">
                        {post.excerpt}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    {/*<span*/}
                    {/*  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${*/}
                    {/*    statusConfig[post.status].color*/}
                    {/*  }`}*/}
                    {/*>*/}
                    {/*  {statusConfig[post.status].label}*/}
                    {/*</span>*/}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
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
      )}
    </div>
  )
}
