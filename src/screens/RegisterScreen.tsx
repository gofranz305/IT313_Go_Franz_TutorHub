import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/context/ThemeContext';
import { useRegister } from '@/hooks/useAuthActions';
import type { AuthStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const registerMutation = useRegister();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [successMessage, setSuccessMessage] = useState<string | undefined>();

  const handleSubmit = () => {
    const trimmedEmail = email.trim();
    let valid = true;

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError('Enter a valid email address.');
      valid = false;
    } else {
      setEmailError(undefined);
    }

    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      valid = false;
    } else {
      setPasswordError(undefined);
    }

    if (confirmPassword !== password) {
      setConfirmError('Passwords do not match.');
      valid = false;
    } else {
      setConfirmError(undefined);
    }

    if (!valid) {
      return;
    }

    setFormError(undefined);
    setSuccessMessage(undefined);

    registerMutation.mutate(
      { email: trimmedEmail, password },
      {
        onSuccess: (result) => {
          if (result.needsConfirmation) {
            setSuccessMessage(
              'Account created! Check your email to confirm, then log in.'
            );
          }
        },
        onError: (err) => {
          setFormError(
            err instanceof Error
              ? err.message
              : 'Could not create your account.'
          );
        },
      }
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Create your account
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Join TutorHub to book sessions and track attendance.
          </Text>
        </View>

        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          error={emailError}
          placeholder="you@ustp.edu.ph"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <FormField
          label="Password"
          value={password}
          onChangeText={setPassword}
          error={passwordError}
          placeholder="At least 6 characters"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />

        <FormField
          label="Confirm password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={confirmError}
          placeholder="Re-enter your password"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />

        {formError ? (
          <Text style={[styles.feedback, { color: colors.danger }]}>
            {formError}
          </Text>
        ) : null}

        {successMessage ? (
          <View
            style={[styles.successBox, { backgroundColor: colors.successBg }]}
          >
            <Text style={[styles.successText, { color: colors.success }]}>
              {successMessage}
            </Text>
          </View>
        ) : null}

        <PrimaryButton
          title="Register"
          onPress={handleSubmit}
          loading={registerMutation.isPending}
        />

        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.linkWrap, pressed && styles.pressed]}
        >
          <Text style={[styles.linkText, { color: colors.primary }]}>
            Already have an account? Log in
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
  },
  feedback: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 14,
  },
  successBox: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  successText: {
    fontSize: 14,
    fontWeight: '600',
  },
  linkWrap: {
    marginTop: 20,
    alignItems: 'center',
    paddingVertical: 8,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});
