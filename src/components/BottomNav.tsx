import React from 'react';
import { Home, LayoutGrid, MessageSquare, PlusCircle, User } from 'lucide-react';
import { ScreenName } from '../types/market';

interface BottomNavProps {
  activeScreen: ScreenName;
  onNavigate: (screen: ScreenName) => void;
  unreadChatCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeScreen,
  onNavigate,
  unreadChatCount = 0,
}) => {
  const items: { id: ScreenName; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: '홈', icon: Home },
    { id: 'categories', label: '카테고리', icon: LayoutGrid },
    { id: 'enroll', label: '등록', icon: PlusCircle },
    { id: 'chat', label: '채팅', icon: MessageSquare },
    { id: 'profile', label: '마이인하', icon: User },
  ];

  return (
    <nav
      aria-label="하단 메인 내비게이션"
      className="sticky bottom-0 z-30 w-full bg-white/95 backdrop-blur-md border-t border-[#E8ECF4] px-2 py-1.5"
    >
      <div className="grid grid-cols-5 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center justify-center min-h-[46px] py-1 rounded-xl transition-colors ${
                isActive ? 'text-[#4F46E5]' : 'text-[#64748B] hover:text-slate-900'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                {item.id === 'chat' && unreadChatCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#DC3A1A] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {unreadChatCount}
                  </span>
                )}
              </div>
              <span className={`text-[11px] mt-0.5 whitespace-nowrap ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
