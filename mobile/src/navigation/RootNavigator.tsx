import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import { UploadVideoScreen } from '../screens/recordings/UploadVideoScreen';
import { RecordingDetailScreen } from '../screens/recordings/RecordingDetailScreen';
import { EditTranscriptScreen } from '../screens/transcript/EditTranscriptScreen';
import { NotesViewScreen } from '../screens/notes/NotesViewScreen';
import { FlashcardsScreen } from '../screens/notes/FlashcardsScreen';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { LoadingIndicator } from '../components/common/LoadingIndicator';
import { View, StyleSheet } from 'react-native';
import { RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { theme } = useAccessibility();

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.background }]}>
        <LoadingIndicator message="Initializing SignNotes AI..." />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.textPrimary,
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      {!isAuthenticated ? (
        <Stack.Screen
          name="Auth"
          component={AuthStack}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <Stack.Screen
            name="Main"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="UploadVideo"
            component={UploadVideoScreen}
            options={{ title: 'Upload Recording' }}
          />
          <Stack.Screen
            name="RecordingDetail"
            component={RecordingDetailScreen}
            options={({ route }) => ({ title: route.params.title })}
          />
          <Stack.Screen
            name="EditTranscript"
            component={EditTranscriptScreen}
            options={{ title: 'Edit Transcript Segments' }}
          />
          <Stack.Screen
            name="NotesView"
            component={NotesViewScreen}
            options={{ title: 'AI Study Notes' }}
          />
          <Stack.Screen
            name="Flashcards"
            component={FlashcardsScreen}
            options={{ title: 'Active Recall Flashcards' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
