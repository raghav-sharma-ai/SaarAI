import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { RecordingsListScreen } from '../screens/recordings/RecordingsListScreen';
import { SearchScreen } from '../screens/search/SearchScreen';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { AccessibleText } from '../components/common/AccessibleText';
import { View, StyleSheet, ScrollView } from 'react-native';
import { MainTabParamList } from '../types/navigation';

const Tab = createBottomTabNavigator<MainTabParamList>();

const SettingsScreen: React.FC = () => {
  const { theme, contrastMode, setContrastMode, fontScale, setFontScale } = useAccessibility();
  const { user, logout } = useAuth();

  return (
    <ScrollView style={[styles.settingsContainer, { backgroundColor: theme.background }]}>
      <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <AccessibleText size="lg" weight="bold" style={styles.sectionTitle}>
          Student Profile
        </AccessibleText>
        <AccessibleText size="md" color={theme.textPrimary}>
          {user?.full_name || 'Student'}
        </AccessibleText>
        <AccessibleText size="sm" color={theme.textMuted}>
          {user?.email}
        </AccessibleText>
      </View>

      <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <AccessibleText size="lg" weight="bold" style={styles.sectionTitle}>
          Accessibility Options
        </AccessibleText>

        <AccessibleText size="sm" weight="600" style={styles.optionLabel}>
          High Contrast Mode
        </AccessibleText>
        <View style={styles.btnGroup}>
          <AccessibleButton
            label="Standard"
            variant={contrastMode === 'default' ? 'primary' : 'outline'}
            onPress={() => setContrastMode('default')}
            style={styles.choiceBtn}
          />
          <AccessibleButton
            label="Dark"
            variant={contrastMode === 'high_contrast' ? 'primary' : 'outline'}
            onPress={() => setContrastMode('high_contrast')}
            style={styles.choiceBtn}
          />
          <AccessibleButton
            label="Yellow/Black"
            variant={contrastMode === 'yellow_on_black' ? 'primary' : 'outline'}
            onPress={() => setContrastMode('yellow_on_black')}
            style={styles.choiceBtn}
          />
        </View>

        <AccessibleText size="sm" weight="600" style={styles.optionLabel}>
          Text Size Scaling
        </AccessibleText>
        <View style={styles.btnGroup}>
          <AccessibleButton
            label="100%"
            variant={fontScale === 1.0 ? 'primary' : 'outline'}
            onPress={() => setFontScale(1.0)}
            style={styles.choiceBtn}
          />
          <AccessibleButton
            label="125%"
            variant={fontScale === 1.25 ? 'primary' : 'outline'}
            onPress={() => setFontScale(1.25)}
            style={styles.choiceBtn}
          />
          <AccessibleButton
            label="150%"
            variant={fontScale === 1.5 ? 'primary' : 'outline'}
            onPress={() => setFontScale(1.5)}
            style={styles.choiceBtn}
          />
        </View>
      </View>

      <View style={styles.logoutWrapper}>
        <AccessibleButton label="Sign Out" variant="danger" onPress={logout} />
      </View>
    </ScrollView>
  );
};

export const MainTabs: React.FC = () => {
  const { theme } = useAccessibility();

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.textPrimary,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: theme.accentPrimary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: { fontSize: 13, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="RecordingsTab"
        component={RecordingsListScreen}
        options={{
          title: 'My Recordings',
          tabBarLabel: 'Recordings',
        }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchScreen}
        options={{
          title: 'Search Notes',
          tabBarLabel: 'Search',
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          title: 'Settings & Accessibility',
          tabBarLabel: 'Settings',
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  settingsContainer: {
    flex: 1,
    padding: 16,
  },
  section: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  optionLabel: {
    marginTop: 12,
    marginBottom: 8,
  },
  btnGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  choiceBtn: {
    flex: 1,
    paddingHorizontal: 4,
  },
  logoutWrapper: {
    marginTop: 12,
    marginBottom: 40,
  },
});
