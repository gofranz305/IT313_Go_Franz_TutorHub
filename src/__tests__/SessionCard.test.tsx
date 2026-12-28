import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SessionCard } from '@/components/SessionCard';
import { ThemeProvider } from '@/context/ThemeContext';
import type { TutorSession } from '@/types/tutoring';

const SESSION: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz, BSIT 4',
  category: 'Programming',
  description: 'Linked lists, stacks, queues, and trees, with worked exercises.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

async function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('SessionCard', () => {
  it('renders subject initial, details, and Booked badge when booked', async () => {
    await renderWithTheme(
      <SessionCard session={SESSION} booked onPress={jest.fn()} />
    );

    expect(screen.getByText('D')).toBeTruthy();
    expect(screen.getByText('Data Structures')).toBeTruthy();
    expect(screen.getByText('Programming · Mon 3:00 PM')).toBeTruthy();
    expect(screen.getByText('Booked')).toBeTruthy();
  });

  it('shows Conflict badge when unbooked and conflicting, and calls onPress with session id', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <SessionCard
        session={SESSION}
        booked={false}
        conflict
        onPress={onPress}
      />
    );

    expect(screen.getByText('Conflict')).toBeTruthy();
    expect(screen.queryByText('Booked')).toBeNull();

    await fireEvent.press(screen.getByText('Data Structures'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(1);
  });
});
