import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from './core/theme/ThemeProvider';
import { AppNavigator } from './core/navigation/AppNavigator';

export default function V3App() {
  return (
    <ThemeProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </ThemeProvider>
  );
}
