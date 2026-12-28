import { useCallback, useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList, AppTabParamList } from '@/navigation/types';
import type { Booking, TutorSession } from '@/types/tutoring';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'MyBookingsTab'>,
  NativeStackScreenProps<AppStackParamList>
>;

type BookedSessionItem = {
  session: TutorSession;
  booking: Booking;
};

export function MyBookingsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const {
    data: sessions = [],
    isLoading: sessionsLoading,
    isError: sessionsError,
    refetch: refetchSessions,
    isRefetching: isRefetchingSessions,
  } = useSessions();
  const {
    data: bookings = [],
    isLoading: bookingsLoading,
    isError: bookingsError,
    error: bookingsErrObj,
    refetch: refetchBookings,
    isRefetching: isRefetchingBookings,
  } = useBookings();

  const bookedItems = useMemo<BookedSessionItem[]>(() => {
    const sessionById = new Map<number, TutorSession>();
    for (const s of sessions) {
      sessionById.set(s.id, s);
    }

    const list: BookedSessionItem[] = [];
    for (const booking of bookings) {
      const session = sessionById.get(booking.session_id);
      if (session) {
        list.push({ session, booking });
      }
    }
    return list;
  }, [sessions, bookings]);

  const handlePressSession = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', { sessionId });
    },
    [navigation]
  );

  const handleRefresh = useCallback(() => {
    refetchSessions();
    refetchBookings();
  }, [refetchSessions, refetchBookings]);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<BookedSessionItem>) => (
      <SessionCard
        session={item.session}
        booked
        checkedIn={item.booking.checked_in}
        onPress={handlePressSession}
      />
    ),
    [handlePressSession]
  );

  const keyExtractor = useCallback(
    (item: BookedSessionItem) => String(item.booking.id),
    []
  );

  if (sessionsLoading || bookingsLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView mode="loading" message="Loading your bookings..." />
      </View>
    );
  }

  if (sessionsError || bookingsError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          mode="error"
          message={
            bookingsErrObj instanceof Error
              ? bookingsErrObj.message
              : 'Could not load your bookings.'
          }
          onRetry={handleRefresh}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={bookedItems}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        refreshing={isRefetchingSessions || isRefetchingBookings}
        onRefresh={handleRefresh}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <StatusView
            mode="empty"
            message="You have not booked any tutoring sessions yet."
          />
        }
        ListFooterComponent={
          bookedItems.length > 0 ? (
            <Text style={[styles.rlsNote, { color: colors.textSecondary }]}>
              Only your own bookings appear here (RLS).
            </Text>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  rlsNote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
});
