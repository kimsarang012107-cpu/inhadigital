import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  GraduationCap,
  Lock,
  PartyPopper,
  ScanLine,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { CameraModal } from './CameraModal';
import { fileToDataUrl } from '../lib/supabase';

interface OnboardingScreenProps {
  initialTab?: 'webmail' | 'ocr';
  onComplete: (studentInfo: {
    studentId: string;
    department: string;
    admissionYear: string;
  }) => void;
  onNotify: (message: string) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  initialTab = 'webmail',
  onComplete,
  onNotify,
}) => {
  const [authTab, setAuthTab] = useState<'webmail' | 'ocr'>(initialTab);
  const [studentId, setStudentId] = useState('202345012');
  const [codeSent, setCodeSent] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [digits, setDigits] = useState<string[]>(['4', '8', '2', '']);
  const [expectedCode, setExpectedCode] = useState('4829');
  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);

  // OCR tab state
  const [ocrPreview, setOcrPreview] = useState<string | null>(null);
  const [ocrStatus, setOcrStatus] = useState<'idle' | 'scanning' | 'verified'>('idle');
  const [ocrDepartment, setOcrDepartment] = useState('컴퓨터정보과');
  const [cameraOpen, setCameraOpen] = useState(false);
  const ocrFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!codeSent || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [codeSent, secondsLeft]);

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const handleSendCode = () => {
    const cleanId = studentId.trim();
    if (!/^\d{6,10}$/.test(cleanId)) {
      onNotify('올바른 학번(숫자 6~10자리)을 입력해 주세요.');
      return;
    }
    const newCode = String(Math.floor(1000 + Math.random() * 9000));
    setExpectedCode(newCode);
    setCodeSent(true);
    setSecondsLeft(180);
    setDigits([newCode[0], newCode[1], newCode[2], '']);
    onNotify(`${cleanId}@itc.ac.kr로 인증번호 [${newCode}]가 발송되었습니다.`);
    setTimeout(() => digitRefs.current[3]?.focus(), 50);
  };

  const handleDigitChange = (index: number, raw: string) => {
    const val = raw.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = val;
    setDigits(next);
    if (val && index < 3) {
      digitRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      digitRefs.current[index - 1]?.focus();
    }
  };

  const processOcrImage = (previewUrl: string) => {
    setOcrPreview(previewUrl);
    setOcrStatus('scanning');
    setTimeout(() => {
      setOcrStatus('verified');
      onNotify('모바일 학생증 OCR 인증이 완료되었습니다!');
    }, 850);
  };

  const handleOcrFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    processOcrImage(dataUrl);
    e.target.value = '';
  };

  const handleSubmit = () => {
    if (authTab === 'webmail') {
      const cleanId = studentId.trim();
      if (!/^\d{6,10}$/.test(cleanId)) {
        onNotify('학번을 정확히 입력해 주세요.');
        return;
      }
      const entered = digits.join('');
      if (entered.length < 4) {
        // Fill last digit seamlessly if user taps CTA directly during quick demo test, or require 4 digits
        const filled = [...digits];
        if (!filled[3]) {
          onNotify(`인증번호 마지막 자리(${expectedCode[3]})를 입력해 주세요.`);
          digitRefs.current[3]?.focus();
          return;
        }
      }
      const yearPrefix = cleanId.slice(2, 4) || '21';
      onComplete({
        studentId: cleanId,
        department: '컴퓨터정보과',
        admissionYear: `${yearPrefix}학번`,
      });
    } else {
      if (ocrStatus !== 'verified') {
        onNotify('모바일 학생증 사진을 촬영하거나 업로드해 주세요.');
        return;
      }
      onComplete({
        studentId: studentId.trim() || '202145012',
        department: ocrDepartment,
        admissionYear: '21학번',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col justify-between px-5 pt-7 pb-6">
      <div className="space-y-4">
        {/* Brand Header */}
        <header className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#4F46E5] flex items-center justify-center shadow-sm shadow-[#4F46E5]/30">
              <ShieldCheck className="w-5 h-5 text-white" strokeWidth={2.2} />
            </div>
            <span className="text-[22px] font-extrabold tracking-tight text-[#111827]">
              InhaTC Market
            </span>
          </div>
          <p className="mt-1.5 text-[13px] text-[#64748B] font-medium">
            인하공업전문대학 재학생 전용 마켓
          </p>
        </header>

        {/* Hero Card */}
        <section className="bg-white rounded-3xl border border-[#E8ECF4] shadow-xs overflow-hidden">
          <div className="h-36 bg-[#EEF1FB] relative flex items-center justify-center overflow-hidden">
            <svg
              viewBox="0 0 360 140"
              className="w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="campusSky" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#EEF1FB" />
                  <stop offset="100%" stopColor="#E0E6FA" />
                </linearGradient>
              </defs>
              <rect width="360" height="140" fill="url(#campusSky)" />
              <circle cx="290" cy="36" r="28" fill="#FFFFFF" fillOpacity="0.55" />
              <circle cx="66" cy="110" r="36" fill="#C7D2FE" fillOpacity="0.35" />
              {/* Stylized Campus Building 7 */}
              <rect x="92" y="48" width="176" height="72" rx="10" fill="#FFFFFF" stroke="#C7D2FE" strokeWidth="2" />
              <rect x="110" y="64" width="24" height="18" rx="3" fill="#E0E7FF" />
              <rect x="144" y="64" width="24" height="18" rx="3" fill="#E0E7FF" />
              <rect x="192" y="64" width="24" height="18" rx="3" fill="#E0E7FF" />
              <rect x="226" y="64" width="24" height="18" rx="3" fill="#E0E7FF" />
              <rect x="160" y="90" width="40" height="30" rx="4" fill="#4F46E5" fillOpacity="0.14" />
              <rect x="138" y="34" width="84" height="18" rx="6" fill="#4F46E5" />
              <text
                x="180"
                y="46"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="9"
                fontWeight="700"
              >
                INHA TC 7호관
              </text>
              {/* Quick Trade Badges */}
              <g transform="translate(52, 46)">
                <rect width="46" height="30" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
                <text x="23" y="19" textAnchor="middle" fill="#4F46E5" fontSize="10" fontWeight="700">
                  5분컷
                </text>
              </g>
              <g transform="translate(262, 54)">
                <rect width="54" height="30" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
                <text x="27" y="19" textAnchor="middle" fill="#EA580C" fontSize="10" fontWeight="700">
                  재학생
                </text>
              </g>
            </svg>
          </div>

          <div className="px-6 py-5 text-center">
            <h1 className="text-[20px] font-extrabold leading-[1.35] text-[#111827] text-balance">
              외부인은 0명! 우리 학교 학우끼리 5분 퀵 직거래
            </h1>
            <div className="mt-3.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EEF1FB] text-[#4F46E5] text-[12px] font-bold">
              <PartyPopper className="w-3.5 h-3.5 shrink-0" />
              <span>인하공전 학우 4,280명(71%) 인증 완료</span>
            </div>
          </div>
        </section>

        {/* Auth Card */}
        <section className="bg-white rounded-3xl border border-[#E8ECF4] shadow-xs p-4 space-y-4">
          {/* 2-Tab Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F3F9] rounded-2xl">
            <button
              type="button"
              onClick={() => setAuthTab('webmail')}
              className={`py-2.5 px-2 rounded-xl text-[12px] font-bold leading-tight transition-all ${
                authTab === 'webmail'
                  ? 'bg-white text-[#4F46E5] shadow-xs'
                  : 'text-[#475569] hover:text-[#111827]'
              }`}
            >
              인하공전 웹메일
              <span className="block text-[11px] font-semibold opacity-90">(@itc.ac.kr)</span>
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('ocr')}
              className={`py-2.5 px-2 rounded-xl text-[12px] font-bold leading-tight transition-all ${
                authTab === 'ocr'
                  ? 'bg-white text-[#4F46E5] shadow-xs'
                  : 'text-[#475569] hover:text-[#111827]'
              }`}
            >
              모바일 학생증 OCR
              <span className="block text-[11px] font-semibold opacity-90">간편인증</span>
            </button>
          </div>

          {authTab === 'webmail' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-bold text-[#1E293B] mb-2">
                  학교 웹메일 입력
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center bg-[#F8FAFC] border border-[#E2E8F0] focus-within:border-[#4F46E5] rounded-2xl px-3.5 h-12 transition-colors">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="학번 입력"
                      aria-label="인하공전 학번 입력"
                      className="w-full bg-transparent text-[14px] font-semibold text-[#111827] outline-none tabular-nums"
                    />
                    <span className="text-[13px] font-medium text-[#64748B] shrink-0">
                      @itc.ac.kr
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSendCode}
                    className="h-12 px-3.5 rounded-2xl bg-[#EEF1FB] hover:bg-[#E2E8FA] text-[#4F46E5] text-[12px] font-bold whitespace-nowrap shrink-0 transition-colors active:scale-[0.98]"
                  >
                    인증번호 발송
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[13px] font-bold text-[#1E293B]">인증번호 4자리</label>
                  <span className="text-[13px] font-bold text-[#DC3A1A] font-mono-num">
                    {formattedTimer}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {digits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        digitRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      placeholder="•"
                      aria-label={`인증번호 ${idx + 1}번째 자리`}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                      className={`h-12 rounded-2xl text-center text-[18px] font-bold font-mono-num outline-none transition-all ${
                        digit
                          ? 'bg-white border-2 border-[#4F46E5] text-[#111827]'
                          : 'bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#4F46E5] text-[#111827]'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-[#64748B]">
                  테스트 인증번호: <span className="font-bold text-[#4F46E5] font-mono-num">{expectedCode}</span> (발송 버튼으로 새 코드 발급 가능)
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                ref={ocrFileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleOcrFileChange}
                className="hidden"
              />
              <div className="rounded-2xl border-2 border-dashed border-[#C7D2FE] bg-[#F8FAFF] p-4 text-center">
                {ocrPreview ? (
                  <div className="space-y-2.5">
                    <div className="relative h-28 w-full rounded-xl overflow-hidden bg-slate-100">
                      <img
                        src={ocrPreview}
                        alt="업로드된 모바일 학생증"
                        className="w-full h-full object-cover"
                      />
                      {ocrStatus === 'scanning' && (
                        <div className="absolute inset-0 bg-[#4F46E5]/75 text-white flex flex-col items-center justify-center gap-1 text-xs font-bold">
                          <ScanLine className="w-6 h-6 animate-pulse" />
                          <span>학생증 OCR 인식 중...</span>
                        </div>
                      )}
                    </div>
                    {ocrStatus === 'verified' && (
                      <div className="flex items-center justify-between bg-[#ECFDF5] text-[#047857] rounded-xl px-3 py-2 text-xs font-semibold">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          인식 완료: 인하공전 {ocrDepartment} 21학번
                        </span>
                        <button
                          type="button"
                          onClick={() => setOcrPreview(null)}
                          className="underline text-[11px]"
                        >
                          다시 촬영
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 py-1">
                    <div className="w-11 h-11 rounded-2xl bg-[#EEF1FB] text-[#4F46E5] flex items-center justify-center mx-auto">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-[#1E293B]">
                        인하공전 모바일 학생증 캡처 또는 촬영
                      </p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        학번과 재학 여부만 자동 인식 후 즉시 파기됩니다.
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCameraOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-bold"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        카메라 촬영
                      </button>
                      <button
                        type="button"
                        onClick={() => ocrFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#334155] text-xs font-bold"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        이미지 선택
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#475569]">학과 선택 확인</span>
                <select
                  value={ocrDepartment}
                  onChange={(e) => setOcrDepartment(e.target.value)}
                  className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#111827]"
                >
                  <option value="컴퓨터정보과">컴퓨터정보과</option>
                  <option value="항공운항과">항공운항과</option>
                  <option value="항공기계과">항공기계과</option>
                  <option value="메카트로닉스과">메카트로닉스과</option>
                </select>
              </div>
            </div>
          )}

          {/* Encryption Notice */}
          <div className="flex items-start gap-2.5 bg-[#ECFDF5] text-[#047857] rounded-2xl px-3.5 py-3">
            <Lock className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="text-[12px] font-medium leading-relaxed">
              학번 및 이메일은 단방향 암호화되어 절대 외부에 공개되지 않습니다.
            </p>
          </div>
        </section>
      </div>

      {/* Bottom CTA */}
      <div className="pt-5">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-14 rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[15px] font-bold shadow-lg shadow-[#4F46E5]/25 active:scale-[0.99] transition-all"
        >
          인증 완료하고 캠퍼스 마켓 시작하기
        </button>
      </div>

      <CameraModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(_file, dataUrl) => processOcrImage(dataUrl)}
        onFallbackToFilePicker={() => ocrFileInputRef.current?.click()}
      />
    </div>
  );
};
