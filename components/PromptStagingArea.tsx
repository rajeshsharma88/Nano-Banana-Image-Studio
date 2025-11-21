
import React from 'react';
import { Tool } from '../types';

interface PromptStagingAreaProps {
  selectedTools: Tool[];
  onRemoveTool: (toolId: string) => void;
  onClearAll: () => void;
}

export const PromptStagingArea: React.FC<PromptStagingAreaProps> = ({ selectedTools, onRemoveTool, onClearAll }) => {
  if (selectedTools.length === 0) {
    return null;
  }

  return (
    <div className="p-4 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider">Prompt Composition</h3>
        <button
          onClick={onClearAll}
          className="text-xs font-medium text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200"
        >
          Clear All
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {selectedTools.map((tool) => (
          <div
            key={tool.id}
            className="flex items-center gap-2 bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-200 rounded-full py-1 pl-3 pr-2 text-sm font-medium"
          >
            <span role="img" aria-label={tool.name}>{tool.emoji}</span>
            <span>{tool.name}</span>
            <button
              onClick={() => onRemoveTool(tool.id)}
              className="ml-1 bg-purple-200 dark:bg-purple-800/60 hover:bg-purple-300 dark:hover:bg-purple-700 rounded-full p-0.5"
              aria-label={`Remove ${tool.name}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
