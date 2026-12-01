import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Share2,
  ShieldCheck,
  Star,
  Video,
} from 'lucide-react';
import { Listing } from '../types/market';
import { ItemArtwork } from './ItemArtwork';

interface DetailScreenProps {
  listing: Listing;
  isLiked: boolean;
  onBack: () => void;
  onToggleLike: (listingId: string) => void;
  onOpenChat: (listing: Listing, selectedZone: string) => void;
  onReserveSafeTrade: (listing: Listing, selectedZone: string) => void;
  onNotify: (message: string) => void;
}

const CCTV_ZONES = [
  { id: '7호관', markerLabel: '7호관', entrance: '7호관 종합실습관 출입구', pos: 'top-8 left-12' },
  { id: '도서관', markerLabel: '도서관', entrance: '도서관 1층 로비 출입구', pos: 'top-11 right-8' },
  { id: '학생회관', markerLabel: '학생회관', entrance: '학생회관 1층 무인편의점 앞', pos: 'bottom-7 right-16' },
];

export const DetailScreen: React.FC<DetailScreenProps> = ({
  listing,
  isLiked,
  onBack,
  onToggleLike,
  onOpenChat,
  onReserveSafeTrade,
  onNotify,
}) => {
  const galleryImages =
    listing.images && listing.images.length > 0
      ? listing.images
      : listing.image_url
      ? [listing.image_url]
      : [];

  const totalSlides = Math.max(galleryImages.length, 4);
  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedEntrance, setSelectedEntrance] = useState(CCTV_ZONES[0].entrance);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const discountPercent =
    listing.original_price_krw && listing.original_price_krw > listing.price_krw
      ? Math.round(
          ((listing.original_price_krw - listing.price_krw) / listing.original_price_krw) * 100
        )
      : null;

  const formatTimeAgo = (iso: string) => {
    const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (diffMin < 60) return `${diffMin}분 전 등록`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour}시간 전 등록`;
    return `${Math.floor(diffHour / 24)}일 전 등록`;
  };

  const handlePrev = () => setSlideIndex((i) => (i - 1 + totalSlides) % totalSlides);
  const handleNext = () => setSlideIndex((i) => (i + 1) % totalSlides);

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
      onNotify('상품 링크가 클립보드에 복사되었습니다.');
    } catch {
      onNotify('학우에게 공유할 준비가 되었습니다.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col justify-between pb-28">
      <div>
        {/* Top Image Gallery Slider */}
        <div
          className="relative h-72 bg-[#EFF2F8] overflow-hidden select-none"
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX;
            if (delta > 40) handlePrev();
            if (delta < -40) handleNext();
            setTouchStartX(null);
          }}
        >
          <ItemArtwork
            imageUrl={galleryImages[slideIndex] ?? null}
            category={listing.category}
            majorTag={listing.major_tag}
            title={listing.title}
          />

          {/* Top Floating Controls */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로 가기"
              className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm shadow-sm flex items-center justify-center text-[#111827] hover:bg-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                aria-label="공유하기"
                className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm shadow-sm flex items-center justify-center text-[#111827] hover:bg-white transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onToggleLike(listing.id)}
                aria-label="찜하기"
                className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm shadow-sm flex items-center justify-center hover:bg-white transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isLiked ? 'text-[#EA580C] fill-[#EA580C]' : 'text-[#64748B]'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Left / Right Slide Arrows */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="이전 사진"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="다음 사진"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* 1 / N Indicator */}
          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[11px] font-bold font-mono-num">
            {slideIndex + 1} / {galleryImages.length > 0 ? galleryImages.length : totalSlides}
          </div>
        </div>

        <div className="px-4 pt-3.5 space-y-4">
          {/* Seller Profile Card */}
          <div className="bg-white rounded-2xl border border-[#E8ECF4] p-3.5 flex items-center justify-between gap-2 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-[#EEF1FB] border border-[#E2E8F0] flex items-center justify-center text-[#4F46E5] font-extrabold text-sm shrink-0">
                {listing.seller_name.slice(0, 2)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-[14px] font-extrabold text-[#111827] truncate">
                    {listing.seller_name}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                </div>
                <p className="text-[12px] text-[#64748B] truncate">{listing.seller_major_year}</p>
              </div>
            </div>

            <div className="flex flex-col items-end shrink-0">
              <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-bold tabular-nums">
                {listing.seller_manner_score.toFixed(2)} / 4.5 (A+ 학우)
              </span>
              <div className="flex items-center gap-0.5 mt-1">
                {[1, 2, 3, 4].map((s) => (
                  <Star key={s} className="w-3 h-3 text-[#EA580C] fill-[#EA580C]" />
                ))}
                <Star className="w-3 h-3 text-[#EA580C]" />
              </div>
            </div>
          </div>

          {/* Item Info */}
          <div className="space-y-2.5 px-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#EEF1FB] text-[#4F46E5]">
                {listing.major_tag}
              </span>
              <span className="text-[11px] font-semibold text-[#64748B]">
                {listing.condition_status}
              </span>
              {listing.status !== '판매중' && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#FFF2EC] text-[#DC3A1A]">
                  {listing.status}
                </span>
              )}
            </div>

            <h1 className="text-[20px] font-extrabold text-[#111827] leading-snug">
              {listing.title}
            </h1>

            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-[24px] font-extrabold text-[#111827] tabular-nums">
                {listing.price_krw.toLocaleString('ko-KR')}원
              </span>
              {listing.original_price_krw && (
                <span className="text-[14px] text-[#94A3B8] line-through tabular-nums">
                  {listing.original_price_krw.toLocaleString('ko-KR')}원
                </span>
              )}
              {discountPercent && (
                <span className="text-[13px] font-extrabold text-[#DC3A1A] tabular-nums">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            <p className="text-[12px] text-[#64748B] tabular-nums">
              {formatTimeAgo(listing.created_at)} · 조회 {listing.views_count} · 찜{' '}
              {listing.likes_count}
            </p>

            <p className="text-[14px] leading-relaxed text-[#334155] pt-1">
              {listing.description}
            </p>
          </div>

          {/* Campus CCTV Safe Trade Zone Card */}
          <section className="bg-white rounded-3xl border border-[#E8ECF4] p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-[#4F46E5]" />
                <h2 className="text-[14px] font-extrabold text-[#111827]">
                  캠퍼스 CCTV 안심 직거래 구역 선택
                </h2>
              </div>
              <span className="text-[11px] font-bold text-[#059669] shrink-0">24시 보안</span>
            </div>

            {/* Interactive Campus Map */}
            <div className="relative h-36 rounded-2xl bg-[#EFF3FA] border border-[#E2E8F0] overflow-hidden">
              <svg
                viewBox="0 0 340 144"
                className="absolute inset-0 w-full h-full opacity-60"
                aria-hidden="true"
              >
                <path d="M0 44 H340 M0 100 H340 M95 0 V144 M235 0 V144" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="4 4" />
                <rect x="44" y="20" width="90" height="44" rx="8" fill="#E2E8F0" fillOpacity="0.45" />
                <rect x="210" y="26" width="88" height="38" rx="8" fill="#E2E8F0" fillOpacity="0.45" />
                <rect x="148" y="84" width="110" height="40" rx="8" fill="#E2E8F0" fillOpacity="0.45" />
              </svg>

              {CCTV_ZONES.map((zone) => {
                const active = selectedEntrance === zone.entrance;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedEntrance(zone.entrance)}
                    className={`absolute ${zone.pos} inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-xs transition-all ${
                      active
                        ? 'bg-[#4F46E5] text-white scale-105'
                        : 'bg-white text-[#1E293B] border border-[#CBD5E1] hover:border-[#4F46E5]'
                    }`}
                  >
                    <MapPin
                      className={`w-3 h-3 ${active ? 'text-white' : 'text-[#10B981]'}`}
                    />
                    <span>{zone.markerLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Entrance Selection List */}
            <div className="space-y-2">
              {CCTV_ZONES.map((zone) => {
                const active = selectedEntrance === zone.entrance;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedEntrance(zone.entrance)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl border text-[13px] font-bold transition-all ${
                      active
                        ? 'bg-[#F5F7FF] border-[#4F46E5] text-[#4F46E5]'
                        : 'bg-white border-[#E2E8F0] text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <MapPin
                        className={`w-4 h-4 ${active ? 'text-[#4F46E5]' : 'text-[#94A3B8]'}`}
                      />
                      <span>{zone.entrance}</span>
                    </span>
                    {active && <CheckCircle2 className="w-4 h-4 text-[#4F46E5]" />}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Sticky Safe-Pay + Action Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-white/95 backdrop-blur-md border-t border-[#E8ECF4] px-4 pt-2.5 pb-3.5 space-y-2">
        <div className="flex items-center justify-center gap-1.5 bg-[#ECFDF5] text-[#047857] rounded-xl py-1.5 px-3 text-[11.5px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>캠퍼스 안심페이 (대면 확인 후 송금)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLike(listing.id)}
            aria-label="상품 찜 토글"
            className="w-12 h-12 rounded-2xl border border-[#E2E8F0] bg-white flex items-center justify-center shrink-0 hover:bg-[#F8FAFC]"
          >
            <Heart
              className={`w-5 h-5 ${
                isLiked ? 'text-[#EA580C] fill-[#EA580C]' : 'text-[#64748B]'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => onOpenChat(listing, selectedEntrance)}
            className="flex-1 h-12 rounded-2xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#111827] text-[14px] font-bold transition-colors"
          >
            1:1 채팅하기
          </button>
          <button
            type="button"
            onClick={() => onReserveSafeTrade(listing, selectedEntrance)}
            className="flex-[1.2] h-12 rounded-2xl bg-[#DC3A1A] hover:bg-[#C23215] text-white text-[14px] font-bold shadow-md shadow-[#DC3A1A]/20 active:scale-[0.98] transition-all"
          >
            {listing.status === '예약중' ? '예약 진행 중' : '안전거래 예약하기'}
          </button>
        </div>
      </div>
    </div>
  );
};
