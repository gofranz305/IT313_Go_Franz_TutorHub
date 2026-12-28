import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react-native';
import { ThemeProvider } from '@/context/ThemeContext';
import { SessionsScreen } from '@/screens/SessionsScreen';
import * as sessionsApi from '@/services/sessionsApi';
import * as bookingsApi from '@/services/bookingsApi';
import type { TutorSession } from '@/types/tutoring';

jest.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    session: { user: { id: 'user-1', email: 'student@ustp.edu.ph' } },
    loading: false,
  }),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

const MOCK_SESSIONS: TutorSession[] = [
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
];

const activeClients: QueryClient[] = [];

async function renderSessionsScreen() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });
  activeClients.push(queryClient);

  const navigation = {
    navigate: jest.fn(),
  } as never;

  const route = {
    key: 'SessionsTab',
    name: 'SessionsTab',
  } as never;

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <SessionsScreen navigation={navigation} route={route} />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(bookingsApi, 'fetchBookings').mockResolvedValue([]);
  });

  afterEach(() => {
    for (const client of activeClients) {
      client.clear();
    }
    activeClients.length = 0;
  });

  it('shows sessions loaded from the mocked service', async () => {
    jest.spyOn(sessionsApi, 'fetchSessions').mockResolvedValueOnce(MOCK_SESSIONS);

    await renderSessionsScreen();

    await waitFor(() => {
      expect(screen.getByText('Data Structures')).toBeTruthy();
    });
    expect(screen.getByText('Calculus 1')).toBeTruthy();
    expect(screen.getByText('2 sessions this week')).toBeTruthy();
  });

  it('shows error view with Retry when the mocked service fails', async () => {
    jest
      .spyOn(sessionsApi, 'fetchSessions')
      .mockRejectedValueOnce(new Error('Network unavailable'));

    await renderSessionsScreen();

    await waitFor(() => {
      expect(screen.getByText('Network unavailable')).toBeTruthy();
    });
    expect(screen.getByText('Retry')).toBeTruthy();
  });
});
