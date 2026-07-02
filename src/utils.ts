import type {
  Athlete,
  AttendanceRecord,
  AttendanceStatus,
  ClassSession,
  Reservation,
} from './types';

export const STORAGE_KEY = 'amg-mvp-state-v2-payments';

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('pl-PL', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function formatShortDate(value: string) {
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function minutesUntil(date: string) {
  return (new Date(date).getTime() - Date.now()) / 1000 / 60;
}

export function isWithinNextDays(date: string, days: number) {
  const start = new Date(date).getTime();
  const now = Date.now();
  const max = now + days * 24 * 60 * 60 * 1000;
  return start >= now && start <= max;
}

export function registrationIsOpen(session: ClassSession) {
  if (session.status === 'cancelled') return false;
  const minutes = minutesUntil(session.startAt);
  return minutes >= 12 * 60 && isWithinNextDays(session.startAt, 7);
}

export function attendanceWindowIsOpen(session: ClassSession) {
  if (session.status === 'cancelled') return false;
  const minutes = minutesUntil(session.startAt);
  return minutes <= 15 && minutes >= -20;
}

export function activeReservationFor(
  reservations: Reservation[],
  classId: string,
  athleteId: string
) {
  return reservations.find((r) => r.classId === classId && r.athleteId === athleteId);
}

export function confirmedReservations(reservations: Reservation[], classId: string) {
  return reservations
    .filter((r) => r.classId === classId && r.status === 'confirmed')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function waitlistReservations(reservations: Reservation[], classId: string) {
  return reservations
    .filter((r) => r.classId === classId && r.status === 'waitlist')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function freeSpots(session: ClassSession, reservations: Reservation[]) {
  return Math.max(0, session.limit - confirmedReservations(reservations, session.id).length);
}

export function waitlistPosition(
  reservations: Reservation[],
  classId: string,
  athleteId: string
) {
  const list = waitlistReservations(reservations, classId);
  const index = list.findIndex((r) => r.athleteId === athleteId);
  return index === -1 ? null : index + 1;
}

export function promoteFromWaitlist(
  reservations: Reservation[],
  session: ClassSession
) {
  const confirmedCount = confirmedReservations(reservations, session.id).length;
  if (confirmedCount >= session.limit) return reservations;

  const firstWaiting = waitlistReservations(reservations, session.id)[0];
  if (!firstWaiting) return reservations;

  return reservations.map((r) =>
    r.id === firstWaiting.id ? { ...r, status: 'confirmed' as const } : r
  );
}

export function countUnexcusedAbsences(
  attendance: AttendanceRecord[],
  athleteId: string
) {
  return attendance.filter((a) => a.athleteId === athleteId && a.status === 'unexcused').length;
}

export function isAthleteBlocked(athlete: Athlete, attendance: AttendanceRecord[]) {
  return athlete.blocked || countUnexcusedAbsences(attendance, athlete.id) >= 2;
}

export function getAttendanceStatus(
  attendance: AttendanceRecord[],
  classId: string,
  athleteId: string
): AttendanceStatus {
  return attendance.find((a) => a.classId === classId && a.athleteId === athleteId)?.status ?? 'none';
}

export function upsertAttendance(
  records: AttendanceRecord[],
  payload: Omit<AttendanceRecord, 'id' | 'markedAt'> & { markedAt?: string }
) {
  const existing = records.find(
    (r) => r.classId === payload.classId && r.athleteId === payload.athleteId
  );

  if (existing) {
    return records.map((r) =>
      r.id === existing.id
        ? {
            ...r,
            status: payload.status,
            markedBy: payload.markedBy,
            markedAt: payload.markedAt ?? new Date().toISOString(),
            note: payload.note,
          }
        : r
    );
  }

  return [
    ...records,
    {
      ...payload,
      id: uid('att'),
      markedAt: payload.markedAt ?? new Date().toISOString(),
    },
  ];
}

export function attendanceLabel(status: AttendanceStatus) {
  switch (status) {
    case 'present':
      return 'Obecna';
    case 'absent':
      return 'Nieobecna';
    case 'excused':
      return 'Usprawiedliwiona';
    case 'unexcused':
      return 'Nieusprawiedliwiona';
    default:
      return 'Brak statusu';
  }
}

export function reservationLabel(status?: 'confirmed' | 'waitlist') {
  if (status === 'confirmed') return 'Lista główna';
  if (status === 'waitlist') return 'Lista rezerwowa';
  return 'Brak zapisu';
}

export function generateAttendanceCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}


export function currentMonthKey(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${yyyy}-${mm}`;
}

export function formatMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  return new Intl.DateTimeFormat('pl-PL', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1));
}

export function paymentStatusLabel(status?: 'paid' | 'unpaid') {
  return status === 'paid' ? 'Opłacone' : 'Nieopłacone';
}

export function paymentMethodLabel(method?: 'cash' | 'transfer') {
  if (method === 'cash') return 'Gotówka';
  if (method === 'transfer') return 'Przelew';
  return '—';
}

export function toDatetimeLocalValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

export function datetimeLocalToIso(value: string) {
  return new Date(value).toISOString();
}
