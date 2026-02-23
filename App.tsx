/**
 * Daily Expense Tracker App
 * 
 * Purpose: Simple, offline-first expense tracking application
 * 
 * Architecture:
 * - React Native CLI (TypeScript)
 * - Zustand for state management
 * - AsyncStorage for local persistence
 * - React Navigation for screens
 * - Notifee for local push notifications
 * 
 * Features:
 * - Add/edit/delete expenses
 * - Monthly summary reports
 * - Daily reminder notifications (optional)
 * - Offline-first (no backend, no login)
 * - Privacy-focused (no analytics, no tracking)
 */

import React, { useEffect, useCallback, useState } from 'react';
// Navigation and UI imports
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import HomeScreen from './src/screens/HomeScreen';
import AddExpenseScreen from './src/screens/AddExpenseScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import RecurringExpensesScreen from './src/screens/RecurringExpensesScreen';
import RecurringExpenseEditorScreen from './src/screens/RecurringExpenseEditorScreen';
import BudgetsScreen from './src/screens/BudgetsScreen';
import SummaryScreen from './src/screens/SummaryScreen';
import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HeaderSettingsButton from './src/screens/HeaderSettingsButton';
import { useExpenseStore } from './src/store/expenseStore';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { notificationService } from './src/services/notificationService';

// Define navigation stack parameter types for type safety
import { Expense } from './src/types/expense';

export type RootStackParamList = {
  Home: undefined;
  AddExpense: { expense?: Expense };
  Settings: undefined;
  Summary: undefined;
  Budgets: undefined;
  RecurringExpenses: undefined;
  RecurringExpenseEditor: { recurring?: import('./src/types/expense').RecurringExpense };
};

// Create a typed stack navigator
const Stack = createNativeStackNavigator<RootStackParamList>();

// Styles for header button
const styles = StyleSheet.create({
  headerButton: { marginRight: 16 },
  headerButtonText: { color: '#007AFF', fontWeight: 'bold' },
  headerIconText: { color: '#007AFF', fontWeight: 'bold', fontSize: 18 },
});


// Header button component to navigate to AddExpense screen
const HeaderAddButton = React.memo(
  ({ navigation }: { navigation: import('@react-navigation/native').NavigationProp<RootStackParamList> }) => {
    const handlePress = useCallback(() => {
      navigation.navigate('AddExpense', {});
    }, [navigation]);
    return (
      <TouchableOpacity onPress={handlePress} style={styles.headerButton}>
        <Text style={styles.headerButtonText}>+ Add</Text>
      </TouchableOpacity>
    );
  }
);

// Header button for summary
const HeaderSummaryButton = React.memo(
  ({ navigation }: { navigation: import('@react-navigation/native').NavigationProp<RootStackParamList> }) => {
    const handlePress = useCallback(() => {
      navigation.navigate('Summary');
    }, [navigation]);
    return (
      <TouchableOpacity onPress={handlePress} style={styles.headerButton}>
        <Text style={styles.headerIconText}>📊</Text>
      </TouchableOpacity>
    );
  }
);

// Main navigator for the app
function AppNavigator() {
  // Load persisted data from AsyncStorage on app start
  const loadExpenses = useExpenseStore((state) => state.loadExpenses);
  const reminderEnabled = useExpenseStore((state) => state.reminderEnabled);
  const reminderTime = useExpenseStore((state) => state.reminderTime);

  // Initialize: Load expenses and settings from AsyncStorage
  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  /**
   * Reschedule daily reminder on app restart
   * Ensures notification persists across app restarts and device reboots
   * Only schedules if reminder was previously enabled by user
   */
  useEffect(() => {
    if (reminderEnabled) {
      notificationService.scheduleDailyReminder(reminderTime.hour, reminderTime.minute);
    }
  }, [reminderEnabled, reminderTime]);

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={({ navigation }: { navigation: import('@react-navigation/native').NavigationProp<RootStackParamList> }) => ({
          headerRight: () => <HeaderAddButton navigation={navigation} />,
          headerLeft: () => <HeaderSettingsButton navigation={navigation} />,
          title: 'Expenses',
        })}
      />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ title: 'Add Expense' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen
        name="Budgets"
        component={BudgetsScreen}
        options={{ title: 'Budgets' }}
      />
      <Stack.Screen
        name="RecurringExpenses"
        component={RecurringExpensesScreen}
        options={{ title: 'Recurring' }}
      />
      <Stack.Screen
        name="RecurringExpenseEditor"
        component={RecurringExpenseEditorScreen}
        options={{ title: 'Edit Recurring' }}
      />
      <Stack.Screen
        name="Summary"
        component={SummaryScreen}
        options={({ navigation }: { navigation: import('@react-navigation/native').NavigationProp<RootStackParamList> }) => ({
          headerRight: () => <HeaderSummaryButton navigation={navigation} />,
          title: 'Summary',
        })}
      />
    </Stack.Navigator>
  );
}

// App entry point: wraps navigation and state providers
export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
        // Show splash for 2 seconds
        setTimeout(() => {
          setShowOnboarding(hasSeenOnboarding !== 'true');
          setIsLoading(false);
        }, 2000);
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        setIsLoading(false);
      }
    };

    checkOnboarding();
  }, []);

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
  };

  if (isLoading) {
    return <SplashScreen />;
  }

  if (showOnboarding) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}
