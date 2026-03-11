import React, { createContext, useContext, type ReactNode } from 'react';
import { tokens } from './tokens';

type ThemeContextValue = typeof tokens;

const ThemeContext = createContext<ThemeContextValue>(tokens);

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  return <ThemeContext.Provider value={tokens}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
