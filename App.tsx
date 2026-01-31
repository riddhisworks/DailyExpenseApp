/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */


import React, { useEffect, useCallback } from 'react';
// Navigation and UI imports
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from './src/screens/HomeScreen';
import AddExpenseScreen from './src/screens/AddExpenseScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SummaryScreen from './src/screens/SummaryScreen';
import HeaderSettingsButton from './src/screens/HeaderSettingsButton';
import { useExpenseStore } from './src/store/expenseStore';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

// Define navigation stack parameter types for type safety
import { Expense } from './src/types/expense';

export type RootStackParamList = {
  Home: undefined;
  AddExpense: { expense?: Expense };
  Settings: undefined;
  Summary: undefined;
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
  // Zustand store: load expenses from AsyncStorage on mount
  const loadExpenses = useExpenseStore((state) => state.loadExpenses);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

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
  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}
