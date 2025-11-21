import React, { useMemo } from 'react';
import { Tool, ToolCategory, TextInputDef } from '../types';
import { ALL_TOOLS } from '../constants';

interface EditingToolsProps {
  onSelectTool: (tool: Tool) => void;
  onToolInputChange: (toolId: string, inputId: string, value: string) => void;
  toolInputValues: Record<string, Record<string, string>>;
  selectedTools: Tool[];
  isDisabled: boolean;
  activeCompositionToolId: string | null;
}

interface ToolButtonProps {
    tool: Tool;
    onSelectTool: (tool: Tool) => void;
    onInputChange: (toolId: string, inputId: string, value: string) => void;
    inputValues: Record<string, string>;
    isDisabled: boolean;
    isActive: boolean;
    hasConflict: boolean;
}

const ToolInput: React.FC<{
  toolId: string;
  inputDef: TextInputDef;
  value: string;
  onChange: (toolId: string, inputId: string, value: string) => void;
  isDisabled: boolean;
}> = ({ toolId, inputDef, value, onChange, isDisabled }) => {
  const inputId = `${toolId}-${inputDef.id}`;
  
  return (
    <div key={inputDef.id}>
      <label htmlFor={inputId} className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
        {inputDef.label}
      </label>
      <input
        id={inputId}
        list={inputDef.type === 'combobox' ? `${inputId}-datalist` : undefined}
        type="text"
        value={value}
        onChange={(e) => onChange(toolId, inputDef.id, e.target.value)}
        placeholder={inputDef.placeholder}
        aria-label={inputDef.label}
        disabled={isDisabled}
        onClick={(e) => e.stopPropagation()}
        className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md text-sm text-gray-900 dark:text-gray-300 placeholder-gray-500 focus:ring-1 focus:ring-pink-500 focus:border-pink-500"
      />
      {inputDef.type === 'combobox' && inputDef.options && (
        <datalist id={`${inputId}-datalist`}>
          {inputDef.options.map((opt) => (
            <option key={opt} value={opt} />
          ))}
        </datalist>
      )}
    </div>
  );
};


const ToolButton: React.FC<ToolButtonProps> = ({ tool, onSelectTool, onInputChange, inputValues, isDisabled, isActive, hasConflict }) => {
    const handleClick = () => {
        if (!isDisabled) {
            onSelectTool(tool);
        }
    };

    const activeClasses = isActive ? 'ring-2 ring-purple-500 bg-purple-100 dark:bg-purple-900/50' : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600';

    return (
        <div className="flex flex-col gap-2">
            <button
                onClick={handleClick}
                disabled={isDisabled}
                title={tool.description}
                className={`w-full text-left p-3 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-pink-500 ${activeClasses} ${hasConflict && !isActive ? 'opacity-80' : ''}`}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-xl">{tool.emoji}</span>
                        <span className="font-medium text-gray-800 dark:text-gray-200">{tool.name}</span>
                    </div>
                    {hasConflict && (
                         <span 
                            className={`text-base transition-opacity ${isActive ? 'text-yellow-500 opacity-100' : 'text-yellow-600 opacity-60'}`}
                            title="This tool may conflict with another selected tool"
                        >
                            ⚠️
                        </span>
                    )}
                </div>
            </button>
            {tool.inputs && isActive && (
                <div className="flex flex-col gap-2 p-2 bg-gray-50 dark:bg-gray-900/40 rounded-md border border-gray-200 dark:border-gray-600">
                    {tool.inputs.map(inputDef => (
                        <ToolInput
                            key={inputDef.id}
                            toolId={tool.id}
                            inputDef={inputDef}
                            value={inputValues[inputDef.id] || ''}
                            onChange={onInputChange}
                            isDisabled={isDisabled}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};


export const EditingTools: React.FC<EditingToolsProps> = ({ 
    onSelectTool, 
    onToolInputChange, 
    toolInputValues, 
    selectedTools,
    isDisabled, 
    activeCompositionToolId 
}) => {
  const categorizedTools = useMemo(() => {
    const categoryOrder: ToolCategory[] = [
      'Composition & Framing',
      'People & Characters',
      'Objects & Scene',
      'Style & Transformation',
      'Text & Logos',
      'Design & Mockups',
      'Real World & AR',
      'Advanced Composition',
    ];

    const allCategorized = ALL_TOOLS.reduce((acc, tool) => {
      if (!acc[tool.category]) {
        acc[tool.category] = [];
      }
      acc[tool.category].push(tool);
      return acc;
    }, {} as Record<ToolCategory, Tool[]>);

    const ordered = {} as Record<ToolCategory, Tool[]>;
    for (const category of categoryOrder) {
        if(allCategorized[category]) {
            ordered[category] = allCategorized[category];
        }
    }
    return ordered;

  }, []);

  const categories = Object.keys(categorizedTools) as ToolCategory[];
  const selectedToolIds = useMemo(() => selectedTools.map(t => t.id), [selectedTools]);
  const isSpecialToolActive = useMemo(() => selectedTools.some(t => t.isSceneComposer || t.isAdvancedMixer || t.isConceptGenerator), [selectedTools]);

  return (
    <div className={`p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg`}>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">Editing Toolkit</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">Select one or more tools to combine effects.</p>
        <div className="space-y-6">
            {categories.map(category => (
                <div key={category}>
                    <h3 className="text-lg font-semibold text-purple-600 dark:text-purple-300 mb-3">{category}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                        {categorizedTools[category].map(tool => {
                            const isCompositionTool = tool.category === 'Composition & Framing';
                            const isSpecialTool = tool.isConceptGenerator || tool.isSceneComposer || tool.isAdvancedMixer;
                            
                            const generalDisabled = !isSpecialTool && isDisabled;
                            
                            const toolIsDisabled = generalDisabled ||
                                (isCompositionTool && selectedToolIds.length > 0) ||
                                (!isCompositionTool && !!activeCompositionToolId) ||
                                (!isSpecialTool && isSpecialToolActive);

                            const isActive = activeCompositionToolId === tool.id || selectedTools.some(t => t.id === tool.id);

                            const hasConflict = useMemo(() => {
                                if (selectedToolIds.length === 0) return false;
                                const thisToolConflicts = tool.conflictsWith?.some(id => selectedToolIds.includes(id)) ?? false;
                                const selectedToolsConflict = selectedTools.some(selected => selected.conflictsWith?.includes(tool.id) ?? false);
                                return thisToolConflicts || selectedToolsConflict;
                            }, [tool.conflictsWith, selectedToolIds, selectedTools, tool.id]);


                            return (
                                <ToolButton 
                                    key={tool.id} 
                                    tool={tool} 
                                    onSelectTool={onSelectTool} 
                                    onInputChange={onToolInputChange}
                                    inputValues={toolInputValues[tool.id] || {}}
                                    isDisabled={toolIsDisabled}
                                    isActive={isActive}
                                    hasConflict={hasConflict}
                                />
                            )
                        })}
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};
