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
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  HomeScreen,
  AddExpenseScreen,
  SettingsScreen,
  RecurringExpensesScreen,
  RecurringExpenseEditorScreen,
  BudgetsScreen,
  CategoriesScreen,
  DashboardScreen,
  SummaryScreen,
  SplashScreen,
  OnboardingScreen,
} from './src/screens';
import { useExpenseStore } from './src/store/expenseStore';
import { TouchableOpacity, Text, StyleSheet, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { notificationService } from './src/services/notificationService';
import { getTheme } from './src/ui/theme/theme';

// Define navigation stack parameter types for type safety
import { Expense } from './src/types/expense';

export type RootStackParamList = {
  MainTabs: undefined;
  Home: undefined;
  AddExpense: { expense?: Expense };
  Settings: undefined;
  Dashboard: undefined;
  Summary: undefined;
  Budgets: undefined;
  Categories: undefined;
  RecurringExpenses: undefined;
  RecurringExpenseEditor: { recurring?: import('./src/types/expense').RecurringExpense };
};

// Create a typed stack navigator
const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

// Styles for header button
const styles = StyleSheet.create({
  headerButton: { marginRight: 16 },
  headerButtonText: { color: '#5FB390', fontWeight: '700', fontFamily: 'SF Pro Display' },
  headerIconText: { color: '#5FB390', fontWeight: '700', fontFamily: 'SF Pro Display', fontSize: 18 },
});

const TabIconBase = React.memo(({ focused, monogram }: { focused: boolean; monogram: string }) => {
  return (
    <View style={[tabIconStyles.badge, focused && tabIconStyles.badgeActive]}>
      <Text style={[tabIconStyles.text, focused && tabIconStyles.textActive]}>{monogram}</Text>
    </View>
  );
});

const HomeTabIcon = React.memo(({ focused }: { focused: boolean }) => <TabIconBase focused={focused} monogram="H" />);
const InsightsTabIcon = React.memo(({ focused }: { focused: boolean }) => <TabIconBase focused={focused} monogram="I" />);
const BudgetsTabIcon = React.memo(({ focused }: { focused: boolean }) => <TabIconBase focused={focused} monogram="B" />);
const AccountsTabIcon = React.memo(({ focused }: { focused: boolean }) => <TabIconBase focused={focused} monogram="A" />);
const SettingsTabIcon = React.memo(({ focused }: { focused: boolean }) => <TabIconBase focused={focused} monogram="S" />);

const renderHomeTabIcon: BottomTabNavigationOptions['tabBarIcon'] = ({ focused }) => <HomeTabIcon focused={focused} />;
const renderInsightsTabIcon: BottomTabNavigationOptions['tabBarIcon'] = ({ focused }) => <InsightsTabIcon focused={focused} />;
const renderBudgetsTabIcon: BottomTabNavigationOptions['tabBarIcon'] = ({ focused }) => <BudgetsTabIcon focused={focused} />;
const renderAccountsTabIcon: BottomTabNavigationOptions['tabBarIcon'] = ({ focused }) => <AccountsTabIcon focused={focused} />;
const renderSettingsTabIcon: BottomTabNavigationOptions['tabBarIcon'] = ({ focused }) => <SettingsTabIcon focused={focused} />;

const tabIconStyles = StyleSheet.create({
  badge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DDF3EA',
    marginBottom: 2,
  },
  badgeActive: {
    backgroundColor: '#7BC4A4',
  },
  text: {
    color: '#6F6F6F',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'SF Pro Display',
  },
  textActive: {
    color: '#FFFFFF',
  },
});


// Header button component to navigate to AddExpense screen
const HeaderAddButton = React.memo(() => {
  const navigation = useNavigation<import('@react-navigation/native').NavigationProp<RootStackParamList>>();
  const handlePress = useCallback(() => {
    navigation.navigate('AddExpense', {});
  }, [navigation]);

  return (
    <TouchableOpacity onPress={handlePress} style={styles.headerButton}>
      <Text style={styles.headerButtonText}>+ Add</Text>
    </TouchableOpacity>
  );
});

// Header button for dashboard
const HeaderDashboardButton = React.memo(() => {
  const navigation = useNavigation<import('@react-navigation/native').NavigationProp<RootStackParamList>>();
  const handlePress = useCallback(() => {
    navigation.navigate('Dashboard');
  }, [navigation]);

  return (
    <TouchableOpacity onPress={handlePress} style={styles.headerButton}>
      <Text style={styles.headerIconText}>📊</Text>
    </TouchableOpacity>
  );
});

const renderHeaderAddButton = () => <HeaderAddButton />;
const renderHeaderDashboardButton = () => <HeaderDashboardButton />;

function MainTabs() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.card,
        },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: {
          fontFamily: 'SF Pro Display',
          fontWeight: '700',
          color: theme.colors.textPrimary,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.divider,
          borderTopWidth: 1,
          height: 54 + bottomInset,
          paddingTop: 6,
          paddingBottom: bottomInset,
        },
        tabBarLabelStyle: {
          fontFamily: 'SF Pro Display',
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarActiveTintColor: theme.colors.primaryDark,
        tabBarInactiveTintColor: theme.colors.textSecondary,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Spendary',
          tabBarLabel: 'Home',
          tabBarIcon: renderHomeTabIcon,
          headerRight: renderHeaderAddButton,
        }}
      />
      <Tab.Screen
        name="Summary"
        component={SummaryScreen}
        options={{
          title: 'Insights',
          tabBarLabel: 'Insights',
          tabBarIcon: renderInsightsTabIcon,
          headerRight: renderHeaderDashboardButton,
        }}
      />
      <Tab.Screen
        name="Budgets"
        component={BudgetsScreen}
        options={{
          title: 'Budgets',
          tabBarLabel: 'Budgets',
          tabBarIcon: renderBudgetsTabIcon,
        }}
      />
      <Tab.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{
          title: 'Accounts',
          tabBarLabel: 'Accounts',
          tabBarIcon: renderAccountsTabIcon,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          tabBarLabel: 'Settings',
          tabBarIcon: renderSettingsTabIcon,
        }}
      />
    </Tab.Navigator>
  );
}

// Main navigator for the app
function AppNavigator() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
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
    <Stack.Navigator
      screenOptions={{
        contentStyle: {
          backgroundColor: theme.colors.background,
        },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ title: 'Add Expense' }} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard' }} />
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
