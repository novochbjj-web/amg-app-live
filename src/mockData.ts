import type { AppState, ClassSession } from './types';
import { currentMonthKey, generateAttendanceCode, uid } from './utils';

function addMinutes(minutes: number) {
  return new Date(Date.now() + minutes * 60 * 1000).toISOString();
}

function addDays(days: number, hour: number, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function session(
  id: string,
  title: string,
  groupId: string,
  startAt: string,
  durationMinutes: number,
  limit: number,
  note?: string,
  recurringLabel?: string
): ClassSession {
  const start = new Date(startAt);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  return {
    id,
    title,
    groupId,
    startAt: start.toISOString(),
    endAt: end.toISOString(),
    limit,
    attendanceCode: generateAttendanceCode(),
    status: 'scheduled',
    note,
    recurringLabel,
  };
}

export const initialState: AppState = {
  groups: [
    { id: 'g_maya', name: 'Grupa Trener Mai', description: 'Zawodniczki grupy Mai' },
    { id: 'g_kasia', name: 'Grupa Trener Kasi', description: 'Zawodniczki grupy Kasi' },
  ],
  athletes: [
    {
      id: 'a_ola',
      name: 'Ola Nowak',
      email: 'ola@example.com',
      groupId: 'g_maya',
      blocked: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'a_marta',
      name: 'Marta Kowalska',
      email: 'marta@example.com',
      groupId: 'g_maya',
      blocked: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'a_julia',
      name: 'Julia Wójcik',
      email: 'julia@example.com',
      groupId: 'g_maya',
      blocked: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'a_natalia',
      name: 'Natalia Zielińska',
      email: 'natalia@example.com',
      groupId: 'g_kasia',
      blocked: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'a_ania',
      name: 'Ania Mazur',
      email: 'ania@example.com',
      groupId: 'g_kasia',
      blocked: true,
      createdAt: new Date().toISOString(),
    },
  ],
  classes: [
    session(
      'c_now',
      'Trening techniczny',
      'g_maya',
      addMinutes(10),
      75,
      15,
      'Zajęcia testowe w oknie potwierdzenia obecności.',
      'Cykliczne: wtorki i czwartki'
    ),
    session(
      'c_tomorrow',
      'Atak i przyjęcie',
      'g_maya',
      addDays(1, 17, 0),
      90,
      2,
      'Limit specjalnie niski, żeby łatwo testować rezerwę.',
      'Cykliczne: środy'
    ),
    session(
      'c_3',
      'Motoryka + technika',
      'g_maya',
      addDays(3, 18, 30),
      75,
      15,
      undefined,
      'Cykliczne: piątki'
    ),
    session(
      'c_kasia_1',
      'Trening Trener Kasi',
      'g_kasia',
      addDays(2, 17, 30),
      90,
      15,
      undefined,
      'Cykliczne: poniedziałki'
    ),
    session(
      'c_kasia_2',
      'Gra zadaniowa',
      'g_kasia',
      addDays(5, 12, 0),
      90,
      15,
      'Jednorazowe zajęcia sobotnie.'
    ),
  ],
  reservations: [
    {
      id: uid('res'),
      classId: 'c_now',
      athleteId: 'a_ola',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    },
    {
      id: uid('res'),
      classId: 'c_tomorrow',
      athleteId: 'a_ola',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
    {
      id: uid('res'),
      classId: 'c_tomorrow',
      athleteId: 'a_marta',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
    },
    {
      id: uid('res'),
      classId: 'c_tomorrow',
      athleteId: 'a_julia',
      status: 'waitlist',
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
  ],
  attendance: [
    {
      id: uid('att'),
      classId: 'old_1',
      athleteId: 'a_ola',
      status: 'unexcused',
      markedBy: 'admin',
      markedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
      note: 'Testowa wcześniejsza nieobecność.',
    },
    {
      id: uid('att'),
      classId: 'old_2',
      athleteId: 'a_ania',
      status: 'unexcused',
      markedBy: 'admin',
      markedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
      note: 'Pierwsza nieusprawiedliwiona.',
    },
    {
      id: uid('att'),
      classId: 'old_3',
      athleteId: 'a_ania',
      status: 'unexcused',
      markedBy: 'admin',
      markedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
      note: 'Druga nieusprawiedliwiona — konto testowo zablokowane.',
    },
  ],
  payments: [
    {
      id: uid('pay'),
      athleteId: 'a_ola',
      month: currentMonthKey(),
      status: 'paid',
      method: 'transfer',
      updatedAt: new Date().toISOString(),
      markedBy: 'admin',
    },
    {
      id: uid('pay'),
      athleteId: 'a_marta',
      month: currentMonthKey(),
      status: 'unpaid',
      updatedAt: new Date().toISOString(),
      markedBy: 'admin',
    },
    {
      id: uid('pay'),
      athleteId: 'a_julia',
      month: currentMonthKey(),
      status: 'paid',
      method: 'cash',
      updatedAt: new Date().toISOString(),
      markedBy: 'admin',
    },
    {
      id: uid('pay'),
      athleteId: 'a_natalia',
      month: currentMonthKey(),
      status: 'unpaid',
      updatedAt: new Date().toISOString(),
      markedBy: 'admin',
    },
    {
      id: uid('pay'),
      athleteId: 'a_ania',
      month: currentMonthKey(),
      status: 'unpaid',
      updatedAt: new Date().toISOString(),
      markedBy: 'admin',
    },
  ],
  announcements: [
    {
      id: uid('ann'),
      title: 'Nowe zasady zapisów',
      body: 'Zapisy na zajęcia są dostępne na 7 dni do przodu. Zmiany można robić najpóźniej 12 godzin przed startem.',
      targetGroupId: 'all',
      createdAt: new Date().toISOString(),
      kind: 'announcement',
    },
    {
      id: uid('ann'),
      title: 'Turniej kontrolny',
      body: 'W sobotę odbędzie się wydarzenie kontrolne dla chętnych zawodniczek. Szczegóły u trenerek.',
      targetGroupId: 'g_maya',
      createdAt: new Date().toISOString(),
      eventAt: addDays(6, 10, 0),
      kind: 'event',
    },
  ],
};
