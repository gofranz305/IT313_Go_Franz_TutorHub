import type { TutorSession } from '@/types/tutoring';

function toMinutes(time24: string): number {
  const [hoursStr, minutesStr] = time24.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  return hours * 60 + minutes;
}

/**
 * Returns the first booked session that overlaps in day and time with `candidate`,
 * or null if none conflict. Touching times (e.g. 13:00-14:30 and 14:30-16:00) do not conflict.
 */
export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[]
): TutorSession | null {
  const candidateStart = toMinutes(candidate.start_time);
  const candidateEnd = toMinutes(candidate.end_time);

  for (const booked of bookedSessions) {
    if (booked.day !== candidate.day) {
      continue;
    }

    const bookedStart = toMinutes(booked.start_time);
    const bookedEnd = toMinutes(booked.end_time);

    if (candidateStart < bookedEnd && candidateEnd > bookedStart) {
      return booked;
    }
  }

  return null;
}
