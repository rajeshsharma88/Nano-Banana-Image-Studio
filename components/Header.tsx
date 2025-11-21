import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight flex items-center justify-center">
        <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 text-transparent bg-clip-text">
          Nano Banana
        </span>
        <span role="img" aria-label="Banana emoji" className="mx-2 text-4xl sm:text-5xl lg:text-6xl">🍌</span>
        <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 text-transparent bg-clip-text">
          Image Studio
        </span>
      </h1>
      <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-400">
        Generate new worlds or transform your own photos with the power of Gemini. Explore over 50 editing tools to bring your creative vision to life.
      </p>
    </header>
  );
};