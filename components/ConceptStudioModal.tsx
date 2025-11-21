import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Concept } from '../types';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { CloseIcon } from './icons/CloseIcon';

interface ConceptStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  concepts: Concept[];
  isLoading: boolean;
  onSelectConcept: (prompt: string) => void;
}

const ConceptCard: React.FC<{
  concept: Concept;
  onSelect: () => void;
  onPromptChange: (newPrompt: string) => void;
  onAddStyle: (style: string) => void;
}> = ({ concept, onSelect, onPromptChange, onAddStyle }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(concept.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col justify-between border border-gray-200 dark:border-gray-700">
      <div className="flex flex-col gap-4">
        <div className="relative">
          <textarea
            value={concept.prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            className="w-full p-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-md text-sm text-gray-800 dark:text-gray-200 focus:ring-1 focus:ring-pink-500 focus:border-pink-500"
            rows={6}
            aria-label="Editable concept prompt"
          />
           <button
                onClick={handleCopy}
                className="absolute top-2 right-2 px-2 py-1 text-xs font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 dark:focus:ring-offset-gray-800 focus:ring-purple-500 disabled:opacity-50 transition-colors"
                title="Copy prompt"
            >
                {copied ? 'Copied! ✅' : 'Copy 📋'}
            </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mr-2 self-center">Styles:</span>
          {concept.styles.map((style, i) => (
            <button 
              key={i} 
              onClick={() => onAddStyle(style)}
              className="px-2 py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-200 rounded-full text-xs hover:bg-purple-200 dark:hover:bg-purple-800/50 transition-colors"
              title={`Add style: ${style}`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>
      <button
        onClick={onSelect}
        className="w-full mt-4 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
      >
        Use this Prompt
      </button>
    </div>
  );
};

export const ConceptStudioModal: React.FC<ConceptStudioModalProps> = ({ isOpen, onClose, concepts, isLoading, onSelectConcept }) => {
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [editableConcepts, setEditableConcepts] = useState<Concept[]>([]);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
      setEditableConcepts(concepts);
    } else {
      setIsMounted(false);
    }
  }, [isOpen, concepts]);

  const handleClose = () => {
    setIsMounted(false);
    setTimeout(onClose, 300); // Wait for animation
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePromptChange = (index: number, newPrompt: string) => {
    setEditableConcepts(current => 
        current.map((c, i) => i === index ? { ...c, prompt: newPrompt } : c)
    );
  };
  
  const handleAddStyle = (index: number, style: string) => {
    setEditableConcepts(current => 
        current.map((c, i) => {
            if (i === index) {
                // Avoid adding duplicate styles and ensure there's a space
                const separator = c.prompt.endsWith(' ') ? '' : ' ';
                const newPrompt = c.prompt.includes(style) ? c.prompt : `${c.prompt}${separator}${style}`;
                return { ...c, prompt: newPrompt };
            }
            return c;
        })
    );
  };

  if (!isOpen) {
    return null;
  }

  const content = (
    <div
      className={`fixed inset-0 bg-gray-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isMounted ? 'opacity-100' : 'opacity-0'}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={modalRef}
        className={`bg-gray-50 dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col transition-transform duration-300 ease-out ${isMounted ? 'scale-100' : 'scale-95'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Choose & Edit a Concept</h2>
          <button onClick={handleClose} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white" aria-label="Close">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow p-6 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full">
              <SpinnerIcon className="w-12 h-12 text-purple-500" />
              <p className="mt-4 text-gray-600 dark:text-gray-400">AI is brainstorming creative concepts...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {editableConcepts.map((concept, index) => (
                <ConceptCard
                  key={index}
                  concept={concept}
                  onSelect={() => onSelectConcept(concept.prompt)}
                  onPromptChange={(newPrompt) => handlePromptChange(index, newPrompt)}
                  onAddStyle={(style) => handleAddStyle(index, style)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(content, document.body);
};
