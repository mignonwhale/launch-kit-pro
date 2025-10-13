import Link from 'next/link';
import {ArrowLeft, Pencil} from 'lucide-react';
import {Button} from "@/components/ui/button";
import {deletePost, getPost} from "@/app/actions/post";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";

interface PostPageProps {
  params: {
    id: string;
  };
}

  export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params;
  const {post, isAuthor} = await getPost(id);

  async function handleDelete(formData: FormData) {
    'use server';
    // todo 분기 체크
    if(formData) {
      const postId = formData.get('id')?.toString() || ''
      await deletePost(postId);
      revalidatePath('/dashboard/posts');
      redirect('/dashboard/posts');
    }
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
                  href={`/dashboard/posts/${id}/edit`}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Pencil size={16} />
                  수정
                </Link>
                {/*<Button onClick={() => deletePost(id)}>삭제</Button>*/}
                <form action={handleDelete}>
                  <input type="hidden" name="id" value={id} />
                  <Button>삭제</Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </header>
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
              {post.author?.email?.[0].toUpperCase()}   {/* todo 프로필 연결 */}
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
          </div>

          {/* 본문 */}
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </article>
      </main>
    </div>
  );
}
