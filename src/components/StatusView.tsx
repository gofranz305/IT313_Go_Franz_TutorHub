import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/context/ThemeContext';

type StatusViewProps = {
  mode: 'loading' | 'error' | 'empty';
  message?: string;
  onRetry?: () => void;
};

export function StatusView({ mode, message, onRetry }: StatusViewProps) {
  const { colors } = useTheme();

  if (mode === 'loading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message ?? 'Loading...'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.message,
          { color: mode === 'error' ? colors.danger : colors.textSecondary },
        ]}
      >
        {message ??
          (mode === 'error'
            ? 'Something went wrong.'
            : 'Nothing to show here yet.')}
      </Text>
      {mode === 'error' && onRetry ? (
        <View style={styles.retryWrap}>
          <PrimaryButton title="Retry" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
  },
  retryWrap: {
    marginTop: 16,
    minWidth: 140,
  },
});
