import React, { useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  BookOpen,
  ChevronRight,
  Clock,
  MessageSquare,
  Settings,
  Star,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { INITIAL_REVIEWS } from '../data/mockData';
import { Listing, ReportPayload, StudentProfile } from '../types/market';
import { ItemArtwork } from './ItemArtwork';

interface ProfileScreenProps {
  profile: StudentProfile;
  listings: Listing[];
  initialReportTarget?: string | null;
  onSelectListing: (listing: Listing) => void;
  onUpdateProfile: (patch: Partial<StudentProfile>) => Promise<void>;
  onMarkListingCompleted: (listingId: string) => void;
  onSubmitReport: (report: ReportPayload) => Promise<void>;
  onReverifyStudentId: () => void;
  onNotify: (message: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  listings,
  initialReportTarget = null,
  onSelectListing,
  onUpdateProfile,
  onMarkListingCompleted,
  onSubmitReport,
  onReverifyStudentId,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<'selling' | 'completed' | 'reviews'>('selling');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [escrowOpen, setEscrowOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(Boolean(initialReportTarget));

  // Edit profile state
  const [editNickname, setEditNickname] = useState(profile.nickname);
  const [editBio, setEditBio] = useState(profile.bio);

  // Escrow state
  const [escrowBank, setEscrowBank] = useState(profile.escrow_bank || '신한은행 (인하캠퍼스 지점)');
  const [escrowAccount, setEscrowAccount] = useState(profile.escrow_account || '110-482-910283');

  // Report state
  const [reportTarget, setReportTarget] = useState(initialReportTarget || '익명 거래자');
  const [reportReason, setReportReason] = useState('약속 시간 노쇼 (무단 불참)');
  const [reportDetails, setReportDetails] = useState('');
  const [isReporting, setIsReporting] = useState(false);

  const mySellingListings = listings.filter(
    (l) => l.seller_name === profile.nickname && l.status !== '거래완료'
  );
  const myCompletedListings = listings.filter(
    (l) => l.seller_name === profile.nickname && l.status === '거래완료'
  );

  const completedTotal = Math.max(profile.trade_count, myCompletedListings.length);
  const gaugePercent = Math.min(100, Math.max(20, (profile.manner_score / 4.5) * 100));

  const getTagStyle = (tone: string) => {
    switch (tone) {
      case 'indigo':
        return {
          bg: 'bg-[#EEF1FB] text-[#4F46E5]',
          Icon: Clock,
        };
      case 'blue':
        return {
          bg: 'bg-[#EFF6FF] text-[#2563EB]',
          Icon: BookOpen,
        };
      case 'orange':
        return {
          bg: 'bg-[#FFF4EF] text-[#EA580C]',
          Icon: MessageSquare,
        };
      default:
        return {
          bg: 'bg-[#ECFDF5] text-[#059669]',
          Icon: Wrench,
        };
    }
  };

  const handleSaveProfile = async () => {
    if (!editNickname.trim()) {
      onNotify('닉네임을 입력해 주세요.');
      return;
    }
    await onUpdateProfile({
      nickname: editNickname.trim(),
      bio: editBio.trim(),
    });
    setSettingsOpen(false);
    onNotify('프로필 정보가 저장되었습니다.');
  };

  const handleSaveEscrow = async () => {
    await onUpdateProfile({
      escrow_bank: escrowBank,
      escrow_account: escrowAccount,
    });
    setEscrowOpen(false);
    onNotify('안전거래 에스크로 정산 계좌가 업데이트되었습니다.');
  };

  const handleSendReport = async () => {
    if (!reportTarget.trim() || !reportDetails.trim()) {
      onNotify('신고 대상과 상세 사유를 입력해 주세요.');
      return;
    }
    setIsReporting(true);
    try {
      await onSubmitReport({
        reporter_name: profile.nickname,
        target_user_name: reportTarget.trim(),
        reason: reportReason,
        details: reportDetails.trim(),
      });
      setReportDetails('');
      setReportOpen(false);
    } finally {
      setIsReporting(false);
    }
  };

  return (
    <div className="min-h-full bg-[#F8F9FC] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#EEF1F7] px-4 h-14 flex items-center justify-between">
        <h1 className="text-[19px] font-extrabold text-[#111827]">마이 인하</h1>
        <button
          type="button"
          onClick={() => {
            setEditNickname(profile.nickname);
            setEditBio(profile.bio);
            setSettingsOpen(true);
          }}
          aria-label="프로필 설정"
          className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-[#111827] hover:bg-[#F1F3F9]"
        >
          <Settings className="w-5 h-5" />
        </button>
      </header>

      <div className="px-4 pt-4 space-y-3.5">
        {/* Profile Card */}
        <section className="bg-white rounded-3xl border border-[#E8ECF4] p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-full bg-[#EEF1FB] border-2 border-[#C7D2FE] flex items-center justify-center text-[#4F46E5] font-extrabold text-[17px] shrink-0">
              {profile.nickname.slice(0, 2)}
            </div>
            <div className="min-w-0 space-y-1.5">
              <h2 className="text-[19px] font-extrabold text-[#111827] truncate">
                {profile.nickname}
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[11.5px] font-bold">
                <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  인하공전 {profile.department} {profile.admission_year} 인증됨
                </span>
              </span>
            </div>
          </div>

          <p className="text-[13px] leading-relaxed text-[#475569]">{profile.bio}</p>
        </section>

        {/* Manner Grade Dashboard */}
        <section className="bg-white rounded-3xl border border-[#E8ECF4] p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-extrabold text-[#111827]">매너학점 대시보드</h2>
            <span className="px-2.5 py-1 rounded-full bg-[#EEF1FB] text-[#4F46E5] text-[11.5px] font-bold">
              A+ 우수 학우
            </span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-[32px] font-extrabold text-[#4F46E5] leading-none tabular-nums">
              {profile.manner_score.toFixed(2)}
            </span>
            <span className="text-[14px] font-semibold text-[#64748B] tabular-nums">/ 4.50</span>
          </div>

          {/* Gradient Gauge Bar */}
          <div className="relative pt-1 pb-2">
            <div className="h-3 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#9333EA] to-[#DC3A1A] transition-all duration-300"
                style={{ width: `${gaugePercent}%` }}
              />
            </div>
            <div
              className="absolute top-0 -translate-x-1/2 w-6 h-6 rounded-full bg-[#DC3A1A] border-2 border-white shadow-md flex items-center justify-center"
              style={{ left: `calc(${Math.min(95, gaugePercent)}%)` }}
            >
              <span className="w-2 h-2 rounded-full bg-white" />
            </div>
          </div>

          <p className="text-[12px] text-[#64748B] tabular-nums">
            거래 완료 {completedTotal}회 · 후기 {profile.review_count}개 · 응답률{' '}
            {profile.response_rate}% (보통 5분 내 응답)
          </p>
        </section>

        {/* Praise Tags */}
        <section className="bg-white rounded-3xl border border-[#E8ECF4] p-4 shadow-xs space-y-3">
          <h2 className="text-[15px] font-extrabold text-[#111827]">학우들이 남긴 칭찬 태그</h2>
          <div className="flex flex-col items-start gap-2">
            {profile.praise_tags.map((tag) => {
              const { bg, Icon } = getTagStyle(tag.tone);
              return (
                <div
                  key={tag.label}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12px] font-bold ${bg}`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {tag.label} ({tag.count})
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3-Tab Activity Section */}
        <section className="bg-white rounded-3xl border border-[#E8ECF4] overflow-hidden shadow-xs">
          <div className="grid grid-cols-3 border-b border-[#E8ECF4]">
            <button
              type="button"
              onClick={() => setActiveTab('selling')}
              className={`py-3 text-[12.5px] font-bold border-b-2 transition-colors ${
                activeTab === 'selling'
                  ? 'border-[#4F46E5] text-[#4F46E5]'
                  : 'border-transparent text-[#64748B]'
              }`}
            >
              판매 물품 ({mySellingListings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('completed')}
              className={`py-3 text-[12.5px] font-bold border-b-2 transition-colors ${
                activeTab === 'completed'
                  ? 'border-[#4F46E5] text-[#4F46E5]'
                  : 'border-transparent text-[#64748B]'
              }`}
            >
              거래 완료 ({completedTotal})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`py-3 text-[12.5px] font-bold border-b-2 transition-colors ${
                activeTab === 'reviews'
                  ? 'border-[#4F46E5] text-[#4F46E5]'
                  : 'border-transparent text-[#64748B]'
              }`}
            >
              받은 학우 후기 ({profile.review_count})
            </button>
          </div>

          <div className="p-3 space-y-2.5">
            {activeTab === 'selling' && (
              <>
                {mySellingListings.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#64748B]">
                    현재 판매 중인 물품이 없습니다.
                  </p>
                ) : (
                  mySellingListings.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => onSelectListing(item)}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#F8FAFC] hover:bg-[#F1F5F9] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#EFF2F8] shrink-0">
                          <ItemArtwork
                            imageUrl={item.image_url || item.images[0]}
                            category={item.category}
                            title={item.title}
                            compact
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-[#111827] truncate">
                            {item.title}
                          </p>
                          <p className="text-[12.5px] font-extrabold text-[#4F46E5] tabular-nums">
                            {item.price_krw.toLocaleString('ko-KR')}원
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMarkListingCompleted(item.id);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-[11px] font-bold text-[#334155] hover:border-[#4F46E5] shrink-0"
                      >
                        완료 처리
                      </button>
                    </div>
                  ))
                )}
              </>
            )}

            {activeTab === 'completed' && (
              <>
                {myCompletedListings.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectListing(item)}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#F8FAFC] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#EFF2F8] shrink-0">
                        <ItemArtwork
                          imageUrl={item.image_url || item.images[0]}
                          category={item.category}
                          title={item.title}
                          compact
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#111827] truncate">{item.title}</p>
                        <p className="text-[12px] text-[#64748B] tabular-nums">
                          {item.price_krw.toLocaleString('ko-KR')}원 · 거래완료
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#059669] text-[10.5px] font-bold shrink-0">
                      +0.2 매너점수
                    </span>
                  </div>
                ))}
              </>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-2.5">
                {INITIAL_REVIEWS.map((rev) => (
                  <div key={rev.id} className="p-3 rounded-2xl bg-[#F8FAFC] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12.5px] font-bold text-[#111827]">
                        {rev.reviewer_name}{' '}
                        <span className="font-medium text-[#64748B]">· {rev.reviewer_major}</span>
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#EA580C]">
                        <Star className="w-3 h-3 fill-[#EA580C]" />
                        {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#334155] leading-relaxed">{rev.comment}</p>
                    <p className="text-[11px] text-[#94A3B8]">
                      {rev.item_title} · {rev.created_at}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Student Safety Center */}
        <section className="bg-white rounded-3xl border border-[#E8ECF4] overflow-hidden shadow-xs">
          <div className="px-4 pt-3.5 pb-1.5">
            <h2 className="text-[12.5px] font-bold text-[#64748B]">재학생 안전 센터</h2>
          </div>

          <button
            type="button"
            onClick={onReverifyStudentId}
            className="w-full flex items-center justify-between px-4 py-3.5 border-b border-[#F1F5F9] hover:bg-[#F8FAFC] transition-colors text-left"
          >
            <span className="flex items-center gap-3 text-[13.5px] font-bold text-[#111827]">
              <BadgeCheck className="w-5 h-5 text-[#4F46E5] shrink-0" />
              <span>학생증 재인증 (매 학기 자동 갱신)</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          </button>

          <button
            type="button"
            onClick={() => setEscrowOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3.5 border-b border-[#F1F5F9] hover:bg-[#F8FAFC] transition-colors text-left"
          >
            <span className="flex items-center gap-3 text-[13.5px] font-bold text-[#111827]">
              <Wallet className="w-5 h-5 text-[#10B981] shrink-0" />
              <span>안전거래 에스크로 정산 계좌</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          </button>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-[#FFF5F2] transition-colors text-left"
          >
            <span className="flex items-center gap-3 text-[13.5px] font-bold text-[#111827]">
              <AlertTriangle className="w-5 h-5 text-[#EA580C] shrink-0" />
              <span>비매너 학우 신고 센터</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          </button>
        </section>
      </div>

      {/* Edit Profile Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#111827]">프로필 설정</h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F1F5F9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">닉네임</label>
                <input
                  type="text"
                  value={editNickname}
                  onChange={(e) => setEditNickname(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">자기소개</label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm resize-none"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleSaveProfile}
              className="w-full h-12 rounded-2xl bg-[#4F46E5] text-white text-sm font-bold"
            >
              저장하기
            </button>
          </div>
        </div>
      )}

      {/* Escrow Modal */}
      {escrowOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#111827]">
                안전거래 에스크로 정산 계좌
              </h3>
              <button
                type="button"
                onClick={() => setEscrowOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F1F5F9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#ECFDF5] rounded-2xl p-3.5 text-xs text-[#047857] font-semibold leading-relaxed">
              캠퍼스 안심페이 결제 대금은 구매자 대면 확인 직후 아래 등록된 학생 본인 계좌로 즉시
              정산됩니다. (수수료 0원)
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">은행명</label>
                <input
                  type="text"
                  value={escrowBank}
                  onChange={(e) => setEscrowBank(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">계좌번호</label>
                <input
                  type="text"
                  value={escrowAccount}
                  onChange={(e) => setEscrowAccount(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-semibold tabular-nums"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleSaveEscrow}
              className="w-full h-12 rounded-2xl bg-[#10B981] text-white text-sm font-bold"
            >
              정산 계좌 저장하기
            </button>
          </div>
        </div>
      )}

      {/* Report Center Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#111827]">
                비매너 학우 신고 센터
              </h3>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F1F5F9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">신고 대상 닉네임</label>
                <input
                  type="text"
                  value={reportTarget}
                  onChange={(e) => setReportTarget(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">신고 사유</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-semibold"
                >
                  <option value="약속 시간 노쇼 (무단 불참)">약속 시간 노쇼 (무단 불참)</option>
                  <option value="물품 상태 설명과 다름">물품 상태 설명과 다름</option>
                  <option value="욕설 및 비매너 채팅">욕설 및 비매너 채팅</option>
                  <option value="외부인 또는 사기 의심">외부인 또는 사기 의심</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">상세 내용</label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="발생 일시와 구체적인 상황을 적어주시면 학생자치 안전팀이 즉시 확인합니다."
                  className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm resize-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSendReport}
              disabled={isReporting}
              className="w-full h-12 rounded-2xl bg-[#DC3A1A] hover:bg-[#C23215] disabled:opacity-60 text-white text-sm font-bold"
            >
              {isReporting ? '신고 접수 중...' : '신고 접수하기'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
