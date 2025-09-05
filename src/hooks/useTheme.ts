import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { 
  setTheme, 
  updateSystemTheme, 
  selectTheme, 
  selectIsDarkMode, 
  selectSystemTheme 
} from '../redux/slices/themeSlice';

const useTheme = () => {
  const dispatch = useAppDispatch();
  const currentTheme = useAppSelector(selectTheme);
  const isDarkMode = useAppSelector(selectIsDarkMode);
  const systemTheme = useAppSelector(selectSystemTheme);

  // Handle system theme changes
  const handleSystemThemeChange = useCallback((e: MediaQueryListEvent) => {
    dispatch(updateSystemTheme());
  }, [dispatch]);

  // Set up system theme change listener
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Initial check
    dispatch(updateSystemTheme());
    
    // Add event listener for system theme changes
    mediaQuery.addEventListener('change', handleSystemThemeChange);
    
    // Clean up
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, [dispatch, handleSystemThemeChange]);

  const setCurrentTheme = useCallback((theme: 'light' | 'dark' | 'system') => {
    dispatch(setTheme(theme));
  }, [dispatch]);

  // Get the effective theme (resolves 'system' to actual theme)
  const effectiveTheme = currentTheme === 'system' ? systemTheme : currentTheme;

  return {
    currentTheme,
    effectiveTheme,
    isDarkMode,
    setCurrentTheme,
  };
};

export default useTheme;
