'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Home, FileText, Settings, LogOut } from 'lucide-react'
import { logoutAction } from '@/app/actions/auth'
import { ThemeToggle } from './ThemeToggle'
import {useActionState} from "react";

const navigation = [
  { name: '대시보드', href: '/dashboard', icon: Home },
  { name: '게시물', href: '/dashboard/posts', icon: FileText },
  { name: '설정', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [state, formAction] = useActionState(logoutAction, { error: '' })

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r bg-background px-6">
        {/* 로고 & 다크모드 토글 */}
        <div className="flex h-16 shrink-0 items-center justify-between">
          <Link href="/dashboard" className="text-2xl font-bold">
            LaunchKit
          </Link>
          <ThemeToggle />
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
    </aside>
  )
}
