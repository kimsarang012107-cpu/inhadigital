import React, { useEffect, useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ChatScreen } from './components/ChatScreen';
import { DetailScreen } from './components/DetailScreen';
import { EnrollScreen } from './components/EnrollScreen';
import { HomeMarketScreen } from './components/HomeMarketScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import {
  DEFAULT_STUDENT_PROFILE,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CHAT_ROOMS,
  INITIAL_LISTINGS,
} from './data/mockData';
import { MarketService } from './lib/supabase';
import {
  ChatMessage,
  ChatRoom,
  Listing,
  ListingStatus,
  ReportPayload,
  ScreenName,
  StudentProfile,
} from './types/market';

const SUPABASE_URL = 'https://njroeogzdzqupjvytzxz.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

export default function App() {
  const marketService = useMemo(
    () => new MarketService(SUPABASE_URL, SUPABASE_ANON_KEY),
    []
  );

  const [screen, setScreen] = useState<ScreenName>('onboarding');
  const [onboardingTab, setOnboardingTab] = useState<'webmail' | 'ocr'>('webmail');
  const [previousScreen, setPreviousScreen] = useState<ScreenName>('home');

  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_STUDENT_PROFILE);
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [likedIds, setLikedIds] = useState<string[]>([
    'listing-vernier-kit',
    'listing-air-hairkit',
  ]);
  const [selectedListingId, setSelectedListingId] = useState<string>(INITIAL_LISTINGS[3].id);

  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(INITIAL_CHAT_ROOMS);
  const [activeRoomId, setActiveRoomId] = useState<string>(INITIAL_CHAT_ROOMS[0].id);
  const [messagesByRoom, setMessagesByRoom] =
    useState<Record<string, ChatMessage[]>>(INITIAL_CHAT_MESSAGES);

  const [reportTargetName, setReportTargetName] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    let active = true;
    const loadRemoteListings = async () => {
      if (!marketService.isConfigured) return;
      const remote = await marketService.fetchListings();
      if (active && remote && remote.length > 0) {
        setListings(remote);
      }
    };
    loadRemoteListings();
    return () => {
      active = false;
    };
  }, [marketService]);

  const selectedListing =
    listings.find((item) => item.id === selectedListingId) ?? listings[0];

  const handleOnboardingComplete = async (info: {
    studentId: string;
    department: string;
    admissionYear: string;
  }) => {
    const updatedProfile: StudentProfile = {
      ...profile,
      student_id: info.studentId,
      department: info.department,
      admission_year: info.admissionYear,
      is_verified: true,
    };
    setProfile(updatedProfile);
    await marketService.upsertStudentProfile(updatedProfile);
    setScreen('home');
    showToast(`인하공전 ${info.department} 재학생 인증이 완료되었습니다.`);
  };

  const handleSelectListing = (listing: Listing) => {
    const nextViews = listing.views_count + 1;
    setListings((prev) =>
      prev.map((item) =>
        item.id === listing.id ? { ...item, views_count: nextViews } : item
      )
    );
    marketService.updateListingFields(listing.id, { views_count: nextViews });
    setPreviousScreen(screen === 'categories' ? 'categories' : screen === 'profile' ? 'profile' : 'home');
    setSelectedListingId(listing.id);
    setScreen('detail');
  };

  const handleToggleLike = (listingId: string) => {
    const alreadyLiked = likedIds.includes(listingId);
    const target = listings.find((l) => l.id === listingId);
    if (!target) return;

    const nextLikes = Math.max(0, target.likes_count + (alreadyLiked ? -1 : 1));
    setLikedIds((prev) =>
      alreadyLiked ? prev.filter((id) => id !== listingId) : [...prev, listingId]
    );
    setListings((prev) =>
      prev.map((item) =>
        item.id === listingId ? { ...item, likes_count: nextLikes } : item
      )
    );
    marketService.updateListingFields(listingId, { likes_count: nextLikes });
  };

  const ensureRoomForListing = async (listing: Listing, selectedZone?: string): Promise<ChatRoom> => {
    const existing = chatRooms.find((r) => r.listing_id === listing.id);
    if (existing) {
      if (marketService.isConfigured) {
        const remoteMsgs = await marketService.fetchChatMessages(existing.id);
        if (remoteMsgs) {
          setMessagesByRoom((prev) => ({ ...prev, [existing.id]: remoteMsgs }));
        }
      }
      return existing;
    }

    const newRoom: ChatRoom = {
      id: `room-${listing.id}`,
      listing_id: listing.id,
      listing_title: listing.title,
      listing_price_krw: listing.price_krw,
      listing_status: listing.status === '예약중' ? '예약 진행 중' : listing.status,
      listing_image_url: listing.image_url || listing.images[0] || null,
      partner_name: listing.seller_name,
      partner_major_year: listing.seller_major_year.replace(' 인증', ''),
      partner_manner_score: listing.seller_manner_score,
      partner_grade: `${listing.seller_manner_score.toFixed(2)} A+`,
      last_message: selectedZone
        ? `${selectedZone} 직거래 문의드립니다!`
        : '안녕하세요! 물품 구매 가능할까요?',
      updated_at: new Date().toISOString(),
    };

    const initialMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      listing_id: listing.id,
      room_id: newRoom.id,
      sender_name: profile.nickname,
      sender_role: 'me',
      message: selectedZone
        ? `안녕하세요! '${listing.title}' ${selectedZone}에서 직거래 가능할까요?`
        : `안녕하세요! '${listing.title}' 구매 가능할까요?`,
      message_type: 'text',
      created_at: new Date().toISOString(),
    };

    setChatRooms((prev) => [newRoom, ...prev]);
    setMessagesByRoom((prev) => ({ ...prev, [newRoom.id]: [initialMsg] }));
    marketService.sendChatMessage({
      listing_id: initialMsg.listing_id,
      room_id: initialMsg.room_id,
      sender_name: initialMsg.sender_name,
      sender_role: initialMsg.sender_role,
      message: initialMsg.message,
      message_type: initialMsg.message_type,
    });
    return newRoom;
  };

  const handleOpenChatFromDetail = async (listing: Listing, selectedZone: string) => {
    const room = await ensureRoomForListing(listing, selectedZone);
    setActiveRoomId(room.id);
    setPreviousScreen('detail');
    setScreen('chat');
  };

  const handleReserveSafeTrade = async (listing: Listing, selectedZone: string) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === listing.id
          ? { ...item, status: '예약중', campus_zone: selectedZone }
          : item
      )
    );
    await marketService.updateListingFields(listing.id, {
      status: '예약중',
      campus_zone: selectedZone,
    });

    const room = await ensureRoomForListing({ ...listing, status: '예약중' }, selectedZone);
    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === room.id ? { ...r, listing_status: '예약 진행 중' } : r
      )
    );
    setActiveRoomId(room.id);
    setPreviousScreen('detail');
    setScreen('chat');
    showToast('안전거래 예약이 요청되었습니다. 공강 퀵-약속을 확정해 보세요!');
  };

  const handleSubmitListing = async (
    draft: Omit<Listing, 'id' | 'created_at'>,
    photoFiles: { file?: File; previewUrl: string }[]
  ) => {
    const uploadedUrls = await Promise.all(
      photoFiles.map(async (item) => {
        if (item.file) {
          return marketService.uploadListingImage(item.file);
        }
        return item.previewUrl;
      })
    );

    const finalPayload: Omit<Listing, 'id' | 'created_at'> = {
      ...draft,
      image_url: uploadedUrls[0] ?? null,
      images: uploadedUrls,
    };

    const inserted = await marketService.createListing(finalPayload);
    const createdListing: Listing = inserted ?? {
      ...finalPayload,
      id: `listing-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    setListings((prev) => [createdListing, ...prev]);
    setScreen('home');
    showToast('캠퍼스 물품이 등록되었습니다!');
  };

  const handleSendMessage = async (
    roomId: string,
    payload: {
      message: string;
      message_type: 'text' | 'image' | 'appointment';
      appointment_time?: string;
      appointment_place?: string;
      image_url?: string;
    }
  ) => {
    const room = chatRooms.find((r) => r.id === roomId);
    if (!room) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      listing_id: room.listing_id,
      room_id: roomId,
      sender_name: profile.nickname,
      sender_role: 'me',
      message: payload.message,
      message_type: payload.message_type,
      appointment_time: payload.appointment_time ?? null,
      appointment_place: payload.appointment_place ?? null,
      image_url: payload.image_url ?? null,
      created_at: new Date().toISOString(),
    };

    setMessagesByRoom((prev) => ({
      ...prev,
      [roomId]: [...(prev[roomId] ?? []), newMsg],
    }));

    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? { ...r, last_message: payload.message, updated_at: new Date().toISOString() }
          : r
      )
    );

    await marketService.sendChatMessage({
      listing_id: newMsg.listing_id,
      room_id: newMsg.room_id,
      sender_name: newMsg.sender_name,
      sender_role: newMsg.sender_role,
      message: newMsg.message,
      message_type: newMsg.message_type,
      appointment_time: newMsg.appointment_time,
      appointment_place: newMsg.appointment_place,
      image_url: newMsg.image_url,
    });
  };

  const handleConfirmAppointment = async (
    room: ChatRoom,
    timeLabel: string,
    placeLabel: string
  ) => {
    await handleSendMessage(room.id, {
      message: `${room.partner_name} 학우와의 직거래 약속이 확정되었습니다!`,
      message_type: 'appointment',
      appointment_time: timeLabel,
      appointment_place: placeLabel,
    });

    setListings((prev) =>
      prev.map((item) =>
        item.id === room.listing_id ? { ...item, status: '예약중' } : item
      )
    );
    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === room.id ? { ...r, listing_status: '예약 진행 중' } : r
      )
    );
    await marketService.updateListingStatus(room.listing_id, '예약중');
    showToast('약속 확정 및 캘린더(.ics) 파일이 다운로드되었습니다!');
  };

  const handleUpdateListingStatus = async (listingId: string, status: ListingStatus) => {
    setListings((prev) =>
      prev.map((item) => (item.id === listingId ? { ...item, status } : item))
    );
    setChatRooms((prev) =>
      prev.map((r) =>
        r.listing_id === listingId
          ? {
              ...r,
              listing_status: status === '예약중' ? '예약 진행 중' : status,
            }
          : r
      )
    );
    await marketService.updateListingStatus(listingId, status);

    if (status === '거래완료') {
      const nextScore = Math.min(4.5, Number((profile.manner_score + 0.04).toFixed(2)));
      const updatedProfile: StudentProfile = {
        ...profile,
        manner_score: nextScore,
        trade_count: profile.trade_count + 1,
      };
      setProfile(updatedProfile);
      await marketService.upsertStudentProfile(updatedProfile);
      showToast('거래가 완료되어 매너학점이 상승했습니다!');
    }
  };

  const handleUpdateProfile = async (patch: Partial<StudentProfile>) => {
    const updated = { ...profile, ...patch };
    setProfile(updated);
    await marketService.upsertStudentProfile(updated);
  };

  const handleSubmitReport = async (report: ReportPayload) => {
    await marketService.submitReport(report);
    setReportTargetName(null);
    showToast('비매너 학우 신고가 안전 센터에 접수되었습니다.');
  };

  const showBottomNav =
    screen === 'home' || screen === 'categories' || screen === 'profile';

  return (
    <div className="min-h-screen w-full bg-[#EEF1F7] flex justify-center">
      {/* Mobile App Frame (max-width 430px centered) */}
      <main className="w-full max-w-[430px] min-h-screen bg-[#F8F9FC] shadow-2xl shadow-slate-900/10 border-x border-[#E2E8F0]/80 flex flex-col relative overflow-x-clip">
        {/* Global Toast Feedback */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-[390px] bg-[#111827]/92 backdrop-blur-md text-white text-[12.5px] font-semibold px-4 py-3 rounded-2xl shadow-xl text-center"
          >
            {toastMessage}
          </div>
        )}

        <div className="flex-1 flex flex-col">
          {screen === 'onboarding' && (
            <OnboardingScreen
              initialTab={onboardingTab}
              onComplete={handleOnboardingComplete}
              onNotify={showToast}
            />
          )}

          {(screen === 'home' || screen === 'categories') && (
            <HomeMarketScreen
              listings={listings}
              likedIds={likedIds}
              mode={screen === 'categories' ? 'categories' : 'home'}
              onSelectListing={handleSelectListing}
              onToggleLike={handleToggleLike}
              onOpenEnroll={() => {
                setPreviousScreen(screen);
                setScreen('enroll');
              }}
            />
          )}

          {screen === 'detail' && selectedListing && (
            <DetailScreen
              listing={selectedListing}
              isLiked={likedIds.includes(selectedListing.id)}
              onBack={() => setScreen(previousScreen)}
              onToggleLike={handleToggleLike}
              onOpenChat={handleOpenChatFromDetail}
              onReserveSafeTrade={handleReserveSafeTrade}
              onNotify={showToast}
            />
          )}

          {screen === 'enroll' && (
            <EnrollScreen
              profile={profile}
              onClose={() => setScreen(previousScreen === 'enroll' ? 'home' : previousScreen)}
              onSubmitListing={handleSubmitListing}
              onNotify={showToast}
            />
          )}

          {screen === 'chat' && (
            <ChatScreen
              rooms={chatRooms}
              activeRoomId={activeRoomId}
              messagesByRoom={messagesByRoom}
              onSelectRoom={(id) => setActiveRoomId(id)}
              onBack={() => setScreen(previousScreen === 'chat' ? 'home' : previousScreen)}
              onSendMessage={handleSendMessage}
              onConfirmAppointment={handleConfirmAppointment}
              onUpdateRoomListingStatus={handleUpdateListingStatus}
              onReportPartner={(partnerName) => {
                setReportTargetName(partnerName);
                setScreen('profile');
              }}
              onNotify={showToast}
            />
          )}

          {screen === 'profile' && (
            <ProfileScreen
              profile={profile}
              listings={listings}
              initialReportTarget={reportTargetName}
              onSelectListing={handleSelectListing}
              onUpdateProfile={handleUpdateProfile}
              onMarkListingCompleted={(id) => handleUpdateListingStatus(id, '거래완료')}
              onSubmitReport={handleSubmitReport}
              onReverifyStudentId={() => {
                setOnboardingTab('ocr');
                setScreen('onboarding');
                showToast('모바일 학생증 재인증 화면으로 이동합니다.');
              }}
              onNotify={showToast}
            />
          )}
        </div>

        {showBottomNav && (
          <BottomNav
            activeScreen={screen}
            unreadChatCount={chatRooms.length}
            onNavigate={(target) => {
              if (target === 'enroll') {
                setPreviousScreen(screen);
                setScreen('enroll');
                return;
              }
              if (target === 'chat') {
                setPreviousScreen(screen);
                setScreen('chat');
                return;
              }
              setReportTargetName(null);
              setScreen(target);
            }}
          />
        )}
      </main>
    </div>
  );
}
