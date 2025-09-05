import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../store';

// Helper function to check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  systemTheme: 'light' | 'dark';
}

// Get theme from localStorage or use system preference
const getInitialTheme = (): Theme => {
  if (isBrowser) {
    const storedTheme = localStorage.getItem('theme') as Theme | null;
    return storedTheme || 'system';
  }
  return 'system';
};

const getSystemTheme = (): 'light' | 'dark' => {
  return isBrowser && window.matchMedia('(prefers-color-scheme: dark)').matches 
    ? 'dark' 
    : 'light';
};

const initialState: ThemeState = {
  theme: getInitialTheme(),
  systemTheme: getSystemTheme(),
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
      
      // Save to localStorage
      if (isBrowser) {
        localStorage.setItem('theme', action.payload);
      }
      
      // Apply the theme
      if (isBrowser) {
        const root = window.document.documentElement;
        const isDark = action.payload === 'dark' || 
                      (action.payload === 'system' && state.systemTheme === 'dark');
        
        // Remove any existing theme classes
        root.classList.remove('light', 'dark');
        
        // Add the appropriate theme class
        root.classList.add(isDark ? 'dark' : 'light');
        
        // Update data-theme attribute for CSS variables if needed
        root.setAttribute('data-theme', isDark ? 'dark' : 'light');
      }
    },
    
    // Update system theme preference
    updateSystemTheme: (state) => {
      if (!isBrowser) return;
      
      const newSystemTheme = getSystemTheme();
      if (state.systemTheme !== newSystemTheme) {
        state.systemTheme = newSystemTheme;
        
        // If we're using system theme, update the UI
        if (state.theme === 'system') {
          const root = window.document.documentElement;
          const isDark = newSystemTheme === 'dark';
          
          // Remove any existing theme classes
          root.classList.remove('light', 'dark');
          
          // Add the appropriate theme class
          root.classList.add(isDark ? 'dark' : 'light');
          
          // Update data-theme attribute for CSS variables if needed
          root.setAttribute('data-theme', isDark ? 'dark' : 'light');
        }
      }
    },
    
    // Initialize theme
    initializeTheme: (state) => {
      if (!isBrowser) return;
      
      // Get theme from localStorage or use system preference
      const storedTheme = localStorage.getItem('theme') as Theme | null;
      if (storedTheme) {
        state.theme = storedTheme;
      }
      
      // Set initial system theme
      state.systemTheme = getSystemTheme();
      
      // Apply the theme
      const root = window.document.documentElement;
      const isDark = state.theme === 'dark' || 
                    (state.theme === 'system' && state.systemTheme === 'dark');
      
      // Remove any existing theme classes
      root.classList.remove('light', 'dark');
      
      // Add the appropriate theme class
      root.classList.add(isDark ? 'dark' : 'light');
      
      // Add data-theme attribute for CSS variables if needed
      root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    },
  },
});

export const { setTheme, updateSystemTheme, initializeTheme } = themeSlice.actions;
export default themeSlice.reducer;

// Selectors
export const selectTheme = (state: RootState) => state.theme.theme;
export const selectSystemTheme = (state: RootState) => state.theme.systemTheme;
export const selectIsDarkMode = (state: RootState) => {
  const { theme, systemTheme } = state.theme;
  return theme === 'dark' || (theme === 'system' && systemTheme === 'dark');
};

// RootState is imported from store
