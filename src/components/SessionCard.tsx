import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import type { TutorSession } from '@/types/tutoring';
import { formatTime12h } from '@/utils/formatTime';

export type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  checkedIn?: boolean;
  conflict?: boolean;
  onPress: (sessionId: number) => void;
};

function SessionCardComponent({
  session,
  booked,
  checkedIn = false,
  conflict = false,
  onPress,
}: SessionCardProps) {
  const { colors } = useTheme();
  const initial = session.subject.trim().charAt(0).toUpperCase() || 'T';

  return (
    <Pressable
      onPress={() => onPress(session.id)}
      accessibilityRole="button"
      accessibilityLabel={`${session.subject} with ${session.tutor}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: session.color }]}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text
            style={[styles.subject, { color: colors.text }]}
            numberOfLines={1}
          >
            {session.subject}
          </Text>

          <View style={styles.badges}>
            {checkedIn ? (
              <View style={[styles.badge, { backgroundColor: colors.successBg }]}>
                <Text style={[styles.badgeText, { color: colors.success }]}>
                  Checked in
                </Text>
              </View>
            ) : booked ? (
              <View style={[styles.badge, { backgroundColor: colors.badgeBg }]}>
                <Text style={[styles.badgeText, { color: colors.badgeText }]}>
                  Booked
                </Text>
              </View>
            ) : null}

            {!booked && conflict ? (
              <View style={[styles.badge, { backgroundColor: colors.dangerBg }]}>
                <Text style={[styles.badgeText, { color: colors.danger }]}>
                  Conflict
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
          {session.category} · {session.day} {formatTime12h(session.start_time)}
        </Text>

        <Text
          style={[styles.description, { color: colors.textSecondary }]}
          numberOfLines={2}
        >
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

export const SessionCard = React.memo(SessionCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
      default: {},
    }),
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subject: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  meta: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
});
