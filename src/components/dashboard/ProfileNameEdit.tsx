'use client';

import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Pencil} from 'lucide-react';
import type {Database} from '@/lib/database.types';
import {EditProfileForm} from '@/components/dashboard/EditProfileForm';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface ProfileNameEditProps {
  profile: Profile;
}

/**
 * 프로필 이름 표시 및 편집 컴포넌트
 * - 기본: 이름 표시 + 편집 아이콘
 * - 편집 모드: EditProfileForm 표시
 */
export function ProfileNameEdit({profile}: ProfileNameEditProps) {
  const [isEditing, setIsEditing] = useState(false);

  // 편집 모드일 때
  if (isEditing) {
    return (
      <div className="sm:col-span-3">
        <EditProfileForm
          profile={profile}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  // 기본 표시 모드
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      <dt className="text-sm font-medium text-muted-foreground">이름</dt>
      <dd className="sm:col-span-2 text-sm text-foreground flex items-center gap-2">
        {profile?.full_name || '-'}
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => setIsEditing(true)}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      </dd>
    </div>
  );
}
