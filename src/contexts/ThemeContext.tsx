import React, { createContext, useContext, useEffect, useState } from 'react';
import { ConfigProvider, theme } from 'antd';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  themeMode: ThemeMode;
  toggleTheme: () => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const savedTheme = localStorage.getItem('theme-mode');
    return (savedTheme as ThemeMode) || 'light';
  });

  const toggleTheme = () => {
    const newTheme = themeMode === 'light' ? 'dark' : 'light';
    setThemeMode(newTheme);
    localStorage.setItem('theme-mode', newTheme);
  };

  const isDark = themeMode === 'dark';

  // Apply theme to document body for global styles
  useEffect(() => {
    document.body.className = isDark ? 'dark-theme' : 'light-theme';
    document.body.setAttribute('data-theme', themeMode);
  }, [isDark, themeMode]);

  const antdTheme = {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: '#1890ff',
      borderRadius: 6,
      ...(isDark && {
        colorBgContainer: '#1f1f1f',
        colorBgElevated: '#262626',
        colorBgLayout: '#141414',
        colorText: '#ffffff',
        colorTextSecondary: '#bfbfbf',
        colorBorder: '#434343',
        colorBorderSecondary: '#303030',
      }),
    },
    components: {
      Layout: {
        bodyBg: isDark ? '#141414' : '#f0f2f5',
        headerBg: isDark ? '#001529' : '#ffffff',
        siderBg: isDark ? '#001529' : '#ffffff',
      },
      Menu: {
        darkItemBg: isDark ? '#001529' : undefined,
        darkSubMenuItemBg: isDark ? '#000c17' : undefined,
      },
      Card: {
        colorBgContainer: isDark ? '#1f1f1f' : '#ffffff',
      },
      Table: {
        colorBgContainer: isDark ? '#1f1f1f' : '#ffffff',
        headerBg: isDark ? '#262626' : '#fafafa',
      },
      Modal: {
        contentBg: isDark ? '#1f1f1f' : '#ffffff',
        headerBg: isDark ? '#1f1f1f' : '#ffffff',
      },
      Drawer: {
        colorBgElevated: isDark ? '#1f1f1f' : '#ffffff',
      },
    },
  };

  return (
    <ThemeContext.Provider value={{ themeMode, toggleTheme, isDark }}>
      <ConfigProvider theme={antdTheme}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};
