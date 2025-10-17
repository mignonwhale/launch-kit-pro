'use client';

import {useEffect, useState} from 'react';
import {X} from 'lucide-react';
import {cn} from '@/lib/utils';

interface ToastProps {
  message: string;
  type?: 'error' | 'success' | 'warning' | 'info';
  duration?: number;
  onClose: () => void;
}

/**
 * Toast 컴포넌트
 * - 상단 중앙 위치
 * - 닫기 버튼
 * - 부드러운 progress bar (CSS animation)
 * - 자연스러운 등장/퇴장 애니메이션
 */
export function Toast({
  message,
  type = 'error',
  duration = 5000,
  onClose,
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 초기 상태가 DOM에 적용된 후 애니메이션 시작
    const showTimer = setTimeout(() => {
      setIsVisible(true);
    }, 10); // 10ms 딜레이로 초기 렌더링 보장

    // 자동 닫기 타이머
    const closeTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 400); // 애니메이션 후 제거
    }, duration);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(closeTimer);
    };
  }, [duration, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 400); // 애니메이션 후 제거
  };

  const typeStyles = {
    error: 'bg-red-50 border-red-200 text-red-500',
    success: 'bg-green-50 border-green-200 text-green-500',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-500',
    info: 'bg-blue-50 border-blue-200 text-blue-500',
  };

  const progressBarColor = {
    error: 'bg-red-300',
    success: 'bg-green-300',
    warning: 'bg-yellow-300',
    info: 'bg-blue-300',
  };

  return (
    <div
      className={cn(
        'fixed top-20 left-1/2 -translate-x-1/2 z-50',
        'w-full max-w-md px-4',
        'transition-all duration-[400ms] ease-out',
        isVisible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 -translate-y-16'
      )}
    >
      <div
        className={cn(
          'rounded-lg border shadow-lg overflow-hidden relative',
          typeStyles[type]
        )}
      >
        {/* Progress Bar Background - 전체 토스트 배경 */}
        <div
          className={cn(
            'absolute inset-0 opacity-20',
            progressBarColor[type]
          )}
          style={{
            width: '100%',
            animation: `toast-progress ${duration}ms linear forwards`,
          }}
        />

        {/* 메시지 영역 - relative로 progress bar 위에 표시 */}
        <div className="relative flex items-start justify-between p-4 gap-3">
          <p className="text-sm font-medium flex-1">{message}</p>
          <button
            onClick={handleClose}
            className="flex-shrink-0 hover:opacity-70 transition-opacity"
            aria-label="닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
