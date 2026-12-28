import type { TutorSession } from '@/types/tutoring';
import { hasConflict } from '@/utils/hasConflict';

function makeSession(overrides: Partial<TutorSession>): TutorSession {
  return {
    id: 1,
    subject: 'Sample Subject',
    tutor: 'Tutor Name',
    category: 'Programming',
    description: 'Sample description.',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'Room 101',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
    ...overrides,
  };
}

describe('hasConflict', () => {
  it('returns the first conflicting session when times overlap on the same day', () => {
    const dataStructures = makeSession({
      id: 1,
      subject: 'Data Structures',
      day: 'Mon',
      start_time: '15:00',
      end_time: '16:30',
    });
    const calculus = makeSession({
      id: 2,
      subject: 'Calculus 1',
      day: 'Mon',
      start_time: '15:30',
      end_time: '17:00',
    });

    expect(hasConflict(calculus, [dataStructures])).toEqual(dataStructures);
  });

  it('returns null when sessions only touch at the boundary', () => {
    const first = makeSession({
      id: 1,
      day: 'Tue',
      start_time: '13:00',
      end_time: '14:30',
    });
    const second = makeSession({
      id: 2,
      day: 'Tue',
      start_time: '14:30',
      end_time: '16:00',
    });

    expect(hasConflict(second, [first])).toBeNull();
  });

  it('returns null when sessions overlap in time but are on different days', () => {
    const monday = makeSession({
      id: 1,
      day: 'Mon',
      start_time: '15:00',
      end_time: '16:30',
    });
    const wednesday = makeSession({
      id: 2,
      day: 'Wed',
      start_time: '15:00',
      end_time: '16:30',
    });

    expect(hasConflict(wednesday, [monday])).toBeNull();
  });

  it('returns null when bookedSessions is empty', () => {
    const candidate = makeSession({ id: 1 });
    expect(hasConflict(candidate, [])).toBeNull();
  });
});
