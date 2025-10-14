'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Home, FileText, Settings, LogOut } from 'lucide-react'
import { logoutAction } from '@/app/actions/auth'

const navigation = [
  { name: '대시보드', href: '/dashboard', icon: Home },
  { name: '게시물', href: '/dashboard/posts', icon: FileText },
  { name: '설정', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6">
        {/* 로고 */}
        <div className="flex h-16 shrink-0 items-center">
          <Link href="/dashboard" className="text-2xl font-bold text-gray-900">
            LaunchKit
          </Link>
        </div>

        {/* 네비게이션 */}
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <ul role="list" className="-mx-2 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          isActive
                            ? 'bg-gray-100 text-gray-900'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50',
                          'group flex gap-x-3 rounded-md p-3 text-sm leading-6 font-semibold transition-colors'
                        )}
                      >
                        <item.icon
                          className={cn(
                            isActive ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-600',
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
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="group -mx-2 flex w-full gap-x-3 rounded-md p-3 text-sm font-semibold leading-6 text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                >
                  <LogOut
                    className="h-6 w-6 shrink-0 text-gray-400 group-hover:text-gray-600"
                    aria-hidden="true"
                  />
                  로그아웃
                </button>
              </form>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  )
}
