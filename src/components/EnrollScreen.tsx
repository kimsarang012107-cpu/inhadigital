import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  HandHeart,
  ImagePlus,
  Lightbulb,
  X,
} from 'lucide-react';
import { Listing, StudentProfile } from '../types/market';
import { CameraModal } from './CameraModal';
import { fileToDataUrl } from '../lib/supabase';

interface EnrollScreenProps {
  profile: StudentProfile;
  onClose: () => void;
  onSubmitListing: (
    draft: Omit<Listing, 'id' | 'created_at'>,
    photoFiles: { file?: File; previewUrl: string }[]
  ) => Promise<void>;
  onNotify: (message: string) => void;
}

const ENROLL_CATEGORIES = [
  { label: '전공서적', full: '전공서적 (컴정/항공/기계)' },
  { label: '실습 기자재/공구키트', full: '실습 기자재/공구키트' },
  { label: '자취/생활용품', full: '자취/생활용품' },
  { label: '기타/나눔', full: '기타/나눔' },
];

const MAJOR_YEAR_OPTIONS = [
  '컴퓨터정보과 / 1학년',
  '컴퓨터정보과 / 2학년',
  '항공운항과 / 1학년',
  '항공기계과 / 2학년',
  '메카트로닉스과 / 2학년',
  '전학년 공용',
];

const CONDITION_CHIPS = [
  '미개봉 새상품',
  '필기 없음(상태A)',
  '연필 필기 약간',
  '실습 사용감 있음',
];

const CAMPUS_ZONES = ['7호관 로비', '학생회관 앞', '도서관 입구', '인하대 후문'];

interface SelectedPhoto {
  id: string;
  previewUrl: string;
  file?: File;
}

export const EnrollScreen: React.FC<EnrollScreenProps> = ({
  profile,
  onClose,
  onSubmitListing,
  onNotify,
}) => {
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [title, setTitle] = useState('');
  const [categoryLabel, setCategoryLabel] = useState(ENROLL_CATEGORIES[0].label);
  const [majorYear, setMajorYear] = useState(MAJOR_YEAR_OPTIONS[0]);
  const [conditionStatus, setConditionStatus] = useState('필기 없음(상태A)');
  const [priceText, setPriceText] = useState('15,000');
  const [description, setDescription] = useState('');
  const [selectedZones, setSelectedZones] = useState<string[]>(['7호관 로비', '학생회관 앞']);
  const [priorityFreeTime, setPriorityFreeTime] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilesAdded = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const remaining = 10 - photos.length;
    if (remaining <= 0) {
      onNotify('사진은 최대 10장까지 등록할 수 있습니다.');
      return;
    }

    const picked = Array.from(fileList).slice(0, remaining);
    const converted = await Promise.all(
      picked.map(async (file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: await fileToDataUrl(file),
      }))
    );
    setPhotos((prev) => [...prev, ...converted]);
  };

  const handleCameraCapture = (file: File, previewUrl: string) => {
    if (photos.length >= 10) {
      onNotify('사진은 최대 10장까지 등록할 수 있습니다.');
      return;
    }
    setPhotos((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl,
      },
    ]);
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleZone = (zone: string) => {
    setSelectedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  };

  const handlePriceChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) {
      setPriceText('');
      return;
    }
    setPriceText(Number(digits).toLocaleString('ko-KR'));
  };

  const numericPrice = Number(priceText.replace(/\D/g, '') || '0');

  const getPriceTip = () => {
    if (categoryLabel === '전공서적') {
      return '인하공전 동일 교재는 지난 학기 평균 14,000원~16,000원에 4시간 만에 완판되었어요.';
    }
    if (categoryLabel === '실습 기자재/공구키트') {
      return '실습복·공구키트는 개강 첫 주 7호관 직거래 시 평균 2시간 내 예약이 성사돼요.';
    }
    if (categoryLabel === '자취/생활용품') {
      return '인하대 후문·용현동 자취 물품은 정가 대비 50% 선에서 가장 빠르게 거래돼요.';
    }
    return '캠퍼스 공강 시간 직거래 설정 시 거래 성사율이 2.4배 높아져요.';
  };

  const handleSubmit = async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      onNotify('물품 글 제목을 입력해 주세요.');
      return;
    }
    if (numericPrice <= 0) {
      onNotify('판매 희망 가격을 1원 이상 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    const matchedCategory =
      ENROLL_CATEGORIES.find((c) => c.label === categoryLabel)?.full ?? categoryLabel;
    const majorOnly = majorYear.split('/')[0].trim();
    const primaryZone =
      selectedZones.length > 0 ? `${selectedZones[0].replace(' 로비', '')} 앞 직거래` : '7호관 앞 직거래';

    const generatedDescription =
      description.trim() ||
      `${majorYear} 학우가 올린 ${conditionStatus} 상태의 물품입니다. ${
        selectedZones.length > 0 ? selectedZones.join(', ') : '인하공전 캠퍼스'
      }에서 안전 직거래 희망합니다.${
        priorityFreeTime ? ' (화/목 점심 공강 시간 12:00~13:00 우선 거래 가능)' : ''
      }`;

    try {
      await onSubmitListing(
        {
          title: cleanTitle,
          description: generatedDescription,
          price_krw: numericPrice,
          original_price_krw: Math.round(numericPrice * 1.9),
          category: matchedCategory,
          major_tag: majorOnly === '전학년 공용' ? '전학년 공용' : majorOnly,
          condition_status: conditionStatus,
          seller_name: profile.nickname,
          seller_major_year: `${profile.department} ${profile.admission_year} 인증`,
          seller_manner_score: profile.manner_score,
          campus_zone: primaryZone,
          preferred_zones: selectedZones.length > 0 ? selectedZones : ['7호관 로비'],
          priority_free_time: priorityFreeTime,
          urgency_badge: null,
          likes_count: 0,
          views_count: 1,
          status: '판매중',
          image_url: photos[0]?.previewUrl ?? null,
          images: photos.map((p) => p.previewUrl),
        },
        photos.map((p) => ({ file: p.file, previewUrl: p.previewUrl }))
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] pb-8">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#EEF1F7] px-4 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          aria-label="등록 닫기"
          className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#111827] hover:bg-[#F1F3F9]"
        >
          <X className="w-5 h-5" />
        </button>

        <h1 className="text-[16px] font-extrabold text-[#111827]">캠퍼스 물품 등록</h1>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="px-4 py-1.5 rounded-full bg-[#DC3A1A] hover:bg-[#C23215] disabled:opacity-60 text-white text-[13px] font-bold transition-colors"
        >
          {isSubmitting ? '등록 중...' : '완료'}
        </button>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Hidden Native Input with capture="environment" & multiple */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          onChange={(e) => {
            handleFilesAdded(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />

        {/* Photo Upload & Preview Strip */}
        <div className="relative">
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setPhotoMenuOpen((o) => !o)}
              className="w-[78px] h-[78px] rounded-2xl border-[1.5px] border-dashed border-[#818CF8] bg-[#F5F7FF] hover:bg-[#EEF1FB] flex flex-col items-center justify-center gap-1 shrink-0 transition-colors"
            >
              <Camera className="w-5 h-5 text-[#4F46E5]" />
              <span className="text-[11px] font-bold text-[#4F46E5] leading-tight text-center tabular-nums">
                사진 등록
                <br />({photos.length}/10)
              </span>
            </button>

            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="relative w-[78px] h-[78px] rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden shrink-0 shadow-xs"
              >
                <img
                  src={photo.previewUrl}
                  alt={`첨부 사진 ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  aria-label="사진 삭제"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-800/80 text-white flex items-center justify-center hover:bg-slate-900"
                >
                  <X className="w-3 h-3" />
                </button>
                {index === 0 && (
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold">
                    대표
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Photo Source Picker Popover */}
          {photoMenuOpen && (
            <div className="mt-2 bg-white rounded-2xl border border-[#E2E8F0] shadow-lg p-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPhotoMenuOpen(false);
                  setCameraOpen(true);
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#4F46E5] text-white text-[12px] font-bold"
              >
                <Camera className="w-4 h-4" />
                <span>카메라로 직접 촬영</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhotoMenuOpen(false);
                  fileInputRef.current?.click();
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F1F5F9] text-[#1E293B] text-[12px] font-bold"
              >
                <ImagePlus className="w-4 h-4 text-[#4F46E5]" />
                <span>앨범 다중 선택</span>
              </button>
            </div>
          )}
        </div>

        {/* Main Form Card */}
        <section className="bg-white rounded-3xl border border-[#E8ECF4] shadow-xs p-4 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#111827] mb-2">글 제목</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="컴퓨터정보과 C++ 완벽 가이드 교재"
              className="w-full h-12 px-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#4F46E5] focus:bg-white text-[14px] text-[#111827] placeholder:text-[#94A3B8] outline-none transition-colors"
            />
          </div>

          {/* Category & Major */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#111827] mb-2">
              카테고리 및 전공
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative">
                <select
                  value={categoryLabel}
                  onChange={(e) => setCategoryLabel(e.target.value)}
                  className="w-full h-11 pl-3 pr-8 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] font-semibold text-[#111827] appearance-none outline-none focus:border-[#4F46E5]"
                >
                  {ENROLL_CATEGORIES.map((c) => (
                    <option key={c.label} value={c.label}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#64748B] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={majorYear}
                  onChange={(e) => setMajorYear(e.target.value)}
                  className="w-full h-11 pl-3 pr-8 rounded-2xl bg-[#F5F7FF] border border-[#818CF8] text-[13px] font-bold text-[#4F46E5] appearance-none outline-none"
                >
                  {MAJOR_YEAR_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#4F46E5] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Condition Chips */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#111827] mb-2">물품 상태</label>
            <div className="flex flex-wrap gap-2">
              {CONDITION_CHIPS.map((chip) => {
                const active = conditionStatus === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setConditionStatus(chip)}
                    className={`px-3.5 py-2 rounded-full text-[12px] font-bold transition-all ${
                      active
                        ? 'bg-[#4F46E5] text-white shadow-xs'
                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price + Guide */}
          <div className="space-y-2.5">
            <label className="block text-[13px] font-extrabold text-[#111827]">
              판매 희망 가격
            </label>
            <div className="flex items-center gap-2 h-12 px-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] focus-within:border-[#4F46E5] focus-within:bg-white">
              <span className="text-[15px] font-bold text-[#94A3B8]">₩</span>
              <input
                type="text"
                inputMode="numeric"
                value={priceText}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="15,000"
                className="w-full bg-transparent text-[16px] font-extrabold text-[#111827] outline-none tabular-nums"
              />
            </div>

            <div className="flex items-start gap-2.5 bg-[#EEF1FB] text-[#4338CA] rounded-2xl p-3">
              <Lightbulb className="w-4 h-4 mt-0.5 shrink-0" />
              <p className="text-[12px] font-semibold leading-relaxed">{getPriceTip()}</p>
            </div>
          </div>

          {/* Optional Description */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#111827] mb-2">
              상세 설명 (선택)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="수업명, 필기 여부, 구성품 등 학우에게 전할 내용을 적어주세요."
              className="w-full p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#4F46E5] focus:bg-white text-[13px] text-[#111827] placeholder:text-[#94A3B8] outline-none resize-none"
            />
          </div>

          {/* Preferred Campus Zones (Multi-Select) */}
          <div className="space-y-3">
            <label className="block text-[13px] font-extrabold text-[#111827]">
              캠퍼스 안심 직거래 장소 (중복 선택)
            </label>
            <div className="flex flex-wrap gap-2">
              {CAMPUS_ZONES.map((zone) => {
                const active = selectedZones.includes(zone);
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => toggleZone(zone)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-bold border transition-all ${
                      active
                        ? 'bg-[#F5F7FF] border-[#4F46E5] text-[#4F46E5]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    <span>{zone}</span>
                  </button>
                );
              })}
            </div>

            {/* Priority Free Time Checkbox */}
            <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
              <button
                type="button"
                role="checkbox"
                aria-checked={priorityFreeTime}
                onClick={() => setPriorityFreeTime((v) => !v)}
                className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                  priorityFreeTime
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-white border border-[#CBD5E1]'
                }`}
              >
                {priorityFreeTime && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </button>
              <span className="text-[12.5px] font-semibold text-[#334155]">
                화/목 점심 공강 시간 (12:00~13:00) 우선 거래 희망
              </span>
            </label>
          </div>
        </section>

        {/* Bottom Green Reward Box */}
        <div className="flex items-center gap-3 bg-[#ECFDF5] text-[#047857] rounded-2xl px-4 py-3.5">
          <HandHeart className="w-5 h-5 shrink-0" />
          <p className="text-[12.5px] font-bold leading-snug">
            후배에게 물려주는 따뜻한 나눔! 거래 완료 시 매너학점 +0.2점이 부여됩니다.
          </p>
        </div>
      </div>

      <CameraModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleCameraCapture}
        onFallbackToFilePicker={() => fileInputRef.current?.click()}
      />
    </div>
  );
};
