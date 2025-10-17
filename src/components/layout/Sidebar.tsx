'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {cn} from '@/lib/utils';
import {FileText, Home, LogOut, Settings} from 'lucide-react';
import {logoutAction} from '@/app/actions/auth';
import {useActionState} from 'react';
import {Sheet, SheetContent, SheetHeader, SheetTitle,} from '@/components/ui/sheet';

const navigation = [
  { name: '대시보드', href: '/dashboard', icon: Home },
  { name: '게시물', href: '/dashboard/posts', icon: FileText },
  { name: '설정', href: '/dashboard/settings', icon: Settings },
]

interface SidebarProps {
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

/**
 * 사이드바 컴포넌트
 *
 * 반응형 동작:
 * - 데스크톱 (lg+): 고정 사이드바
 * - 모바일: Sheet 드로어 사이드바
 *
 * Props:
 * - sidebarOpen: 모바일 사이드바 열림/닫힘 상태
 * - setSidebarOpen: 상태 변경 함수
 */
export function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const pathname = usePathname()
  const [state, formAction] = useActionState(logoutAction, { error: '' })
  void state;

  // 사이드바 내용 컴포넌트 (데스크톱/모바일 공통)
  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r bg-background px-6">
      {/* 로고 */}
      <div className="flex h-16 shrink-0 items-center justify-between">
        <Link
          href="/dashboard"
          className="text-2xl font-bold"
          onClick={() => isMobile && setSidebarOpen(false)}
        >
          LaunchKit
        </Link>
      </div>

      {/* 네비게이션 */}
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
          <li>
            <ul role="list" className="-mx-2 space-y-1">
              {navigation.map((item) => {
                // 정확한 경로 매칭: '/dashboard'는 '/dashboard'만, '/dashboard/posts'는 '/dashboard/posts'와 하위 경로만
                const isActive = pathname === item.href ||
                  (item.href !== '/dashboard' && pathname?.startsWith(item.href + '/'))
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => isMobile && setSidebarOpen(false)}
                      className={cn(
                        isActive
                          ? 'bg-accent text-accent-foreground'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent/50',
                        'group flex gap-x-3 rounded-md p-3 text-sm leading-6 font-semibold transition-colors'
                      )}
                    >
                      <item.icon
                        className={cn(
                          isActive ? 'text-accent-foreground' : 'text-muted-foreground group-hover:text-foreground',
                          'h-6 w-6 shrink-0'
                        )}
                        aria-hidden="true"
                      />
                      {item.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </li>

          {/* 로그아웃 */}
          <li className="mt-auto">
            <form action={formAction}>
              <button
                type="submit"
                className="group -mx-2 flex w-full gap-x-3 rounded-md p-3 text-sm font-semibold leading-6 text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
              >
                <LogOut
                  className="h-6 w-6 shrink-0 text-muted-foreground group-hover:text-foreground"
                  aria-hidden="true"
                />
                로그아웃
              </button>
            </form>
          </li>
        </ul>
      </nav>
    </div>
  )

  return (
    <>
      {/* 모바일 드로어 사이드바 */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>메뉴</SheetTitle>
          </SheetHeader>
          <SidebarContent isMobile />
        </SheetContent>
      </Sheet>

      {/* 데스크톱 고정 사이드바 */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <SidebarContent />
      </aside>
    </>
  )
}
