import type { TutorSession } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';

const SAMPLE_SESSIONS: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Cruz, BSIT 4',
    category: 'Programming',
    description: 'Linked lists, stacks, queues, and trees.',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'ICT Building, Lab 2',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
  },
  {
    id: 2,
    subject: 'Calculus 1',
    tutor: 'Miguel Santos, BSCE 3',
    category: 'Math',
    description: 'Limits and derivatives.',
    day: 'Mon',
    start_time: '15:30',
    end_time: '17:00',
    room: 'Science Hall, Room 201',
    lat: 8.4549,
    lng: 124.6325,
    seats: 8,
    color: '#7C3AED',
  },
  {
    id: 3,
    subject: 'Web Development',
    tutor: 'Lea Ramos, BSIT 3',
    category: 'Programming',
    description: 'HTML, CSS, and JavaScript basics.',
    day: 'Tue',
    start_time: '13:00',
    end_time: '14:30',
    room: 'ICT Building, Lab 1',
    lat: 8.4542,
    lng: 124.6319,
    seats: 6,
    color: '#0891B2',
  },
];

describe('filterSessions', () => {
  it('returns all sessions when query is empty and category is All', () => {
    expect(filterSessions(SAMPLE_SESSIONS, '', 'All')).toHaveLength(3);
  });

  it('filters by subject or tutor name case-insensitively', () => {
    const bySubject = filterSessions(SAMPLE_SESSIONS, 'calculus', 'All');
    expect(bySubject.map((s) => s.id)).toEqual([2]);

    const byTutor = filterSessions(SAMPLE_SESSIONS, 'LEA RAMOS', 'All');
    expect(byTutor.map((s) => s.id)).toEqual([3]);
  });

  it('combines search query and category chip together', () => {
    const matches = filterSessions(SAMPLE_SESSIONS, 'bsit', 'Programming');
    expect(matches.map((s) => s.id)).toEqual([1, 3]);

    const noMatch = filterSessions(SAMPLE_SESSIONS, 'Calculus', 'Programming');
    expect(noMatch).toHaveLength(0);
  });
});
