'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Home, FileText, Settings, LogOut } from 'lucide-react'

const navigation = [
  { name: '대시보드', href: '/dashboard', icon: Home },
  { name: '게시물', href: '/dashboard/posts', icon: FileText },
  { name: '설정', href: '/dashboard/settings', icon: Settings },
]

export function BottomNav() {
  const pathname = usePathname()

  const handleLogout = async () => {
    // Server Action 형태로 로그아웃
    const form = document.createElement('form')
    form.method = 'POST'
    form.action = '/api/auth/logout'
    document.body.appendChild(form)
    form.submit()
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 lg:hidden safe-area-inset-bottom">
      <div className="grid grid-cols-4 h-16">
        {/* 네비게이션 메뉴 */}
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 transition-colors',
                isActive
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-900 active:text-blue-600'
              )}
            >
              <item.icon
                className={cn(
                  'h-6 w-6',
                  isActive ? 'text-blue-600' : 'text-gray-400'
                )}
              />
              <span className={cn(
                'text-xs font-medium',
                isActive ? 'text-blue-600' : 'text-gray-600'
              )}>
                {item.name}
              </span>
            </Link>
          )
        })}

        {/* 로그아웃 버튼 */}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-red-600 active:text-red-600 transition-colors"
        >
          <LogOut className="h-6 w-6 text-gray-400" />
          <span className="text-xs font-medium text-gray-600">로그아웃</span>
        </button>
      </div>
    </nav>
  )
}
