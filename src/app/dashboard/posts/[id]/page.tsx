import {notFound} from 'next/navigation';
import Link from 'next/link';
import {ArrowLeft, Pencil} from 'lucide-react';
import {Button} from "@/components/ui/button";

interface PostPageProps {
  params: {
    id: string;
  };
}

export default async function PostPage({ params }: PostPageProps) {
  // todo server action : 게시물 조회
  // todo 작성자 + 로그인한 사람 비교
  const isAuthor = true; // todo 임시코드

  const post: any = {}
  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard/posts"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft size={20} />
              목록으로
            </Link>
            {isAuthor && (
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/posts/${params.id}/edit`}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Pencil size={16} />
                  수정
                </Link>
                <Button>삭제</Button>
                {/*<DeletePostButton postId={post.id} />   todo server action으로 변경 */}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 게시물 내용 */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <article className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          {/* 제목 */}
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {post.title}
          </h1>

          {/* 메타 정보 */}
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-8 pb-8 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                {post.author?.email?.[0].toUpperCase()}
              </div>
              <div>
                <div className="font-medium text-gray-900">
                  {post.author?.email}
                </div>
                <div className="text-xs">
                  {new Date(post.created_at).toLocaleDateString('ko-KR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>
            </div>
            <span className="px-3 py-1 bg-gray-100 rounded text-gray-700">
              {post.category}
            </span>
          </div>

          {/* 본문 */}
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* 태그 */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag: string, index: number) => (
                  <Link
                    key={index}
                    href={`/dashboard/posts?tag=${tag}`}
                    className="px-3 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-full text-sm transition-colors"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </main>
    </div>
  );
}
