import type { CategoryFilter, TutorSession } from '@/types/tutoring';

/**
 * Pure filter for tutoring sessions by search query (subject or tutor, case-insensitive)
 * and selected category chip.
 */
export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: CategoryFilter
): TutorSession[] {
  const normalizedQuery = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory = category === 'All' || session.category === category;
    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      session.subject.toLowerCase().includes(normalizedQuery) ||
      session.tutor.toLowerCase().includes(normalizedQuery)
    );
  });
}
