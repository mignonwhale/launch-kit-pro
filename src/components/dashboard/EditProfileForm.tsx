'use client';

import {useActionState} from 'react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import type {Database} from '@/lib/database.types';
import {updateProfileAction} from "@/app/actions/profile";

type Profile = Database['public']['Tables']['profiles']['Row']

interface EditProfileFormProps {
  profile: Profile
  onCancel?: () => void
}

/**
 * 프로필 수정 폼 컴포넌트
 * - 이름 수정
 * - updateProfileAction 연결
 */
export function EditProfileForm({ profile, onCancel }: EditProfileFormProps) {

  // Wrapper 함수: formData를 받아서 updateProfileAction 호출
  const updateProfile = async (prevState: { error: string | null }, formData: FormData) => {
    return await updateProfileAction(profile.id, formData);
  };
  const [state, formAction, isPending] = useActionState(updateProfile, { error: '' })

  return (
    <form action={formAction} className="space-y-4 noValidate">
      {/* 이름 수정 */}
      <div className="space-y-2">
        <Label htmlFor="fullName">이름</Label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          defaultValue={profile.full_name || ''}
          placeholder="이름을 입력하세요"
          maxLength={20}
          required
          className="file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive"
        />
        {!state?.error
          ? (<p className="text-xs text-gray-600">2-20자 이내로 입력하세요.</p>)
          : (<p className="text-sm text-red-500">{state.error} </p>)
        }
      </div>

      {/* 제출 버튼 */}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1 sm:flex-initial">
            취소
          </Button>
        )}
        <Button type="submit" disabled={isPending} className="flex-1 sm:flex-initial">
          {isPending ? '저장 중...' : '저장하기'}
        </Button>
      </div>
    </form>
  )
}