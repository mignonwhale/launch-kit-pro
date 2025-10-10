'use client'

export function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1" />

        {/* 사용자 정보 영역 (추후 구현) */}
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          {/* TODO: 사용자 프로필 드롭다운 추가 */}
          프로필영역
        </div>
      </div>
    </header>
  )
}
