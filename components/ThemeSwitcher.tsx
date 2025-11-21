import React from 'react';
import { useTheme } from '../context/ThemeContext';

const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const themes = [
    { name: 'light', icon: '☀️' },
    { name: 'dark', icon: '🌙' },
    { name: 'system', icon: '💻' },
  ];

  return (
    <div className="absolute top-0 right-0 z-10">
      <div className="flex items-center p-1 rounded-full bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-700">
        {themes.map((t) => (
          <button
            key={t.name}
            onClick={() => setTheme(t.name as any)}
            className={`flex items-center justify-center w-8 h-8 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-50 dark:focus:ring-offset-gray-900 ${
              theme === t.name
                ? 'bg-white shadow-sm dark:bg-gray-900'
                : 'hover:bg-gray-300 dark:hover:bg-gray-700'
            }`}
            aria-label={`Switch to ${t.name} theme`}
            title={`Switch to ${t.name} theme`}
          >
            <span className="text-base" aria-hidden="true">{t.icon}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThemeSwitcher;
