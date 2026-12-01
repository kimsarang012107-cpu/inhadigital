import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Mic,
  MoreVertical,
  Plus,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { ChatMessage, ChatRoom, ListingStatus } from '../types/market';
import { downloadAppointmentIcs } from '../utils/ics';
import { ItemArtwork } from './ItemArtwork';
import { fileToDataUrl } from '../lib/supabase';

interface ChatScreenProps {
  rooms: ChatRoom[];
  activeRoomId: string;
  messagesByRoom: Record<string, ChatMessage[]>;
  onSelectRoom: (roomId: string) => void;
  onBack: () => void;
  onSendMessage: (
    roomId: string,
    payload: {
      message: string;
      message_type: 'text' | 'image' | 'appointment';
      appointment_time?: string;
      appointment_place?: string;
      image_url?: string;
    }
  ) => Promise<void>;
  onConfirmAppointment: (
    room: ChatRoom,
    timeLabel: string,
    placeLabel: string
  ) => Promise<void>;
  onUpdateRoomListingStatus: (listingId: string, status: ListingStatus) => void;
  onReportPartner: (partnerName: string, listingId: string) => void;
  onNotify: (message: string) => void;
}

const FREE_TIME_SLOTS = [
  '내일 3교시 공강 (11:50~12:30)',
  '내일 점심시간 (12:30~13:20)',
  '수업 종료 직후 (17:10)',
];

const MEET_PLACES = ['7호관 1층 로비', '학생회관 무인편의점'];

export const ChatScreen: React.FC<ChatScreenProps> = ({
  rooms,
  activeRoomId,
  messagesByRoom,
  onSelectRoom,
  onBack,
  onSendMessage,
  onConfirmAppointment,
  onUpdateRoomListingStatus,
  onReportPartner,
  onNotify,
}) => {
  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];
  const messages = messagesByRoom[activeRoom.id] ?? [];

  const [selectedTime, setSelectedTime] = useState(FREE_TIME_SLOTS[0]);
  const [selectedPlace, setSelectedPlace] = useState(MEET_PLACES[0]);
  const [inputText, setInputText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showRoomSwitcher, setShowRoomSwitcher] = useState(false);
  const chatPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeRoom.id]);

  const handleSendText = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = inputText.trim();
    if (!text) return;
    setInputText('');
    await onSendMessage(activeRoom.id, {
      message: text,
      message_type: 'text',
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await fileToDataUrl(file);
    await onSendMessage(activeRoom.id, {
      message: '사진을 전송했습니다.',
      message_type: 'image',
      image_url: url,
    });
    e.target.value = '';
  };

  const handleConfirmQuickAppointment = async () => {
    await onConfirmAppointment(activeRoom, selectedTime, selectedPlace);
    downloadAppointmentIcs({
      title: activeRoom.listing_title,
      timeLabel: selectedTime,
      location: selectedPlace,
      partnerName: activeRoom.partner_name,
      priceKrw: activeRoom.listing_price_krw,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col">
      {/* Top Partner Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#EEF1F7]">
        <div className="flex items-center justify-between px-3 h-14">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로 가기"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#F1F3F9] shrink-0"
            >
              <ArrowLeft className="w-5 h-5 text-[#111827]" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-extrabold text-[#111827] truncate">
                  {activeRoom.partner_name}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[10.5px] font-bold tabular-nums shrink-0">
                  {activeRoom.partner_grade}
                </span>
              </div>
              <p className="text-[11.5px] text-[#64748B] truncate">
                {activeRoom.partner_major_year}
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-1">
            {rooms.length > 1 && (
              <button
                type="button"
                onClick={() => setShowRoomSwitcher((s) => !s)}
                className="px-2.5 py-1 rounded-xl bg-[#F1F3F9] text-[11px] font-bold text-[#475569]"
              >
                대화목록 ({rooms.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="채팅 메뉴"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#F1F3F9]"
            >
              <MoreVertical className="w-5 h-5 text-[#334155]" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-12 w-48 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-1.5 z-30">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateRoomListingStatus(activeRoom.listing_id, '거래완료');
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-[12.5px] font-bold text-[#047857] hover:bg-[#ECFDF5]"
                >
                  직거래 완료 처리하기
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onReportPartner(activeRoom.partner_name, activeRoom.listing_id);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-[12.5px] font-bold text-[#DC3A1A] hover:bg-[#FFF2EC]"
                >
                  비매너 학우 신고하기
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Optional Room Switcher */}
        {showRoomSwitcher && (
          <div className="px-4 py-2 bg-[#F8FAFC] border-t border-[#EEF1F7] flex gap-2 overflow-x-auto no-scrollbar">
            {rooms.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  onSelectRoom(room.id);
                  setShowRoomSwitcher(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold whitespace-nowrap shrink-0 border ${
                  room.id === activeRoom.id
                    ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                    : 'bg-white text-[#334155] border-[#E2E8F0]'
                }`}
              >
                {room.partner_name} · {room.listing_title.slice(0, 10)}
              </button>
            ))}
          </div>
        )}

        {/* Pinned Listing Summary */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#F1F5F9] bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#EFF2F8] border border-[#E2E8F0] overflow-hidden shrink-0">
              <ItemArtwork
                imageUrl={activeRoom.listing_image_url}
                category="전공서적"
                title={activeRoom.listing_title}
                compact
              />
            </div>
            <div className="min-w-0">
              <p className="text-[13.5px] font-extrabold text-[#111827] truncate">
                {activeRoom.listing_title}
              </p>
              <p className="text-[13.5px] font-extrabold text-[#111827] tabular-nums">
                {activeRoom.listing_price_krw.toLocaleString('ko-KR')}원
              </p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-[#EEF1FB] text-[#4F46E5] text-[11px] font-bold shrink-0">
            {activeRoom.listing_status}
          </span>
        </div>
      </header>

      {/* Messages + Quick Appointment Card */}
      <div className="flex-1 px-4 py-4 space-y-3.5 overflow-y-auto">
        {messages.map((msg) => {
          if (msg.message_type === 'appointment') {
            return (
              <div
                key={msg.id}
                className="bg-[#EEF1FB] border border-[#C7D2FE] rounded-2xl p-3 text-center space-y-1"
              >
                <p className="text-[12px] font-extrabold text-[#4F46E5]">
                  공강 퀵-약속 확정 완료
                </p>
                <p className="text-[12.5px] font-bold text-[#1E293B]">{msg.message}</p>
                <p className="text-[11px] text-[#64748B]">
                  {msg.appointment_time} · {msg.appointment_place} (.ics 캘린더 저장됨)
                </p>
              </div>
            );
          }

          const isMe = msg.sender_role === 'me';
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed shadow-xs ${
                  isMe
                    ? 'bg-[#4F46E5] text-white rounded-tr-sm'
                    : 'bg-white border border-[#E8ECF4] text-[#111827] rounded-tl-sm'
                }`}
              >
                {msg.image_url && (
                  <img
                    src={msg.image_url}
                    alt="채팅 첨부 사진"
                    className="w-48 max-h-48 object-cover rounded-xl mb-1.5"
                  />
                )}
                <p>{msg.message}</p>
              </div>
            </div>
          );
        })}

        {/* Quick Free-Period Appointment Card */}
        <section className="bg-white rounded-3xl border-[1.5px] border-[#C7D2FE] shadow-sm p-4 space-y-3.5 mt-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#EEF1FB] text-[#4F46E5] flex items-center justify-center shrink-0">
              <CalendarClock className="w-4.5 h-4.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#4F46E5]">공강 퀵-약속</p>
              <h2 className="text-[14.5px] font-extrabold text-[#111827]">
                인하공전 캠퍼스 직거래 약속 생성
              </h2>
            </div>
          </div>

          {/* Time Slot Selection */}
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-bold text-[#64748B]">가능한 공강 시간 선택</p>
            <div className="space-y-2">
              {FREE_TIME_SLOTS.map((slot) => {
                const active = selectedTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[12.5px] font-bold transition-all ${
                      active
                        ? 'bg-[#DC3A1A] text-white shadow-xs'
                        : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <span>{slot}</span>
                    {active && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Place Selection */}
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-bold text-[#64748B]">만날 장소</p>
            <div className="grid grid-cols-2 gap-2">
              {MEET_PLACES.map((place) => {
                const active = selectedPlace === place;
                return (
                  <button
                    key={place}
                    type="button"
                    onClick={() => setSelectedPlace(place)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-2xl border text-[12px] font-bold transition-all ${
                      active
                        ? 'bg-[#F5F7FF] border-[#4F46E5] text-[#4F46E5]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{place}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Anti No-Show Notice */}
          <div className="flex items-start gap-2 bg-[#ECFDF5] text-[#047857] rounded-2xl p-3">
            <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="text-[11.5px] font-bold leading-snug">
              노쇼 방지 알림 등록: 약속 10분 전 푸시 알림 및 상호 위치 확인 활성화
            </p>
          </div>

          <button
            type="button"
            onClick={handleConfirmQuickAppointment}
            className="w-full h-12 rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13.5px] font-bold shadow-md shadow-[#4F46E5]/20 active:scale-[0.98] transition-all"
          >
            약속 확정하고 캘린더 등록하기
          </button>
        </section>

        <div ref={bottomRef} />
      </div>

      {/* Bottom Input Bar */}
      <form
        onSubmit={handleSendText}
        className="sticky bottom-0 z-20 bg-white border-t border-[#EEF1F7] px-3 py-2.5 flex items-center gap-2"
      >
        <input
          ref={chatPhotoInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => chatPhotoInputRef.current?.click()}
          aria-label="사진 첨부"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F3F9] shrink-0"
        >
          <Plus className="w-5 h-5" />
        </button>

        <div className="flex-1 flex items-center bg-[#F1F3F9] rounded-full px-3.5 h-10">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="메시지 보내기..."
            aria-label="메시지 입력"
            className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#64748B] outline-none"
          />
          <button
            type="button"
            onClick={() => {
              setInputText('네! 내일 공강 시간에 7호관 1층 로비에서 뵙겠습니다 :)');
              onNotify('빠른 인사 문구가 입력되었습니다.');
            }}
            aria-label="빠른 인사 입력"
            className="text-[#64748B] hover:text-[#4F46E5] ml-1 shrink-0"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>

        <button
          type="submit"
          aria-label="메시지 전송"
          className="w-10 h-10 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white flex items-center justify-center shrink-0 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
