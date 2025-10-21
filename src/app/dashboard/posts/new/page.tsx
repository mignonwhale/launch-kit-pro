'use client';

import {useActionState, useState, useEffect} from 'react';
import {ArrowLeft, Save} from 'lucide-react';
import Link from 'next/link';
import {SimpleEditor} from '@/components/tiptap-templates/simple/simple-editor';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from '@/components/ui/select';
import {createPostAction} from "@/app/actions/post";

import {SubmitButton} from "@/components/auth/SubmitButton";
import {extractTextFromHtml, extractBlobUrls} from "@/lib/post-utils";
import {Toast} from "@/components/ui/toast";
import {useToast} from "@/hooks/use-toast";
import {useRouter} from "next/navigation";
import {Checkbox} from "@/components/ui/checkbox";


export default function NewPostPage() {

  // 페이지 로드 시 postId 미리 생성
  const [postId] = useState(() => crypto.randomUUID());
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);  // Checkbox 상태
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('draft');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [imageMap, setImageMap] = useState<Map<string, File>>(new Map()); // blob URL -> File 매핑

  const createPostwithId = async (prevState: { error: string | null }, formData: FormData) => {
    // Map을 배열로 변환하여 FormData에 추가
    const blobUrls: string[] = [];
    const files: File[] = [];
    imageMap.forEach((file, blobUrl) => {
      blobUrls.push(blobUrl);
      files.push(file);
    });

    // FormData에 추가
    blobUrls.forEach((url) => formData.append('blobUrls', url));
    files.forEach((file) => formData.append('files', file));

    return await createPostAction(prevState, formData, postId);
  }
  const [state, formAction, isPending] = useActionState(createPostwithId, {error: ''});

  const router = useRouter();
  const {toasts, showToast, removeToast} = useToast();

  /**
   * 이미지 추가 핸들러 (에디터에서 호출)
   */
  const handleImageAdd = (file: File, blobUrl: string) => {
    setImageMap((prev) => new Map(prev).set(blobUrl, file));
  };

  /**
   * 제목 검증
   */
  const validateTitle = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) {
      return '제목을 입력해주세요.';
    }
    if (trimmed.length > 200) {
      return '제목은 200자 이하로 입력해주세요.';
    }
    return '';
  };

  /**
   * 콘텐츠 검증 (HTML → 순수 텍스트)
   */
  const validateContent = (html: string): string => {
    const textOnly = extractTextFromHtml(html);
    if (textOnly.length < 10) {
      return '내용은 최소 10자 이상이어야 합니다.';
    }
    return '';
  };

  /**
   * 폼 제출 전 최종 검증
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    const titleError = validateTitle(title);
    const contentError = validateContent(content);

    // 검증 실패 시 제출 차단 + Toast 표시
    if (titleError || contentError) {
      e.preventDefault();
      const errorMessage = titleError || contentError;
      showToast(errorMessage, 'error');
      return;
    }
  };

  /**
   * 서버 에러 감지 시 Toast 표시
   */
  useEffect(() => {
    if (state?.error) {
      showToast(state.error, 'error');
    }
  }, [state?.error, showToast]);

  /**
   * 변경사항 추적
   */
  useEffect(() => {
    if (title || content) {
      setHasUnsavedChanges(true);
    }
  }, [title, content]);

  /**
   * 페이지 이탈 시 확인 (브라우저 뒤로가기, 새로고침 등)
   */
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = ''; // Chrome에서 필요
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  /**
   * 취소 버튼 클릭 핸들러
   */
  const handleCancel = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (hasUnsavedChanges) {
      e.preventDefault();
      const confirmed = window.confirm(
        '작성 중인 내용이 저장되지 않습니다. 정말로 나가시겠습니까?'
      );

      if (confirmed) {
        // Blob URL 해제
        const blobUrls = extractBlobUrls(content);
        blobUrls.forEach((url) => URL.revokeObjectURL(url));

        router.push('/dashboard/posts');
      }
    }
  };

  /**
   * 컴포넌트 언마운트 시 Blob URL 해제
   */
  useEffect(() => {
    return () => {
      // 컴포넌트 언마운트 시 모든 Blob URL 해제
      const blobUrls = extractBlobUrls(content);
      blobUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [content]);

  return (
    <div className="space-y-6">
      {/* Toast Container */}
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onClose={() => removeToast(toast.id)}
        />
      ))}

      {/* 헤더 */}
      <div className="flex items-center gap-3 sm:gap-4">
        <Link href="/dashboard/posts">
          <Button variant="ghost" size="icon" onClick={(e) => handleCancel(e)}>
            <ArrowLeft className="h-5 w-5"/>
          </Button>
        </Link>
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">새 게시물 작성</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Tiptap 에디터로 리치 콘텐츠를 작성하세요</p>
        </div>
      </div>

      <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-6">
        {/* 제목 및 상태 */}
        <div className="bg-card rounded-lg border p-4 sm:p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">제목</Label>
            <Input
              id="title"
              name="title"
              placeholder="게시물 제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isPending}
              required
              className="text-base sm:text-lg"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">상태</Label>
            <Select value={status} name="status" onValueChange={(value: never) => setStatus(value)} disabled={isPending}>
              <SelectTrigger id="status" className="w-full sm:w-[200px]">
                <SelectValue placeholder="상태 선택"/>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">임시저장</SelectItem>
                <SelectItem value="published">발행</SelectItem>
                <SelectItem value="archived">보관</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {status === 'draft' && '작성 중인 게시물입니다'}
              {status === 'published' && '공개된 게시물입니다'}
              {status === 'archived' && '보관된 게시물입니다'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="isPinned"
              checked={isPinned}
              onCheckedChange={(checked) => setIsPinned(checked === true)}
              disabled={isPending}
            />
            <Label htmlFor="isPinned" className="text-sm sm:text-base">목록 상단 고정</Label>
          </div>
        </div>

        {/* 에디터 */}
        <input type="hidden" name="content" value={content}/>
        <input type="hidden" name="postId" value={postId}/>
        <input type="hidden" name="isPinned" value={isPinned ? 'true' : 'false'}/>
        <div className="bg-card rounded-lg border overflow-hidden">
          <div className="border-b px-4 sm:px-6 py-3 bg-muted">
            <Label>본문</Label>
          </div>
          <div className="p-4 sm:p-6">
            <SimpleEditor
              initialContent={content}
              onChange={setContent}
              onImageAdd={handleImageAdd}
              disabled={isPending}
            />
          </div>
        </div>

        {/*하단 액션*/}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <Link href="/dashboard/posts" className="order-2 sm:order-1">
            <Button type="button" variant="outline" onClick={handleCancel} disabled={isPending} className="w-full sm:w-auto">
              취소
            </Button>
          </Link>
          <div className="order-1 sm:order-2">
            <SubmitButton className="w-full sm:w-auto">
              <Save className="h-4 w-4"/>저장
            </SubmitButton>
          </div>
        </div>
      </form>
    </div>
  );
}
