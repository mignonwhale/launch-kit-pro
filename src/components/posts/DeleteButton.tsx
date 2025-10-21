'use client';

import {useState, useActionState, useEffect} from 'react';
import {Trash2} from 'lucide-react';
import {deletePost} from '@/app/actions/post';
import {useToast} from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {Button} from "@/components/ui/button";
import {Toast} from "@/components/ui/toast";

/**
 * 게시물 삭제 버튼 컴포넌트
 * - AlertDialog로 삭제 확인 모달 표시
 * - useActionState로 로딩 상태 및 에러 처리
 * - Toast로 에러 메시지 표시
 * - deletePost Server Action 직접 호출
 *
 * @param postId - 삭제할 게시물 ID
 */
export function DeleteButton({postId}: { postId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(deletePost, {error: ''});
  const {toasts, showToast, removeToast} = useToast();

  // 에러 발생 시 Toast 표시
  useEffect(() => {
    if (state?.error) {
      showToast(state.error, 'error');
    }
  }, [state?.error, showToast]);

  return (
    <div>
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
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 size={16}/>
            삭제
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>게시물 삭제</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              정말로 이 게시물을 삭제하시겠습니까?<br/>
              게시물 삭제 시 포함된 이미지도 함께 삭제됩니다.<br/>
              이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending} className="w-full sm:w-auto">취소</AlertDialogCancel>
            <form action={formAction} className="w-full sm:w-auto">
              <input type="hidden" name="postId" value={postId}/>
              <AlertDialogAction
                type="submit"
                disabled={isPending}
                className="w-full sm:w-auto bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isPending ? '삭제 중...' : '삭제'}
              </AlertDialogAction>
            </form>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}