import React, { useState } from 'react';
import { ImageFile, Tool, AspectRatio, AnalysisType, MixerImage, ImageRole } from '../types';
import { IMAGE_ROLES } from '../constants';
import { UploadIcon } from './icons/UploadIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { PromptStagingArea } from './PromptStagingArea';

interface ImageInputProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  onImageUpload: (file: File, type: 'base' | 'secondary' | 'scene', mixerId?: string) => void;
  onGenerate: () => void;
  onRandom: () => void;
  baseImage: ImageFile | null;
  secondaryImage: ImageFile | null;
  sceneImage: ImageFile | null;
  clearImage: (type: 'base' | 'secondary' | 'scene', mixerId?: string) => void;
  isLoading: boolean;
  isEditing: boolean;
  selectedTools: Tool[];
  onRemoveTool: (toolId: string) => void;
  onClearAll: () => void;
  useAiSynthesis: boolean;
  setUseAiSynthesis: (value: boolean) => void;
  numberOfImages: number;
  setNumberOfImages: (value: number) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (value: AspectRatio) => void;
  onImageAnalysis: (image: ImageFile, type: AnalysisType, source: string) => void;
  isAnalyzingFor: string | null;
  analysisType: AnalysisType | null;
  isSceneComposerActive: boolean;
  isAdvancedMixerActive: boolean;
  mixerImages: MixerImage[];
  onAddMixerSlot: () => void;
  onRemoveMixerSlot: (id: string) => void;
  onMixerRoleChange: (id: string, role: ImageRole) => void;
}

interface ImageUploaderProps {
    image: ImageFile | null;
    onImageUpload: (file: File) => void;
    clearImage: () => void;
    title: string;
    inputId: string;
    sourceType: string;
    onAnalyze: (image: ImageFile, type: AnalysisType, source: string) => void;
    isAnalyzing: boolean;
    currentAnalysisType: AnalysisType | null;
    onRemoveSlot?: () => void;
    role?: ImageRole;
    onRoleChange?: (role: ImageRole) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ 
    image, 
    onImageUpload, 
    clearImage, 
    title, 
    inputId, 
    sourceType,
    onAnalyze, 
    isAnalyzing, 
    currentAnalysisType,
    onRemoveSlot,
    role,
    onRoleChange
}) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            onImageUpload(e.dataTransfer.files[0]);
        }
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if(e.target.files && e.target.files.length > 0) {
            onImageUpload(e.target.files[0]);
        }
    };

    const analysisButtons: { type: AnalysisType; label: string; emoji: string }[] = [
        { type: 'style', label: 'Analyze Style', emoji: '🎨' },
        { type: 'scene', label: 'Describe Scene', emoji: '🏞️' },
        { type: 'subject', label: 'Isolate Subject', emoji: '👤' },
    ];

    return (
        <div className="flex flex-col gap-2 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 relative group">
            {onRemoveSlot && (
                <button
                    onClick={onRemoveSlot}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-transform transform scale-75 opacity-0 group-hover:opacity-100 z-10"
                    aria-label="Remove image slot"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
                    </svg>
                </button>
            )}
            {image ? (
                <>
                    <div className="relative">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{title}</p>
                        <img src={image.previewUrl} alt="Uploaded preview" className="w-full h-32 object-cover rounded-lg" />
                        <button
                            onClick={clearImage}
                            className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1.5 hover:bg-opacity-75 transition-opacity"
                            aria-label="Remove image"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                     <div className="flex justify-center gap-2">
                        {analysisButtons.map(({ type, label, emoji }) => (
                            <button
                                key={type}
                                onClick={() => image && onAnalyze(image, type, sourceType)}
                                disabled={isAnalyzing}
                                title={label}
                                className="flex-1 flex items-center justify-center gap-2 px-2 py-1 text-xs font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-pink-500 disabled:opacity-50 transition-colors border border-gray-300 dark:border-gray-600"
                            >
                                {isAnalyzing && currentAnalysisType === type ? <SpinnerIcon className="w-4 h-4" /> : <span>{emoji}</span>}
                            </button>
                        ))}
                    </div>
                </>
            ) : (
                <>
                    <label htmlFor={inputId} className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">{title}</label>
                    <div
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        className={`flex justify-center items-center w-full h-32 px-4 py-4 border-2 border-dashed rounded-lg transition-colors ${isDragging ? 'border-purple-400 bg-purple-50 dark:bg-gray-800' : 'border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500'}`}
                    >
                        <div className="space-y-1 text-center">
                            <UploadIcon className="mx-auto h-8 w-8 text-gray-400 dark:text-gray-500" />
                            <div className="flex text-xs text-gray-500 dark:text-gray-400">
                                <label htmlFor={inputId} className="relative cursor-pointer bg-transparent rounded-md font-medium text-purple-600 dark:text-purple-400 hover:text-purple-500 dark:hover:text-purple-300">
                                    <span>Upload</span>
                                    <input id={inputId} name={inputId} type="file" className="sr-only" onChange={handleFileChange} accept="image/*"/>
                                </label>
                                <p className="pl-1">or drag</p>
                            </div>
                        </div>
                    </div>
                </>
            )}
            {onRoleChange && role && (
                <select 
                    value={role} 
                    onChange={e => onRoleChange(e.target.value as ImageRole)}
                    className="w-full mt-1 pl-2 pr-8 py-1.5 text-xs border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-purple-500 focus:border-purple-500 rounded-md"
                >
                    {IMAGE_ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
            )}
        </div>
    );
}


export const ImageInput: React.FC<ImageInputProps> = ({ 
    prompt, setPrompt, onImageUpload, onGenerate, onRandom, 
    baseImage, secondaryImage, sceneImage, clearImage, 
    isLoading, isEditing, selectedTools, onRemoveTool, onClearAll,
    useAiSynthesis, setUseAiSynthesis, numberOfImages, setNumberOfImages,
    aspectRatio, setAspectRatio, onImageAnalysis, isAnalyzingFor,
    analysisType, isSceneComposerActive, isAdvancedMixerActive,
    mixerImages, onAddMixerSlot, onRemoveMixerSlot, onMixerRoleChange,
 }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (!prompt) return;
        navigator.clipboard.writeText(prompt);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleClear = () => {
        setPrompt('');
    };
    
    const baseAspectRatioOptions = [
        { value: '1:1', label: 'Square (1:1)' },
        { value: '9:16', label: 'Story (9:16)' },
        { value: '16:9', label: 'Widescreen (16:9)' },
        { value: '4:3', label: 'Landscape (4:3)' },
        { value: '3:4', label: 'Portrait (3:4)' },
    ];
    
    const aspectRatioOptions = baseImage 
        ? [{ value: 'Original', label: 'Original Ratio' }, ...baseAspectRatioOptions]
        : baseAspectRatioOptions;

    const getButtonText = () => {
        if (isLoading) return 'Generating...';
        const activeTool = selectedTools[0];
        if (activeTool?.isConceptGenerator) return 'Brainstorm Concepts 🧠';
        if (activeTool?.isSceneComposer) return 'Compose Scene 🎭';
        if (activeTool?.isAdvancedMixer) return 'Mix Images 🧪';
        if (baseImage) return 'Apply Edits 🎨';
        return 'Generate ✨';
    };

    const renderImageInputs = () => {
        if (isSceneComposerActive) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <ImageUploader 
                        image={baseImage} 
                        onImageUpload={(file) => onImageUpload(file, 'base')} 
                        clearImage={() => clearImage('base')}
                        title="1. Subject Image"
                        inputId="base-image-upload"
                        sourceType="base"
                        onAnalyze={onImageAnalysis}
                        isAnalyzing={isAnalyzingFor === 'base'}
                        currentAnalysisType={isAnalyzingFor === 'base' ? analysisType : null}
                    />
                    <ImageUploader 
                        image={secondaryImage} 
                        onImageUpload={(file) => onImageUpload(file, 'secondary')}
                        clearImage={() => clearImage('secondary')}
                        title="2. Pose Reference"
                        inputId="secondary-image-upload"
                        sourceType="secondary"
                        onAnalyze={onImageAnalysis}
                        isAnalyzing={isAnalyzingFor === 'secondary'}
                        currentAnalysisType={isAnalyzingFor === 'secondary' ? analysisType : null}
                    />
                     <ImageUploader 
                        image={sceneImage} 
                        onImageUpload={(file) => onImageUpload(file, 'scene')}
                        clearImage={() => clearImage('scene')}
                        title="3. Scene/Background"
                        inputId="scene-image-upload"
                        sourceType="scene"
                        onAnalyze={onImageAnalysis}
                        isAnalyzing={isAnalyzingFor === 'scene'}
                        currentAnalysisType={isAnalyzingFor === 'scene' ? analysisType : null}
                    />
                </div>
            );
        }

        if (isAdvancedMixerActive) {
            return (
                <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {mixerImages.map((m, index) => (
                             <ImageUploader 
                                key={m.id}
                                image={m.file} 
                                onImageUpload={(file) => onImageUpload(file, 'base', m.id)} 
                                clearImage={() => clearImage('base', m.id)}
                                title={`Image ${index + 1}`}
                                inputId={`mixer-image-upload-${m.id}`}
                                sourceType={m.id}
                                onAnalyze={onImageAnalysis}
                                isAnalyzing={isAnalyzingFor === m.id}
                                currentAnalysisType={isAnalyzingFor === m.id ? analysisType : null}
                                onRemoveSlot={() => onRemoveMixerSlot(m.id)}
                                role={m.role}
                                onRoleChange={(role) => onMixerRoleChange(m.id, role)}
                            />
                        ))}
                        {mixerImages.length < 7 && (
                            <button 
                                onClick={onAddMixerSlot}
                                className="flex flex-col justify-center items-center w-full h-full min-h-[180px] px-6 py-5 border-2 border-dashed rounded-lg transition-colors border-gray-300 hover:border-purple-400 dark:border-gray-600 dark:hover:border-purple-500 text-gray-500 hover:text-purple-500"
                                aria-label="Add new image slot"
                            >
                                <span className="text-3xl font-thin">+</span>
                                <span className="text-sm mt-1">Add Image</span>
                            </button>
                        )}
                    </div>
                </div>
            );
        }

        // Default view
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ImageUploader 
                    image={baseImage} 
                    onImageUpload={(file) => onImageUpload(file, 'base')} 
                    clearImage={() => clearImage('base')}
                    title="Base Image (for editing)"
                    inputId="base-image-upload"
                    sourceType="base"
                    onAnalyze={onImageAnalysis}
                    isAnalyzing={isAnalyzingFor === 'base'}
                    currentAnalysisType={isAnalyzingFor === 'base' ? analysisType : null}
                />
                <ImageUploader 
                    image={secondaryImage} 
                    onImageUpload={(file) => onImageUpload(file, 'secondary')}
                    clearImage={() => clearImage('secondary')}
                    title="Style/Secondary Image"
                    inputId="secondary-image-upload"
                    sourceType="secondary"
                    onAnalyze={onImageAnalysis}
                    isAnalyzing={isAnalyzingFor === 'secondary'}
                    currentAnalysisType={isAnalyzingFor === 'secondary' ? analysisType : null}
                />
            </div>
        );
    }

  return (
    <div className="p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg flex flex-col gap-6">
      <div className="relative group">
        <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={baseImage || isAdvancedMixerActive ? "Describe your desired outcome..." : "Describe the image you want to create..."}
            className="w-full p-3 pr-20 bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200 text-gray-900 dark:text-gray-200 placeholder-gray-500"
            rows={3}
            disabled={isLoading}
        />
        {prompt && (
            <div className="absolute top-2.5 right-2.5 flex items-center gap-2 opacity-50 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                    onClick={handleCopy}
                    title={copied ? 'Copied!' : 'Copy prompt'}
                    className="p-1.5 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                    {copied ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    )}
                </button>
                <button
                    onClick={handleClear}
                    title="Clear prompt"
                    className="p-1.5 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
        )}
      </div>
       <PromptStagingArea 
        selectedTools={selectedTools}
        onRemoveTool={onRemoveTool}
        onClearAll={onClearAll}
      />

      <div className={`grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 ${isSceneComposerActive || isAdvancedMixerActive ? 'hidden' : ''}`}>
          <h3 className="col-span-full text-sm font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-2">Generation Settings</h3>
          
          <div className="flex items-center justify-between">
            <label htmlFor="ai-synthesis-toggle" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              AI Prompt Optimization
            </label>
            <button
                id="ai-synthesis-toggle"
                role="switch"
                aria-checked={useAiSynthesis}
                onClick={() => setUseAiSynthesis(!useAiSynthesis)}
                className={`${
                    useAiSynthesis ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800`}
            >
                <span className="sr-only">Use AI Prompt Optimization</span>
                <span
                    aria-hidden="true"
                    className={`${
                        useAiSynthesis ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>
          
          <div className="flex items-center justify-between" title={baseImage ? "Multiple images available for text-to-image only" : ""}>
              <label htmlFor="number-of-images" className={`text-sm font-medium ${baseImage ? 'text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                  Number of Images
              </label>
              <select
                  id="number-of-images"
                  value={numberOfImages}
                  onChange={(e) => setNumberOfImages(Number(e.target.value))}
                  disabled={!!baseImage || isLoading}
                  className="block w-24 pl-3 pr-8 py-1 text-sm border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-purple-500 focus:border-purple-500 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                  <option>4</option>
              </select>
          </div>

          <div className="flex items-center justify-between md:col-start-1" title={baseImage ? "Change the aspect ratio of your image with AI outpainting" : "Select an aspect ratio for the generated image"}>
                <label htmlFor="aspect-ratio" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Aspect Ratio
                </label>
                <select
                    id="aspect-ratio"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                    disabled={isLoading}
                    className="block w-40 pl-3 pr-8 py-1 text-sm border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-purple-500 focus:border-purple-500 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {aspectRatioOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
            </div>
      </div>
       
        {renderImageInputs()}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => onGenerate()}
          disabled={isLoading || (!isEditing && !baseImage && !isAdvancedMixerActive && selectedTools.length === 0)}
          className="flex-1 inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-purple-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
        >
          {getButtonText()}
        </button>
        <button
          onClick={onRandom}
          disabled={isLoading}
          className="flex-1 sm:flex-grow-0 inline-flex items-center justify-center px-6 py-3 border border-gray-300 dark:border-gray-600 text-base font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-pink-500 disabled:opacity-50 transition-colors"
        >
          I'm Feeling Lucky 🎲
        </button>
      </div>
    </div>
  );
};
