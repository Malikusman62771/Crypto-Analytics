import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('trading-theme');
    return savedTheme || 'dark';
  });

  const themeConfig = useMemo(() => ({
    dark: {
      '--background-primary': '#0b0e11',
      '--background-secondary': '#1a1d23',
      '--background-tertiary': '#23262d',
      '--border-primary': '#2b2f36',
      '--text-primary': '#ffffff',
      '--text-secondary': '#848e9c',
      '--text-tertiary': '#5e6670',
      '--accent-green': '#0ecb81',
      '--accent-red': '#f6465d',
      '--accent-blue': '#2196f3',
      '--accent-yellow': '#fcd535',
      '--chart-grid': '#2b2f36',
      '--chart-text': '#848e9c',
    },
    light: {
      '--background-primary': '#ffffff',
      '--background-secondary': '#f8f9fa',
      '--background-tertiary': '#e9ecef',
      '--border-primary': '#dee2e6',
      '--text-primary': '#212529',
      '--text-secondary': '#6c757d',
      '--text-tertiary': '#adb5bd',
      '--accent-green': '#0ecb81',
      '--accent-red': '#f6465d',
      '--accent-blue': '#2196f3',
      '--accent-yellow': '#fcd535',
      '--chart-grid': '#dee2e6',
      '--chart-text': '#6c757d',
    }
  }), []);

  useEffect(() => {
    const root = document.documentElement;
    const config = themeConfig[theme];
    
    Object.entries(config).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });

    localStorage.setItem('trading-theme', theme);
  }, [theme, themeConfig]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const value = {
    theme,
    toggleTheme,
    isDark: theme === 'dark'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
