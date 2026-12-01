export function downloadAppointmentIcs(params: {
  title: string;
  timeLabel: string;
  location: string;
  partnerName: string;
  priceKrw: number;
}) {
  const now = new Date();
  // Schedule for tomorrow based on selected free-period slot
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  let startHour = 11;
  let startMinute = 50;
  let durationMinutes = 40;

  if (params.timeLabel.includes('12:30')) {
    startHour = 12;
    startMinute = 30;
    durationMinutes = 50;
  } else if (params.timeLabel.includes('17:10')) {
    startHour = 17;
    startMinute = 10;
    durationMinutes = 30;
  }

  const start = new Date(
    tomorrow.getFullYear(),
    tomorrow.getMonth(),
    tomorrow.getDate(),
    startHour,
    startMinute,
    0
  );
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  const fmt = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(
      d.getHours()
    )}${pad(d.getMinutes())}00`;
  };

  const uid = `inhatc-${Date.now()}@inhatc-market.local`;
  const summary = `[인하공전 마켓 직거래] ${params.title}`;
  const description = `거래 상대: ${params.partnerName}\\n거래 금액: ${params.priceKrw.toLocaleString(
    'ko-KR'
  )}원\\n선택 시간: ${params.timeLabel}\\n노쇼 방지 10분 전 알림 설정됨`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//InhaTC Market//Campus Quick Trade//KO',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${fmt(now)}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${summary}`,
    `LOCATION:인하공업전문대학 ${params.location}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT10M',
    'ACTION:DISPLAY',
    'DESCRIPTION:직거래 약속 10분 전입니다.',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `inhatc-trade-${Date.now()}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
