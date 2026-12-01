import React, { useEffect, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Flame,
  Heart,
  MapPin,
  Plus,
  Search,
  X,
  Zap,
} from 'lucide-react';
import { CAMPUS_ZONE_FILTERS, CATEGORY_CHIPS, LIVE_TICKER_ITEMS } from '../data/mockData';
import { Listing } from '../types/market';
import { ItemArtwork } from './ItemArtwork';

interface HomeMarketScreenProps {
  listings: Listing[];
  likedIds: string[];
  mode: 'home' | 'categories';
  onSelectListing: (listing: Listing) => void;
  onToggleLike: (listingId: string) => void;
  onOpenEnroll: () => void;
}

export const HomeMarketScreen: React.FC<HomeMarketScreenProps> = ({
  listings,
  likedIds,
  mode,
  onSelectListing,
  onToggleLike,
  onOpenEnroll,
}) => {
  const [selectedZone, setSelectedZone] = useState(CAMPUS_ZONE_FILTERS[0]);
  const [zoneDropdownOpen, setZoneDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedMajorFilter, setSelectedMajorFilter] = useState('전체');
  const [tickerIndex, setTickerIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % LIVE_TICKER_ITEMS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  const majorQuickTags = ['전체', '컴퓨터정보과', '항공운항과', '항공기계과', '메카트로닉스과', '용현동 자취'];

  const filteredListings = listings.filter((item) => {
    const matchesCategory =
      selectedCategory === '전체' || item.category === selectedCategory;

    const matchesMajor =
      selectedMajorFilter === '전체' ||
      item.major_tag.includes(selectedMajorFilter) ||
      item.seller_major_year.includes(selectedMajorFilter);

    const matchesZone =
      selectedZone === CAMPUS_ZONE_FILTERS[0] ||
      (selectedZone.includes('7호관') &&
        (item.campus_zone.includes('7호관') || item.preferred_zones.some((z) => z.includes('7호관')))) ||
      (selectedZone.includes('학생회관') &&
        (item.campus_zone.includes('도서관') ||
          item.campus_zone.includes('학생회관') ||
          item.preferred_zones.some((z) => z.includes('도서관') || z.includes('학생회관')))) ||
      (selectedZone.includes('인하대 후문') &&
        (item.campus_zone.includes('후문') || item.major_tag.includes('자취')));

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.major_tag.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.seller_name.toLowerCase().includes(q);

    return matchesCategory && matchesMajor && matchesZone && matchesSearch;
  });

  return (
    <div className="min-h-full bg-[#F8F9FC] pb-20 relative">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#EEF1F7] px-4 pt-3.5 pb-3 space-y-3">
        <div className="flex items-center justify-between gap-2 relative">
          <button
            type="button"
            onClick={() => setZoneDropdownOpen((o) => !o)}
            className="flex items-center gap-1.5 text-left min-w-0 py-1"
          >
            <MapPin className="w-[18px] h-[18px] text-[#4F46E5] shrink-0" />
            <span className="text-[15px] font-extrabold text-[#111827] truncate">
              {selectedZone}
            </span>
            <ChevronDown className="w-4 h-4 text-[#475569] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="실시간 캠퍼스 알림"
            className="relative w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#F1F3F9] transition-colors shrink-0"
          >
            <Bell className="w-5 h-5 text-[#111827]" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#DC3A1A]" />
          </button>

          {/* Campus Zone Selector Popover */}
          {zoneDropdownOpen && (
            <div className="absolute left-0 top-11 z-30 w-72 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-1.5">
              {CAMPUS_ZONE_FILTERS.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => {
                    setSelectedZone(zone);
                    setZoneDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors ${
                    selectedZone === zone
                      ? 'bg-[#EEF1FB] text-[#4F46E5]'
                      : 'text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {zone}
                </button>
              ))}
            </div>
          )}

          {/* Notifications Popover */}
          {notifOpen && (
            <div className="absolute right-0 top-11 z-30 w-80 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-3 space-y-2">
              <div className="flex items-center justify-between pb-1 border-b border-[#F1F5F9]">
                <span className="text-[13px] font-bold text-[#111827]">캠퍼스 실시간 알림</span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {LIVE_TICKER_ITEMS.map((item, i) => (
                <div key={i} className="text-[12px] text-[#475569] bg-[#F8FAFC] rounded-xl p-2.5 leading-snug">
                  {item}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-2 bg-[#F1F3F9] rounded-2xl px-3.5 h-11">
          <Search className="w-4 h-4 text-[#64748B] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="수업명, 교수님 성함, 실습도구 검색"
            aria-label="수업명, 교수님 성함, 실습도구 검색"
            className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#64748B] outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
              className="text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <div className="px-4 pt-3 space-y-3.5">
        {/* Real-time Ticker Banner */}
        <div className="flex items-center gap-2 bg-[#FFF4EF] border border-[#FFE0D3] rounded-2xl px-3.5 py-2.5">
          <Zap className="w-4 h-4 text-[#EA580C] fill-[#EA580C] shrink-0" />
          <p className="text-[12px] font-bold text-[#C2410C] truncate">
            {LIVE_TICKER_ITEMS[tickerIndex]}
          </p>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORY_CHIPS.map((chip) => {
            const active = selectedCategory === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setSelectedCategory(chip)}
                className={`px-3.5 py-2 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-xs'
                    : 'bg-white border border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Extra Department Filter Rail when on Categories tab */}
        {mode === 'categories' && (
          <div className="bg-white rounded-2xl border border-[#E8ECF4] p-3 space-y-2">
            <p className="text-[12px] font-bold text-[#334155]">학과별 빠른 필터</p>
            <div className="flex flex-wrap gap-1.5">
              {majorQuickTags.map((tag) => {
                const active = selectedMajorFilter === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedMajorFilter(tag)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                      active
                        ? 'bg-[#EEF1FB] text-[#4F46E5] border border-[#C7D2FE]'
                        : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2-Column Product Grid */}
        {filteredListings.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8ECF4] py-14 px-6 text-center space-y-3">
            <p className="text-[15px] font-bold text-[#1E293B]">
              조건에 맞는 캠퍼스 물품이 없어요
            </p>
            <p className="text-[12px] text-[#64748B]">
              검색어나 카테고리 필터를 변경하거나 첫 물품을 등록해 보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('전체');
                setSelectedMajorFilter('전체');
                setSelectedZone(CAMPUS_ZONE_FILTERS[0]);
              }}
              className="px-4 py-2 rounded-xl bg-[#EEF1FB] text-[#4F46E5] text-xs font-bold"
            >
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredListings.map((item) => {
              const isLiked = likedIds.includes(item.id);
              const displayImage = item.image_url || item.images[0] || null;
              const isMajorIndigo =
                item.major_tag.includes('항공') || item.major_tag.includes('메카') || item.major_tag.includes('컴퓨터');

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectListing(item)}
                  className="bg-white rounded-2xl border border-[#E8ECF4] overflow-hidden shadow-xs hover:shadow-md transition-shadow cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-[#EFF2F8] overflow-hidden">
                    <ItemArtwork
                      imageUrl={displayImage}
                      category={item.category}
                      majorTag={item.major_tag}
                      title={item.title}
                    />
                    {item.status !== '판매중' && (
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold text-white ${
                          item.status === '예약중' ? 'bg-[#4F46E5]/90' : 'bg-slate-700/90'
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          isMajorIndigo
                            ? 'bg-[#EEF1FB] text-[#4F46E5]'
                            : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {item.major_tag}
                      </span>
                      <h2 className="mt-1.5 text-[13.5px] font-bold text-[#111827] leading-snug line-clamp-2">
                        {item.title}
                      </h2>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[16px] font-extrabold text-[#111827] tabular-nums">
                        {item.price_krw.toLocaleString('ko-KR')}원
                      </p>

                      {item.urgency_badge && (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFF2EC] text-[#DC3A1A] text-[10.5px] font-bold">
                          <Flame className="w-3 h-3 fill-[#DC3A1A]" />
                          <span>{item.urgency_badge}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-0.5 text-[11px] text-[#64748B]">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-[#10B981] shrink-0" />
                          <span className="truncate">{item.campus_zone}</span>
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLike(item.id);
                          }}
                          aria-label={`${item.title} 찜하기`}
                          className="inline-flex items-center gap-1 pl-1.5 py-0.5 shrink-0 tabular-nums font-semibold"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isLiked
                                ? 'text-[#EA580C] fill-[#EA580C]'
                                : 'text-[#94A3B8]'
                            }`}
                          />
                          <span className={isLiked ? 'text-[#EA580C]' : 'text-[#64748B]'}>
                            {item.likes_count}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating '+ 물품 등록' Button */}
      <div className="sticky bottom-20 z-20 flex justify-end px-4 pointer-events-none">
        <button
          type="button"
          onClick={onOpenEnroll}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-[#DC3A1A] hover:bg-[#C23215] text-white text-[14px] font-bold shadow-lg shadow-[#DC3A1A]/35 active:scale-[0.97] transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.8]" />
          <span>물품 등록</span>
        </button>
      </div>
    </div>
  );
};
