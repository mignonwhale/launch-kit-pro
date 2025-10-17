import {getPost} from "@/app/actions/post";
import EditPostForm from './edit-post-form';
import Link from 'next/link';
import {Button} from '@/components/ui/button';

/**
 * 게시물 수정 페이지 (Server Component)
 * - 데이터 로드
 * - 권한 체크
 * - 에러 처리
 */
export default async function EditPostPage({params}: { params: { id: string } }) {
  // 게시물 조회
  const p = await params;
  const {post, isAuthor, error} = await getPost(p.id);

  // 게시물 검증
  if (error || !post) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">404</h2>
          <p className="text-muted-foreground">게시물을 찾을 수 없습니다.</p>
          <Link href="/dashboard/posts">
            <Button className="mt-4">목록으로 돌아가기</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!isAuthor) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">403</h2>
          <p className="text-muted-foreground">게시물을 수정할 권한이 없습니다.</p>
          <Link href="/dashboard/posts">
            <Button className="mt-4">목록으로 돌아가기</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Client Component로 데이터 전달
  return <EditPostForm post={post}/>;
}