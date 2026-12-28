import { useState } from 'react';
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useLogout } from '@/hooks/useAuthActions';
import { useBookings } from '@/hooks/useBookings';
import { pickLibraryPhoto, takeCameraPhoto } from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';

export function ProfileScreen() {
  const { session } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const { data: bookings = [] } = useBookings();
  const logoutMutation = useLogout();

  const photoUri = useProfileStore((s) => s.photoUri);
  const setPhotoUri = useProfileStore((s) => s.setPhotoUri);

  const [permissionMessage, setPermissionMessage] = useState<{
    text: string;
    blocked: boolean;
  } | null>(null);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const checkedInCount = bookings.filter((b) => b.checked_in).length;

  const handleChoosePhoto = async () => {
    setPermissionMessage(null);
    const result = await pickLibraryPhoto();
    if (result.status === 'canceled') {
      return;
    }
    if (result.status === 'denied') {
      setPermissionMessage({
        text: 'Photo library permission was denied.',
        blocked: false,
      });
      return;
    }
    if (result.status === 'blocked') {
      setPermissionMessage({
        text: 'Photo library permission is blocked. Open Settings to allow it.',
        blocked: true,
      });
      return;
    }
    setPhotoUri(result.uri);
  };

  const handleTakePhoto = async () => {
    setPermissionMessage(null);
    const result = await takeCameraPhoto();
    if (result.status === 'canceled') {
      return;
    }
    if (result.status === 'denied') {
      setPermissionMessage({
        text: 'Camera permission was denied.',
        blocked: false,
      });
      return;
    }
    if (result.status === 'blocked') {
      setPermissionMessage({
        text: 'Camera permission is blocked. Open Settings to allow it.',
        blocked: true,
      });
      return;
    }
    setPhotoUri(result.uri);
  };

  const handleLogout = () => {
    setLogoutError(null);
    logoutMutation.mutate(undefined, {
      onError: (err) => {
        setLogoutError(
          err instanceof Error ? err.message : 'Could not log out.'
        );
      },
    });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.profileHeader}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatarImage} />
        ) : (
          <View
            style={[
              styles.avatarPlaceholder,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.noPhotoText, { color: colors.textSecondary }]}>
              No photo
            </Text>
          </View>
        )}

        <Text style={[styles.email, { color: colors.text }]}>
          {session?.user.email ?? 'Signed-in student'}
        </Text>
        <Text style={[styles.stats, { color: colors.textSecondary }]}>
          {bookings.length}{' '}
          {bookings.length === 1 ? 'booking' : 'bookings'} · {checkedInCount}{' '}
          checked in
        </Text>
      </View>

      <View style={styles.photoActions}>
        <View style={styles.halfButton}>
          <PrimaryButton title="Choose photo" onPress={handleChoosePhoto} />
        </View>
        <View style={styles.halfButton}>
          <PrimaryButton
            title="Take photo"
            variant="secondary"
            onPress={handleTakePhoto}
          />
        </View>
      </View>

      {permissionMessage ? (
        <View
          style={[styles.noticeBox, { backgroundColor: colors.dangerBg }]}
        >
          <Text style={[styles.noticeText, { color: colors.danger }]}>
            {permissionMessage.text}
          </Text>
          {permissionMessage.blocked ? (
            <View style={styles.settingsWrap}>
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

      <View
        style={[
          styles.settingCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View>
          <Text style={[styles.settingTitle, { color: colors.text }]}>
            Dark mode
          </Text>
          <Text
            style={[styles.settingSubtitle, { color: colors.textSecondary }]}
          >
            Switch between light and dark appearance
          </Text>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          accessibilityLabel="Toggle dark mode"
          trackColor={{ false: '#CBD5E1', true: '#2563EB' }}
          thumbColor="#FFFFFF"
        />
      </View>

      {logoutError ? (
        <Text style={[styles.logoutError, { color: colors.danger }]}>
          {logoutError}
        </Text>
      ) : null}

      <View style={styles.logoutWrap}>
        <PrimaryButton
          title="Log out"
          variant="danger"
          onPress={handleLogout}
          loading={logoutMutation.isPending}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  profileHeader: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  avatarImage: {
    width: 112,
    height: 112,
    borderRadius: 56,
    marginBottom: 14,
  },
  avatarPlaceholder: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  noPhotoText: {
    fontSize: 13,
    fontWeight: '600',
  },
  email: {
    fontSize: 17,
    fontWeight: '700',
  },
  stats: {
    fontSize: 14,
    marginTop: 4,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  halfButton: {
    flex: 1,
  },
  noticeBox: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  noticeText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  settingsWrap: {
    marginTop: 10,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  settingSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  logoutError: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
  },
  logoutWrap: {
    marginTop: 4,
  },
});
