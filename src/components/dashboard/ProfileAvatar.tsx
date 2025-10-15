'use client';

import {useActionState, useState, useTransition} from 'react';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Loader2, Upload} from 'lucide-react';
import type {Database} from '@/lib/database.types';
import {uploadAvatarAction} from "@/app/actions/profile";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";

type Profile = Database['public']['Tables']['profiles']['Row']

interface ProfileAvatarProps {
  profile: Profile;
}

/**
 * 아바타 이미지 파일 업로드
 * - useActionState로 에러 처리
 * - useTransition으로 로딩 상태 관리
 * - FormData 변환 없이 File 직접 전달
 */
export default function ProfileAvatar({profile}: ProfileAvatarProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(
    profile.avatar_url
  );

  // Wrapper 함수: File을 직접 받아서 uploadAvatarAction 호출
  const uploadAvatar = async (prevState: { error: string | null }, file: File) => {
    return await uploadAvatarAction(profile.id, file);
  };

  // useActionState로 에러 상태 관리
  const [state, formAction] = useActionState(uploadAvatar, {error: ''});

  // useTransition으로 로딩 상태 관리
  const [isPending, startTransition] = useTransition();

  // 미리보기 및 업로드
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. 이미지 미리보기
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // 2. startTransition으로 감싸서 formAction 호출
    //    - FormData 변환 없이 File 직접 전달
    //    - 에러는 state.error로 받음
    startTransition(() => {
      formAction(file);
    });
  };

  // 이니셜 생성 (아바타 fallback용)
  const getInitials = (name: string | null, email: string) => {
    if (name) {
      return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return email[0].toUpperCase();
  };


  return (
    <div className="space-y-4">
      <div className="flex justify-center">
        <div className="relative">
          <Avatar className="size-50 border">
            <AvatarImage src={imagePreview || undefined}/>
            <AvatarFallback className="text-lg">
              {getInitials(profile.full_name, profile.email)}
            </AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-2 left-30">
            <Label
              htmlFor="avatar"
              className={`inline-flex h-3 cursor-pointer items-center justify-center rounded-xl border border-input bg-background px-2 py-3 text-xs font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isPending ? (
                <Loader2 className="h-3 w-3 animate-spin"/>
              ) : (
                <Upload className="h-3 w-3"/>
              )}
            </Label>
            <Input
              id="avatar"
              name="avatar"
              type="file"
              accept="image/jpeg, image/png, image/gif"
              onChange={handleImageChange}
              disabled={isPending}
              className="hidden"
            />
          </div>
        </div>
      </div>
      <div className="flex justify-center">
        {/* 서버 에러 표시 */}
        {state?.error && (
          <p className="text-sm text-destructive">{state.error}</p>
        )}
      </div>
    </div>
  );
}