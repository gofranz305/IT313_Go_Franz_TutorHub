import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type PhotoPickResult =
  | { status: 'picked'; uri: string }
  | { status: 'canceled' }
  | { status: 'denied' }
  | { status: 'blocked' };

export type LocationLookupResult =
  | { status: 'ok'; latitude: number; longitude: number }
  | { status: 'denied' }
  | { status: 'blocked' }
  | { status: 'error'; message: string };

export type ReminderScheduleResult =
  | { status: 'scheduled'; notificationId: string }
  | { status: 'denied' }
  | { status: 'blocked' };

let notificationHandlerConfigured = false;

function ensureNotificationHandler(): void {
  if (notificationHandlerConfigured) {
    return;
  }
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  notificationHandlerConfigured = true;
}

export async function pickLibraryPhoto(): Promise<PhotoPickResult> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return permission.canAskAgain ? { status: 'denied' } : { status: 'blocked' };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return { status: 'canceled' };
  }

  return { status: 'picked', uri: result.assets[0].uri };
}

export async function takeCameraPhoto(): Promise<PhotoPickResult> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    return permission.canAskAgain ? { status: 'denied' } : { status: 'blocked' };
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return { status: 'canceled' };
  }

  return { status: 'picked', uri: result.assets[0].uri };
}

export async function getCurrentCoordinates(): Promise<LocationLookupResult> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    return permission.canAskAgain ? { status: 'denied' } : { status: 'blocked' };
  }

  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      status: 'ok',
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch {
    return {
      status: 'error',
      message: 'Unable to read your current location. Ensure GPS is turned on and try again.',
    };
  }
}

export async function scheduleSessionReminder(
  subject: string,
  room: string,
  delaySeconds = 5
): Promise<ReminderScheduleResult> {
  ensureNotificationHandler();

  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) {
    return permission.canAskAgain ? { status: 'denied' } : { status: 'blocked' };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('session-reminders', {
      name: 'Session Reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `Tutoring Reminder: ${subject}`,
      body: `Your ${subject} session is in ${room}.`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: delaySeconds,
      repeats: false,
      channelId: Platform.OS === 'android' ? 'session-reminders' : undefined,
    },
  });

  return { status: 'scheduled', notificationId };
}

export async function cancelSessionReminder(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
