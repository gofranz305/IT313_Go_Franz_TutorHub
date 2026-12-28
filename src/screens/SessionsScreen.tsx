import { useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FilterChip } from '@/components/FilterChip';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList, AppTabParamList } from '@/navigation/types';
import { useFilterStore } from '@/store/useFilterStore';
import { CATEGORIES, type Booking, type TutorSession } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'SessionsTab'>,
  NativeStackScreenProps<AppStackParamList>
>;

export function SessionsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const query = useFilterStore((s) => s.query);
  const category = useFilterStore((s) => s.category);
  const setQuery = useFilterStore((s) => s.setQuery);
  const setCategory = useFilterStore((s) => s.setCategory);
  const clearFilters = useFilterStore((s) => s.clearFilters);

  const {
    data: sessions = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useSessions();
  const { data: bookings = [] } = useBookings();

  const bookingBySessionId = useMemo(() => {
    const map = new Map<number, Booking>();
    for (const booking of bookings) {
      map.set(booking.session_id, booking);
    }
    return map;
  }, [bookings]);

  const bookedSessions = useMemo(
    () => sessions.filter((s) => bookingBySessionId.has(s.id)),
    [sessions, bookingBySessionId]
  );

  const filteredSessions = useMemo(
    () => filterSessions(sessions, query, category),
    [sessions, query, category]
  );

  const handlePressSession = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', { sessionId });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<TutorSession>) => {
      const booking = bookingBySessionId.get(item.id);
      const isBooked = Boolean(booking);
      const conflict = !isBooked && hasConflict(item, bookedSessions) !== null;

      return (
        <SessionCard
          session={item}
          booked={isBooked}
          checkedIn={booking?.checked_in ?? false}
          conflict={conflict}
          onPress={handlePressSession}
        />
      );
    },
    [bookingBySessionId, bookedSessions, handlePressSession]
  );

  const keyExtractor = useCallback((item: TutorSession) => String(item.id), []);

  const hasActiveFilters = query.trim().length > 0 || category !== 'All';

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView mode="loading" message="Loading tutoring sessions..." />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          mode="error"
          message={
            error instanceof Error
              ? error.message
              : 'Could not load tutoring sessions.'
          }
          onRetry={() => {
            refetch();
          }}
        />
      </View>
    );
  }

  const listHeader = (
    <Text style={[styles.countText, { color: colors.textSecondary }]}>
      {filteredSessions.length === 1
        ? '1 session this week'
        : `${filteredSessions.length} sessions this week`}
    </Text>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.controls}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.textSecondary}
            style={styles.searchIcon}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search subject or tutor"
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.text }]}
            autoCorrect={false}
            testID="sessions-search-input"
          />
          {hasActiveFilters ? (
            <Pressable
              onPress={clearFilters}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.clearButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.clearText, { color: colors.primary }]}>
                Clear
              </Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((cat) => (
            <FilterChip
              key={cat}
              label={cat}
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredSessions}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No sessions match your search.
            </Text>
          </View>
        }
        refreshing={isRefetching}
        onRefresh={refetch}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controls: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
  },
  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
  chipsRow: {
    paddingTop: 10,
    paddingBottom: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 4,
  },
  emptyWrap: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
});
