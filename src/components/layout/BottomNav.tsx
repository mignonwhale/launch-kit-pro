'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {cn} from '@/lib/utils';
import {FileText, Home, LogOut, Settings} from 'lucide-react';
import {logoutAction} from '@/app/actions/auth';
import {useActionState} from 'react';

const navigation = [
  {name: '대시보드', href: '/dashboard', icon: Home},
  {name: '게시물', href: '/dashboard/posts', icon: FileText},
  {name: '설정', href: '/dashboard/settings', icon: Settings},
];

export function BottomNav() {
  const pathname = usePathname();
  const [state, formAction] = useActionState(logoutAction, {error: ''});
  void state; // 명시적으로 사용하지 않음을 표시

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t lg:hidden safe-area-inset-bottom">
      <div className="grid grid-cols-4 h-16">
        {/* 네비게이션 메뉴 */}
        {navigation.map((item) => {
          // 정확한 경로 매칭: '/dashboard'는 '/dashboard'만, '/dashboard/posts'는 '/dashboard/posts'와 하위 경로만
          const isActive = pathname === item.href ||
            (item.href !== '/dashboard' && pathname?.startsWith(item.href + '/'));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground active:text-primary'
              )}
            >
              <item.icon
                className={cn(
                  'h-6 w-6',
                  isActive ? 'text-primary' : 'text-muted-foreground'
                )}
              />
              <span className={cn(
                'text-xs font-medium',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}>
                {item.name}
              </span>
            </Link>
          );
        })}

        {/* 로그아웃 버튼 */}
        <form action={formAction} className="contents">
          <button
            type="submit"
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-destructive active:text-destructive transition-colors"
          >
            <LogOut className="h-6 w-6 text-muted-foreground"/>
            <span className="text-xs font-medium text-muted-foreground">로그아웃</span>
          </button>
        </form>
      </div>
    </nav>
  );
}
