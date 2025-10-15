import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LogoutButton } from '@/components/dashboard/LogoutButton'
import Link from 'next/link'
import { KeyRound } from 'lucide-react'

export default async function Settings() {
  const supabase = await createClient()

  // 사용자 정보 조회
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 프로필 정보 조회
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // 이니셜 생성 (아바타 fallback용)
  const getInitials = (name: string | null, email: string) => {
    if (name) {
      return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    }
    return email[0].toUpperCase()
  }

  // 가입일 포맷팅
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  // 소셜 로그인 제공자 확인
  const provider = user.app_metadata?.provider as string | undefined
  const isGoogleLinked = provider === 'google'

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">설정</h1>
        <p className="text-gray-600 mt-2">
          프로필 정보 및 계정 설정을 관리합니다.
        </p>
      </div>

      {/* 프로필 정보 섹션 */}
      <Card>
        <CardHeader>
          <CardTitle>프로필 정보</CardTitle>
          <CardDescription>회원님의 기본 정보를 확인하세요.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 아바타 */}
          <div className="flex items-center gap-4">
            <Avatar className="size-20">
              <AvatarImage src={profile?.avatar_url || undefined} />
              <AvatarFallback className="text-lg">
                {getInitials(profile?.full_name || null, user.email || '')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="text-xl font-semibold">
                {profile?.full_name || '이름 없음'}
              </h3>
              <p className="text-sm text-gray-600">{user.email}</p>
            </div>
          </div>

          <Separator />

          {/* 정보 리스트 */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm font-medium text-gray-600">이름</dt>
              <dd className="sm:col-span-2 text-sm text-gray-900">
                {profile?.full_name || '-'}
              </dd>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm font-medium text-gray-600">이메일</dt>
              <dd className="sm:col-span-2 text-sm text-gray-900">
                {user.email}
              </dd>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm font-medium text-gray-600">가입일</dt>
              <dd className="sm:col-span-2 text-sm text-gray-900">
                {profile?.created_at
                  ? formatDate(profile.created_at)
                  : '-'}
              </dd>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm font-medium text-gray-600">계정 연동</dt>
              <dd className="sm:col-span-2">
                {isGoogleLinked ? (
                  <Badge variant="secondary" className="gap-1.5">
                    <svg className="size-3.5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Google 계정 연동
                  </Badge>
                ) : (
                  <Badge variant="outline">이메일 계정</Badge>
                )}
              </dd>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 계정 설정 섹션 */}
      <Card>
        <CardHeader>
          <CardTitle>계정 설정</CardTitle>
          <CardDescription>
            비밀번호 변경 및 로그아웃을 할 수 있습니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 비밀번호 변경 */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">비밀번호 변경</h4>
              <p className="text-sm text-gray-600">
                계정의 비밀번호를 변경합니다.
              </p>
            </div>
            <Link href="/reset-password">
              <Button variant="outline" size="sm">
                <KeyRound className="h-4 w-4" />
                변경하기
              </Button>
            </Link>
          </div>

          <Separator />

          {/* 로그아웃 */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">로그아웃</h4>
              <p className="text-sm text-gray-600">
                현재 세션에서 로그아웃합니다.
              </p>
            </div>
            <LogoutButton />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}