import type { Day } from '@/types/tutoring';

const FULL_DAY_MAP: Record<Day, string> = {
  Mon: 'Mondays',
  Tue: 'Tuesdays',
  Wed: 'Wednesdays',
  Thu: 'Thursdays',
  Fri: 'Fridays',
  Sat: 'Saturdays',
};

/** Converts 24-hour '15:00' to '3:00 PM'. */
export function formatTime12h(time24: string): string {
  const [hoursStr, minutesStr] = time24.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  const paddedMinutes = String(minutes).padStart(2, '0');
  return `${hour12}:${paddedMinutes} ${suffix}`;
}

export function formatSessionRange(day: Day, startTime: string, endTime: string): string {
  return `${FULL_DAY_MAP[day]}, ${formatTime12h(startTime)} – ${formatTime12h(endTime)}`;
}
