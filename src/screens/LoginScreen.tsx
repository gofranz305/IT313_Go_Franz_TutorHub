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
import { useLogin } from '@/hooks/useAuthActions';
import type { AuthStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const loginMutation = useLogin();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();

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

    if (!valid) {
      return;
    }

    setFormError(undefined);
    loginMutation.mutate(
      { email: trimmedEmail, password },
      {
        onError: (err) => {
          setFormError(
            err instanceof Error ? err.message : 'Wrong email or password.'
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
          <Text style={[styles.title, { color: colors.text }]}>TutorHub</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Sign in to book a peer tutor.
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
          testID="login-email-input"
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
          testID="login-password-input"
        />

        {formError ? (
          <Text style={[styles.formError, { color: colors.danger }]}>
            {formError}
          </Text>
        ) : null}

        <View style={styles.buttonWrap}>
          <PrimaryButton
            title="Log in"
            onPress={handleSubmit}
            loading={loginMutation.isPending}
            testID="login-submit-button"
          />
        </View>

        <Pressable
          onPress={() => navigation.navigate('Register')}
          style={({ pressed }) => [styles.linkWrap, pressed && styles.pressed]}
        >
          <Text style={[styles.linkText, { color: colors.primary }]}>
            New here? Create an account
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
    marginBottom: 28,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 15,
    marginTop: 6,
  },
  formError: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 14,
  },
  buttonWrap: {
    marginTop: 4,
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
