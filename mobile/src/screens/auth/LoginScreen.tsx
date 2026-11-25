import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AccessibleButton } from '../../components/common/AccessibleButton';
import { AccessibleInput } from '../../components/common/AccessibleInput';
import { AccessibleText } from '../../components/common/AccessibleText';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { AuthStackParamList } from '../../types/navigation';

interface LoginScreenProps {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { theme, contrastMode, setContrastMode } = useAccessibility();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      await login(email.trim(), password);
    } catch (e: any) {
      setError(e.response?.data?.error?.message || e.message || 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleContrast = () => {
    if (contrastMode === 'default') setContrastMode('yellow_on_black');
    else if (contrastMode === 'yellow_on_black') setContrastMode('high_contrast');
    else setContrastMode('default');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <AccessibleText size="xxl" weight="bold" color={theme.accentPrimary}>
            SignNotes AI
          </AccessibleText>
          <AccessibleText size="md" color={theme.textMuted} style={styles.subtitle}>
            Accessible lecture notes for Deaf and hard-of-hearing students.
          </AccessibleText>
        </View>

        {error && <ErrorBanner message={error} />}

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <AccessibleInput
            label="Email Address"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            placeholder="student@university.edu"
          />

          <AccessibleInput
            label="Password"
            secureTextEntry
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
          />

          <AccessibleButton
            label="Log In"
            variant="primary"
            loading={isLoading}
            onPress={handleLogin}
            style={styles.actionBtn}
          />

          <AccessibleButton
            label="Don't have an account? Sign Up"
            variant="outline"
            onPress={() => navigation.navigate('Signup')}
            style={styles.secondaryBtn}
          />
        </View>

        <View style={styles.accessibilityBar}>
          <AccessibleButton
            label={`Accessibility Theme: ${contrastMode.replace('_', ' ').toUpperCase()}`}
            variant="outline"
            onPress={toggleContrast}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: 24,
    justifyContent: 'center',
    flexGrow: 1,
  },
  header: {
    marginBottom: 28,
    alignItems: 'center',
  },
  subtitle: {
    marginTop: 8,
    textAlign: 'center',
  },
  card: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  actionBtn: {
    marginTop: 8,
  },
  secondaryBtn: {
    marginTop: 12,
  },
  accessibilityBar: {
    marginTop: 28,
    alignItems: 'center',
  },
});
