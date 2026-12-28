import { useLayoutEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList } from '@/navigation/types';
import { formatTime12h } from '@/utils/formatTime';
import { hasConflict } from '@/utils/hasConflict';

type Props = NativeStackScreenProps<AppStackParamList, 'BookSession'>;

export function BookSessionScreen({ navigation, route }: Props) {
  const { sessionId } = route.params;
  const { colors } = useTheme();

  const { data: sessions = [], isLoading: sessionsLoading } = useSessions();
  const { data: bookings = [] } = useBookings();
  const bookMutation = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [studentIdError, setStudentIdError] = useState<string | undefined>();
  const [topicError, setTopicError] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | undefined>();

  const session = useMemo(
    () => sessions.find((item) => item.id === sessionId),
    [sessions, sessionId]
  );

  const alreadyBooked = useMemo(
    () => bookings.some((b) => b.session_id === sessionId),
    [bookings, sessionId]
  );

  const bookedOtherSessions = useMemo(() => {
    const bookedIds = new Set(bookings.map((b) => b.session_id));
    return sessions.filter((s) => bookedIds.has(s.id) && s.id !== sessionId);
  }, [sessions, bookings, sessionId]);

  const conflictSession = useMemo(() => {
    if (!session) {
      return null;
    }
    return hasConflict(session, bookedOtherSessions);
  }, [session, bookedOtherSessions]);

  useLayoutEffect(() => {
    if (session) {
      navigation.setOptions({ title: `Book ${session.subject}` });
    }
  }, [navigation, session]);

  if (sessionsLoading) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <StatusView mode="loading" message="Loading session..." />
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

  const handleSubmit = () => {
    const trimmedId = studentId.trim();
    const trimmedTopic = topic.trim();
    let valid = true;

    if (!/^\d{10}$/.test(trimmedId)) {
      setStudentIdError('A student ID has 10 digits.');
      valid = false;
    } else {
      setStudentIdError(undefined);
    }

    if (trimmedTopic.length < 5) {
      setTopicError('Describe the topic in at least 5 characters.');
      valid = false;
    } else {
      setTopicError(undefined);
    }

    if (!valid) {
      return;
    }

    if (alreadyBooked) {
      setSubmitError('You have already booked this session.');
      return;
    }

    setSubmitError(undefined);
    bookMutation.mutate(
      {
        sessionId: session.id,
        studentId: trimmedId,
        topic: trimmedTopic,
      },
      {
        onSuccess: () => {
          navigation.goBack();
        },
        onError: (err) => {
          setSubmitError(
            err instanceof Error
              ? err.message
              : 'Could not complete your booking.'
          );
        },
      }
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {conflictSession ? (
          <View
            style={[
              styles.conflictBox,
              {
                backgroundColor: colors.warningBg,
                borderColor: colors.warning,
              },
            ]}
          >
            <Text style={[styles.conflictTitle, { color: colors.warning }]}>
              Schedule conflict
            </Text>
            <Text style={[styles.conflictBody, { color: colors.text }]}>
              You already booked {conflictSession.subject} on{' '}
              {conflictSession.day} {formatTime12h(conflictSession.start_time)}{' '}
              – {formatTime12h(conflictSession.end_time)}.
            </Text>
          </View>
        ) : null}

        <FormField
          label="Student ID"
          value={studentId}
          onChangeText={setStudentId}
          error={studentIdError}
          placeholder="2023101234"
          keyboardType="number-pad"
          maxLength={10}
          testID="booking-student-id-input"
        />

        <FormField
          label="What do you need help with?"
          value={topic}
          onChangeText={setTopic}
          error={topicError}
          placeholder="e.g. Linked lists and pointer tracing"
          multiline
          testID="booking-topic-input"
        />

        {submitError ? (
          <Text style={[styles.submitError, { color: colors.danger }]}>
            {submitError}
          </Text>
        ) : null}

        <PrimaryButton
          title={conflictSession ? 'Book anyway' : 'Confirm booking'}
          onPress={handleSubmit}
          loading={bookMutation.isPending}
          testID="booking-submit-button"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
    flexGrow: 1,
  },
  conflictBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
  },
  conflictTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  conflictBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  submitError: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 14,
  },
});
