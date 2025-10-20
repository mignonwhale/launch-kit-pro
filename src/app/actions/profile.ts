'use server';

import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import {uploadImage} from "@/app/actions/post";
import {deleteImage, extractPathFromUrl} from "@/lib/post-server-utils";
import {revalidatePath} from "next/cache";
import {z} from 'zod';

const AVATAR_BUCKET = 'avatars'

/**
 * 프로필 조회
 */
export async function getProfileAction() {
  const supabase = await createClient()

  // 사용자 정보 조회
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 프로필 정보 조회
  const { error, data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if(error) {
    console.error('Error fetching profile:', error)
    return {error: '프로필정보가 없습니다. 로그인을 해 주세요.', profile: null, user: null}
  }

  return {error: null, profile: profile, user: user}
}

/**
 * 아바타 이미지 업로드
 * @param profileId
 * @param file
 */
export async function uploadAvatarAction(profileId: string, file: File) {
  const supabase = await createClient()
  // 사용자 정보 조회
  const {data: { user }} = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  if(!file) {
    return {error: '아바타 이미지 파일이 없습니다.'}
  }

  // 기존 아바타 조회
  const {data} = await supabase.from('profiles').select('avatar_url').eq('id', profileId).single()
  const avartarUrls: string[] = data?.avatar_url != null ? [ data?.avatar_url ] : [];

  if(avartarUrls && avartarUrls.length > 0) {
    const deleteImagePath = extractPathFromUrl(AVATAR_BUCKET, avartarUrls)
    // storage 기존 아바타 삭제
    await deleteImage(AVATAR_BUCKET, deleteImagePath)
  }

  // 신규 아바타이미지 storage 업로드
  const {error, url} = await uploadImage(AVATAR_BUCKET, profileId, file)
  if(error) {
    return {error: '아바타 이미지 업로드에 실패했습니다.'}
  }

  // profile 업데이트
  const {error: updateError} = await supabase.from('profiles').update({avatar_url: url}).eq('id', profileId)
  if(updateError) {
    return {error: '프로필에 아바타url 저장에 실패했습니다.'}
  }

  // 캐시 갱신 및 리다이렉트
  revalidatePath('/dashboard/settings');
  redirect('/dashboard/settings');
}


const updateProfileSchema = z.object({
  id: z.uuid({message: '유효하지 않은 프로필 ID입니다.'}),
  full_name: z.string().min(2, '이름을 입력해주세요.').max(20, '이름은 20자 이하로 입력해주세요.'),
});

/**
 * 프로필 정보 업데이트
 * @param profileId
 * @param formData
 */
export async function updateProfileAction(profileId: string, formData: FormData) {
  const supabase = await createClient()
  // 사용자 정보 조회
  const {data: { user }} = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // 기존 프로필 조회 (권한 체크)
  const {data: existingProfile, error: fetchError} = await supabase
    .from('profiles')
    .select('*')
    .eq('id', profileId)
    .single();

  if (fetchError || !existingProfile) {
    return {error: '프로필을 찾을 수 없습니다.'};
  }

  // 작성자 권한 체크
  if (existingProfile.id !== user.id) {
    return {error: '프로필을 수정할 권한이 없습니다.'};
  }

  // formData 안전 추출 (항상 문자열로 변환)
  const rawData = {
    id: profileId,
    full_name: formData.get('fullName')?.toString() ?? '',
  };

  // Zod 검증
  const validated = updateProfileSchema.safeParse(rawData);
  if (!validated.success) {
    const errors = z.treeifyError(validated.error);
    return {
      error:
        errors.properties?.full_name?.errors[0] ||
        'Invalid input',
    };
  }

  // 검증된 데이터
  const updateData = {
    full_name: validated.data.full_name,
  }

  // profile 업데이트
  const {error: updateError} = await supabase.from('profiles').update(updateData).eq('id', profileId)
  if(updateError) {
    return {error: '프로필 수정에 실패했습니다.'}
  }

  // 캐시 갱신 및 리다이렉트
  revalidatePath('/dashboard/settings');
  redirect('/dashboard/settings');
}