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

interface SignupScreenProps {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Signup'>;
}

export const SignupScreen: React.FC<SignupScreenProps> = ({ navigation }) => {
  const { theme } = useAccessibility();
  const { signup } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignup = async () => {
    if (!email.trim() || !password) {
      setError('Please provide an email and password.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      await signup(email.trim(), password, fullName.trim() || undefined);
    } catch (e: any) {
      setError(e.response?.data?.error?.message || e.message || 'Signup failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <AccessibleText size="xxl" weight="bold" color={theme.accentPrimary}>
            Create Account
          </AccessibleText>
          <AccessibleText size="md" color={theme.textMuted} style={styles.subtitle}>
            Join SignNotes AI to study lecture transcripts with AI-powered notes.
          </AccessibleText>
        </View>

        {error && <ErrorBanner message={error} />}

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <AccessibleInput
            label="Full Name (Optional)"
            autoCapitalize="words"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Jordan Smith"
          />

          <AccessibleInput
            label="Email Address"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            placeholder="student@gallaudet.edu"
          />

          <AccessibleInput
            label="Password"
            secureTextEntry
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
            hint="Minimum 8 characters"
            placeholder="••••••••"
          />

          <AccessibleButton
            label="Sign Up"
            variant="primary"
            loading={isLoading}
            onPress={handleSignup}
            style={styles.actionBtn}
          />

          <AccessibleButton
            label="Already registered? Log In"
            variant="outline"
            onPress={() => navigation.navigate('Login')}
            style={styles.secondaryBtn}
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
});
