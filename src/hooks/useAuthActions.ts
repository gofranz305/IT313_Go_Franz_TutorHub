import { useMutation } from '@tanstack/react-query';
import {
  signInWithEmail,
  signOutCurrentUser,
  signUpWithEmail,
} from '@/services/authApi';

type Credentials = {
  email: string;
  password: string;
};

export function useLogin() {
  return useMutation({
    mutationFn: ({ email, password }: Credentials) =>
      signInWithEmail(email, password),
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: ({ email, password }: Credentials) =>
      signUpWithEmail(email, password),
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: () => signOutCurrentUser(),
  });
}
