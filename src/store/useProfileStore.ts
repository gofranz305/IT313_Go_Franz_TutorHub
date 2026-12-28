import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type ProfileState = {
  photoUri: string | null;
  reminders: Record<number, string>;
  setPhotoUri: (uri: string | null) => void;
  setReminder: (sessionId: number, notificationId: string) => void;
  clearReminder: (sessionId: number) => void;
  clearAllReminders: () => void;
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      photoUri: null,
      reminders: {},
      setPhotoUri: (photoUri) => set({ photoUri }),
      setReminder: (sessionId, notificationId) =>
        set((state) => ({
          reminders: { ...state.reminders, [sessionId]: notificationId },
        })),
      clearReminder: (sessionId) =>
        set((state) => {
          const next = { ...state.reminders };
          delete next[sessionId];
          return { reminders: next };
        }),
      clearAllReminders: () => set({ reminders: {} }),
    }),
    {
      name: 'tutorhub:profile:v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        photoUri: state.photoUri,
        reminders: state.reminders,
      }),
    }
  )
);
