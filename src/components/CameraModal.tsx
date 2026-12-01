import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, Upload, X } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File, previewUrl: string) => void;
  onFallbackToFilePicker: () => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  onFallbackToFilePicker,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCameraError(null);
      return;
    }

    let cancelled = false;
    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('이 브라우저에서는 카메라 직접 촬영을 지원하지 않아 파일 선택기로 전환합니다.');
        setTimeout(() => {
          if (!cancelled) {
            onClose();
            onFallbackToFilePicker();
          }
        }, 700);
        return;
      }

      setIsStarting(true);
      setCameraError(null);
      stopStream();

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setIsStarting(false);
      } catch {
        if (!cancelled) {
          setIsStarting(false);
          setCameraError('카메라 권한이 없거나 장치를 찾을 수 없어 앨범/파일 선택기로 자동 전환합니다.');
          setTimeout(() => {
            if (!cancelled) {
              onClose();
              onFallbackToFilePicker();
            }
          }, 900);
        }
      }
    };

    startCamera();
    return () => {
      cancelled = true;
      stopStream();
    };
  }, [isOpen, facingMode]);

  if (!isOpen) return null;

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `inhatc-cam-${Date.now()}.jpg`, { type: 'image/jpeg' });
        stopStream();
        onCapture(file, dataUrl);
        onClose();
      },
      'image/jpeg',
      0.88
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-[400px] bg-slate-950 text-white rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <span className="text-sm font-semibold">물품 사진 촬영</span>
          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose();
            }}
            aria-label="카메라 닫기"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative aspect-[4/3] bg-slate-900 flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className="w-full h-full object-cover"
          />
          {isStarting && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 gap-2 text-xs text-slate-300">
              <Camera className="w-7 h-7 text-[#818CF8]" />
              <span>카메라를 연결하는 중...</span>
            </div>
          )}
          {cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/95 px-6 text-center gap-3">
              <Upload className="w-8 h-8 text-[#FB923C]" />
              <p className="text-xs leading-relaxed text-slate-200">{cameraError}</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-5 bg-slate-950">
          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose();
              onFallbackToFilePicker();
            }}
            className="text-xs font-medium text-slate-300 hover:text-white px-3 py-2 rounded-xl bg-slate-900 border border-slate-800"
          >
            앨범 선택
          </button>

          <button
            type="button"
            onClick={handleSnap}
            disabled={Boolean(cameraError) || isStarting}
            aria-label="사진 찍기"
            className="w-16 h-16 rounded-full bg-white p-1 flex items-center justify-center active:scale-95 transition-transform disabled:opacity-40"
          >
            <span className="w-full h-full rounded-full border-2 border-slate-900 bg-white block" />
          </button>

          <button
            type="button"
            onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
            aria-label="전후면 카메라 전환"
            className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-200 hover:bg-slate-800"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
