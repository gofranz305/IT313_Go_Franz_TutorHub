import { useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { useCancelBooking } from '@/hooks/useCancelBooking';
import { useCheckIn } from '@/hooks/useCheckIn';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList } from '@/navigation/types';
import {
  cancelSessionReminder,
  getCurrentCoordinates,
  scheduleSessionReminder,
} from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';
import { distanceM } from '@/utils/distance';
import { formatSessionRange } from '@/utils/formatTime';

type Props = NativeStackScreenProps<AppStackParamList, 'SessionDetails'>;

const CHECK_IN_RADIUS_METERS = 200;

export function SessionDetailsScreen({ navigation, route }: Props) {
  const { sessionId } = route.params;
  const { colors } = useTheme();

  const { data: sessions = [], isLoading: sessionsLoading } = useSessions();
  const { data: bookings = [] } = useBookings();
  const checkInMutation = useCheckIn();
  const cancelMutation = useCancelBooking();

  const reminderId = useProfileStore((s) => s.reminders[sessionId]);
  const setReminder = useProfileStore((s) => s.setReminder);
  const clearReminder = useProfileStore((s) => s.clearReminder);

  const [checkingIn, setCheckingIn] = useState(false);
  const [checkInMessage, setCheckInMessage] = useState<{
    text: string;
    tone: 'success' | 'warning' | 'danger';
    showSettings?: boolean;
  } | null>(null);
  const [reminderMessage, setReminderMessage] = useState<{
    text: string;
    showSettings?: boolean;
  } | null>(null);

  const session = useMemo(
    () => sessions.find((item) => item.id === sessionId),
    [sessions, sessionId]
  );

  const booking = useMemo(
    () => bookings.find((item) => item.session_id === sessionId),
    [bookings, sessionId]
  );

  useLayoutEffect(() => {
    if (session) {
      navigation.setOptions({ title: session.subject });
    }
  }, [navigation, session]);

  if (sessionsLoading) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <StatusView mode="loading" message="Loading session details..." />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <StatusView mode="empty" message="Session not found." />
      </View>
    );
  }

  const handleCheckIn = async () => {
    if (!booking || booking.checked_in) {
      return;
    }

    setCheckingIn(true);
    setCheckInMessage(null);

    try {
      const locationResult = await getCurrentCoordinates();
      if (locationResult.status === 'denied') {
        setCheckInMessage({
          text: 'Location permission is required to verify you are near the tutoring room.',
          tone: 'danger',
        });
        return;
      }

      if (locationResult.status === 'blocked') {
        setCheckInMessage({
          text: 'Location permission is blocked. Open Settings to allow it.',
          tone: 'danger',
          showSettings: true,
        });
        return;
      }

      if (locationResult.status === 'error') {
        setCheckInMessage({
          text: locationResult.message,
          tone: 'danger',
        });
        return;
      }

      const meters = distanceM(
        locationResult.latitude,
        locationResult.longitude,
        session.lat,
        session.lng
      );

      if (meters > CHECK_IN_RADIUS_METERS) {
        setCheckInMessage({
          text: `You are ${Math.round(meters)} m away. Move within 200 m of ${session.room} to check in.`,
          tone: 'warning',
        });
        return;
      }

      await checkInMutation.mutateAsync(booking.id);
      setCheckInMessage({
        text: `Checked in! You are ${Math.round(meters)} m from ${session.room}.`,
        tone: 'success',
      });
    } catch (err) {
      setCheckInMessage({
        text: err instanceof Error ? err.message : 'Check-in failed.',
        tone: 'danger',
      });
    } finally {
      setCheckingIn(false);
    }
  };

  const handleReminderToggle = async () => {
    setReminderMessage(null);

    if (reminderId) {
      try {
        await cancelSessionReminder(reminderId);
      } catch {
        // Ignore if notification already fired
      }
      clearReminder(session.id);
      setReminderMessage({ text: 'Reminder cancelled.' });
      return;
    }

    const result = await scheduleSessionReminder(session.subject, session.room, 5);
    if (result.status === 'denied') {
      setReminderMessage({
        text: 'Notification permission was denied. Enable notifications to set a reminder.',
      });
      return;
    }

    if (result.status === 'blocked') {
      setReminderMessage({
        text: 'Notification permission is blocked. Open Settings to allow reminders.',
        showSettings: true,
      });
      return;
    }

    setReminder(session.id, result.notificationId);
    setReminderMessage({
      text: `Reminder set for ${session.subject} in ${session.room} (triggers in 5s for testing).`,
    });
  };

  const handleCancelBooking = () => {
    if (!booking) {
      return;
    }

    Alert.alert(
      'Cancel booking',
      `Are you sure you want to cancel your booking for ${session.subject}?`,
      [
        { text: 'Keep booking', style: 'cancel' },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: () => {
            cancelMutation.mutate(booking.id, {
              onError: (err) => {
                Alert.alert(
                  'Error',
                  err instanceof Error
                    ? err.message
                    : 'Could not cancel booking.'
                );
              },
            });
          },
        },
      ]
    );
  };

  const initial = session.subject.trim().charAt(0).toUpperCase() || 'T';

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.hero}>
        <View style={[styles.avatar, { backgroundColor: session.color }]}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={[styles.subject, { color: colors.text }]}>
          {session.subject}
        </Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          {session.category} · {session.seats} seats
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {session.description}
        </Text>
      </View>

      <View
        style={[
          styles.infoCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
          Tutor
        </Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>
          {session.tutor}
        </Text>

        <Text
          style={[
            styles.infoLabel,
            styles.spacedLabel,
            { color: colors.textSecondary },
          ]}
        >
          When
        </Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>
          {formatSessionRange(session.day, session.start_time, session.end_time)}
        </Text>

        <Text
          style={[
            styles.infoLabel,
            styles.spacedLabel,
            { color: colors.textSecondary },
          ]}
        >
          Where
        </Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>
          {session.room}
        </Text>
      </View>

      {booking ? (
        <View style={styles.actionsSection}>
          <View
            style={[
              styles.statusBanner,
              {
                backgroundColor: booking.checked_in
                  ? colors.successBg
                  : colors.surfaceMuted,
              },
            ]}
          >
            <Text
              style={[
                styles.statusBannerText,
                {
                  color: booking.checked_in ? colors.success : colors.text,
                },
              ]}
            >
              {booking.checked_in
                ? 'Checked in to this session'
                : 'You booked this session.'}
            </Text>
          </View>

          <View style={styles.rowActions}>
            <View style={styles.halfButton}>
              <PrimaryButton
                title={booking.checked_in ? 'Checked in' : 'Check in'}
                onPress={handleCheckIn}
                disabled={booking.checked_in}
                loading={checkingIn || checkInMutation.isPending}
              />
            </View>
            <View style={styles.halfButton}>
              <PrimaryButton
                title={reminderId ? 'Cancel reminder' : 'Remind me'}
                variant="warning"
                onPress={handleReminderToggle}
              />
            </View>
          </View>

          {checkInMessage ? (
            <View
              style={[
                styles.feedbackBox,
                {
                  backgroundColor:
                    checkInMessage.tone === 'success'
                      ? colors.successBg
                      : checkInMessage.tone === 'warning'
                        ? colors.warningBg
                        : colors.dangerBg,
                },
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  {
                    color:
                      checkInMessage.tone === 'success'
                        ? colors.success
                        : checkInMessage.tone === 'warning'
                          ? colors.warning
                          : colors.danger,
                  },
                ]}
              >
                {checkInMessage.text}
              </Text>
              {checkInMessage.showSettings ? (
                <View style={styles.settingsButton}>
                  <PrimaryButton
                    title="Open Settings"
                    variant="secondary"
                    onPress={() => {
                      Linking.openSettings();
                    }}
                  />
                </View>
              ) : null}
            </View>
          ) : null}

          {reminderMessage ? (
            <View
              style={[
                styles.feedbackBox,
                { backgroundColor: colors.surfaceMuted },
              ]}
            >
              <Text style={[styles.feedbackText, { color: colors.text }]}>
                {reminderMessage.text}
              </Text>
              {reminderMessage.showSettings ? (
                <View style={styles.settingsButton}>
                  <PrimaryButton
                    title="Open Settings"
                    variant="secondary"
                    onPress={() => {
                      Linking.openSettings();
                    }}
                  />
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={styles.cancelWrap}>
            <PrimaryButton
              title="Cancel booking"
              variant="danger"
              onPress={handleCancelBooking}
              loading={cancelMutation.isPending}
            />
          </View>
        </View>
      ) : (
        <View style={styles.actionsSection}>
          <PrimaryButton
            title="Book this session"
            onPress={() => navigation.navigate('BookSession', { sessionId })}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
  },
  subject: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  meta: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 10,
  },
  infoCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  spacedLabel: {
    marginTop: 12,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
  },
  actionsSection: {
    gap: 12,
  },
  statusBanner: {
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  statusBannerText: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowActions: {
    flexDirection: 'row',
    gap: 12,
  },
  halfButton: {
    flex: 1,
  },
  feedbackBox: {
    borderRadius: 10,
    padding: 12,
  },
  feedbackText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 19,
  },
  settingsButton: {
    marginTop: 10,
  },
  cancelWrap: {
    marginTop: 4,
  },
});
