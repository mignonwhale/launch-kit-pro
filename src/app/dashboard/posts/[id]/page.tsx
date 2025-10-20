import Link from 'next/link';
import Image from 'next/image';
import {ArrowLeft, Pencil} from 'lucide-react';
import {Button} from "@/components/ui/button";
import {deletePost, getPost} from "@/app/actions/post";

interface PostPageProps {
  params: {
    id: string;
  };
}

  export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params;
  const {post, isAuthor} = await getPost(id);

    /**
     * form action(클라이언트)으로 넘겨지기 때문에 서버액션을 명시해줘야 함.
     * handleDelete = server action
     * @param formData
     */
  async function handleDelete(formData: FormData) {
    'use server';
    if(formData) {
      const postId = formData.get('postId')?.toString() || ''
      await deletePost(postId);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* 헤더 */}
      <header className="bg-background border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard/posts"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft size={20} />
              목록으로
            </Link>
            {isAuthor && (
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/posts/${id}/edit`}
                  className="flex items-center gap-2 px-4 py-2 text-foreground hover:bg-accent rounded-lg transition-colors"
                >
                  <Pencil size={16} />
                  수정
                </Link>
                {/*<Button onClick={() => deletePost(id)}>삭제</Button>*/}
                <form action={handleDelete}>
                  <input type="hidden" name="postId" value={id} />
                  <Button>삭제</Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-8">
        <article className="bg-card rounded-xl shadow-sm border p-8">
          {/* 제목 */}
          <h1 className="text-4xl font-bold text-foreground mb-4">
            {post.title}
          </h1>

          {/* 메타 정보 */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8 pb-8 border-b">
            <div className="flex items-center gap-2">
              {post.author?.avatar_url ? (
                <Image
                  src={post.author.avatar_url}
                  alt="프로필"
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                  {post.author?.email?.[0].toUpperCase()}
                </div>
              )}
              <div>
                <div className="font-medium text-foreground">
                  {post.author?.full_name || post.author?.email}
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
            className="tiptap ProseMirror"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </article>
      </main>
    </div>
  );
}
