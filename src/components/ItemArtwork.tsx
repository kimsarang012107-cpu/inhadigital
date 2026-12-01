import React, { useState } from 'react';
import { BookOpen, Home, Package, Plane, Wrench } from 'lucide-react';

interface ItemArtworkProps {
  imageUrl?: string | null;
  category: string;
  majorTag?: string;
  title: string;
  className?: string;
  compact?: boolean;
}

export const ItemArtwork: React.FC<ItemArtworkProps> = ({
  imageUrl,
  category,
  majorTag = '',
  title,
  className = '',
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const isBook = category.includes('전공서적') || title.includes('공학') || title.includes('C++') || title.includes('자료구조');
  const isAviation = majorTag.includes('항공운항') || title.includes('헤어키트');
  const isTool = category.includes('실습') || title.includes('버니어') || title.includes('아두이노');
  const isLiving = category.includes('자취') || title.includes('밥솥') || title.includes('스탠드');

  let bgClass = 'bg-gradient-to-br from-[#EEF2FA] via-[#E8EDF8] to-[#DFE6F6]';
  let Icon = Package;
  let iconTint = 'text-[#4F46E5]/55';
  let label = '캠퍼스 물품';

  if (isAviation) {
    bgClass = 'bg-gradient-to-br from-[#EEF1FB] via-[#E5EAF9] to-[#DCE4F7]';
    Icon = Plane;
    iconTint = 'text-[#4F46E5]/60';
    label = '항공운항 실습';
  } else if (isBook) {
    bgClass = 'bg-gradient-to-br from-[#EFF2F9] via-[#E6ECF8] to-[#DCE4F5]';
    Icon = BookOpen;
    iconTint = 'text-[#4F46E5]/60';
    label = '전공 교재';
  } else if (isTool) {
    bgClass = 'bg-gradient-to-br from-[#EEF2F7] via-[#E4E9F2] to-[#DAE1ED]';
    Icon = Wrench;
    iconTint = 'text-[#475569]/60';
    label = '실습 기자재';
  } else if (isLiving) {
    bgClass = 'bg-gradient-to-br from-[#F3F4F8] via-[#EAECEF] to-[#E1E5EC]';
    Icon = Home;
    iconTint = 'text-[#64748B]/60';
    label = '자취 · 생활';
  }

  return (
    <div
      className={`w-full h-full ${bgClass} flex flex-col items-center justify-center select-none relative overflow-hidden ${className}`}
    >
      <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/35" />
      <div className="absolute -left-4 -top-4 w-16 h-16 rounded-full bg-white/30" />
      <Icon className={`${compact ? 'w-5 h-5' : 'w-10 h-10'} ${iconTint} relative z-10`} strokeWidth={1.7} />
      {!compact && (
        <span className="mt-1.5 text-[11px] font-medium text-slate-500/80 relative z-10">
          {label}
        </span>
      )}
    </div>
  );
};
