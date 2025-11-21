import React, { useState, useEffect } from 'react';

interface GeneratedPromptControlsProps {
  lastGeneratedPrompt: string;
  onRegenerate: (newPrompt: string) => void;
  isLoading: boolean;
}

export const GeneratedPromptControls: React.FC<GeneratedPromptControlsProps> = ({ lastGeneratedPrompt, onRegenerate, isLoading }) => {
  const [editablePrompt, setEditablePrompt] = useState(lastGeneratedPrompt);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setEditablePrompt(lastGeneratedPrompt);
  }, [lastGeneratedPrompt]);

  const handleCopy = () => {
    navigator.clipboard.writeText(editablePrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isChanged = editablePrompt !== lastGeneratedPrompt;

  return (
    <div className="mt-4 p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Final Prompt</h3>
      <div className="relative">
        <textarea
          value={editablePrompt}
          onChange={(e) => setEditablePrompt(e.target.value)}
          disabled={isLoading}
          className="w-full p-3 pr-24 bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200 text-gray-900 dark:text-gray-200 placeholder-gray-500 text-sm"
          rows={4}
          aria-label="Final generated prompt"
        />
        <div className="absolute top-2 right-2 flex flex-col gap-2">
            <button
                onClick={handleCopy}
                disabled={isLoading}
                className="px-3 py-1.5 text-xs font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-purple-500 disabled:opacity-50 transition-colors"
                title="Copy prompt to clipboard"
            >
                {copied ? 'Copied! ✅' : 'Copy 📋'}
            </button>
        </div>
      </div>
      <button
        onClick={() => onRegenerate(editablePrompt)}
        disabled={!isChanged || isLoading}
        className="mt-3 w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Regenerating...' : 'Update & Regenerate 🔄'}
      </button>
    </div>
  );
};
