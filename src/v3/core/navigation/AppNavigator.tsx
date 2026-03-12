import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { RootTabParamList } from './types';
import DashboardScreen from '../../features/dashboard/screens/DashboardScreen';
import SpendingScreen from '../../features/spending/screens/SpendingScreen';
import WealthScreen from '../../features/wealth/screens/WealthScreen';
import HealthScoreScreen from '../../features/health/screens/HealthScoreScreen';
import MoreScreen from '../../features/more/screens/MoreScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

const iconMap: Record<keyof RootTabParamList, string> = {
  Home: 'home',
  Spending: 'wallet',
  Wealth: 'trending-up',
  Health: 'heart-pulse',
  More: 'dots-horizontal',
};

function getTabIcon(routeName: keyof RootTabParamList, color: string, size: number) {
  return <MaterialCommunityIcons name={iconMap[routeName]} size={size} color={color} />;
}

export function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#00BFA5',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarItemStyle: {
          paddingBottom: 4,
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          height: 60,
          elevation: 0,
          shadowOpacity: 0,
          borderTopWidth: 0,
        },
        tabBarIcon: ({ color, size }) =>
          getTabIcon(route.name as keyof RootTabParamList, color, size),
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Spending" component={SpendingScreen} />
      <Tab.Screen name="Wealth" component={WealthScreen} />
      <Tab.Screen name="Health" component={HealthScoreScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}
