export type Role = 'athlete' | 'admin';

export type Group = {
  id: string;
  name: string;
  description?: string;
};

export type Athlete = {
  id: string;
  name: string;
  email: string;
  groupId: string;
  blocked: boolean;
  createdAt: string;
};

export type ClassStatus = 'scheduled' | 'cancelled';

export type ClassSession = {
  id: string;
  title: string;
  groupId: string;
  startAt: string;
  endAt: string;
  limit: number;
  attendanceCode: string;
  status: ClassStatus;
  note?: string;
  recurringLabel?: string;
};

export type ReservationStatus = 'confirmed' | 'waitlist';

export type Reservation = {
  id: string;
  classId: string;
  athleteId: string;
  status: ReservationStatus;
  createdAt: string;
  manualOverride?: boolean;
};

export type AttendanceStatus = 'none' | 'present' | 'absent' | 'excused' | 'unexcused';

export type AttendanceRecord = {
  id: string;
  classId: string;
  athleteId: string;
  status: AttendanceStatus;
  markedBy: 'athlete' | 'admin' | 'system';
  markedAt: string;
  note?: string;
};

export type PaymentStatus = 'paid' | 'unpaid';
export type PaymentMethod = 'cash' | 'transfer';

export type PaymentRecord = {
  id: string;
  athleteId: string;
  month: string;
  status: PaymentStatus;
  method?: PaymentMethod;
  updatedAt: string;
  markedBy: 'admin';
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  targetGroupId: string | 'all';
  createdAt: string;
  eventAt?: string;
  kind: 'announcement' | 'event';
};

export type AppState = {
  groups: Group[];
  athletes: Athlete[];
  classes: ClassSession[];
  reservations: Reservation[];
  attendance: AttendanceRecord[];
  announcements: Announcement[];
  payments: PaymentRecord[];
};

export type AdminSection = 'overview' | 'classes' | 'athletes' | 'attendance' | 'payments' | 'announcements';
export type AthleteSection = 'home' | 'classes' | 'history' | 'announcements';
