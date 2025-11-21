import React, { useState, useRef, useCallback, useEffect } from 'react';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { ImageFile } from '../types';
import { generateDiffOverlay } from '../services/geminiService';
import { GeneratedPromptControls } from './GeneratedPromptControls';

interface ImageDisplayProps {
  originalImage: ImageFile | null;
  generatedImages: string[];
  isLoading: boolean;
  error: string | null;
  activeToolId?: string | null;
  selectedCells?: string[];
  onCompositionChange?: (position: string) => void;
  onRecompose?: () => void;
  onOpenLightbox?: () => void;
  loadingMessage?: string;
  lastGeneratedPrompt: string | null;
  onRegenerate: (newPrompt: string) => void;
  onSelectForEditing: (imageDataUrl: string) => void;
}

interface GridProps {
    onCellClick: (position: string) => void;
    selectedCells: string[];
}

type ComparisonMode = 'slider' | 'onion' | 'side-by-side' | 'diff';

const dataUrlToImageFile = (dataUrl: string): ImageFile | null => {
    const match = dataUrl.match(/^data:(image\/\w+);base64,(.*)$/);
    if (!match) return null;
    return {
        mimeType: match[1],
        data: match[2],
        previewUrl: dataUrl,
    };
};

const RuleOfThirdsGrid: React.FC<GridProps> = ({ onCellClick, selectedCells }) => {
    const positions = [
        'top left', 'top center', 'top right',
        'middle left', 'center', 'middle right',
        'bottom left', 'bottom center', 'bottom right'
    ];

    return (
        <div className="absolute inset-0 z-20 grid grid-cols-3 grid-rows-3" aria-hidden="true">
            {positions.map((pos, index) => (
                <button
                    key={index}
                    onClick={() => onCellClick(pos)}
                    className={`border border-white/40 transition-colors duration-200 focus:outline-none ${selectedCells.includes(pos) ? 'bg-purple-500/60' : 'hover:bg-purple-500/50 focus:bg-purple-500/60'}`}
                    aria-label={`Select ${pos} area`}
                />
            ))}
        </div>
    );
};

const GoldenRatioGrid: React.FC<GridProps> = ({ onCellClick, selectedCells }) => {
    const positions = [
        'top left', 'top center', 'top right',
        'middle left', 'center', 'middle right',
        'bottom left', 'bottom center', 'bottom right'
    ];
    const side = '38.19%';
    const middle = '23.62%';

    return (
        <div
            className="absolute inset-0 z-20 grid"
            style={{
                gridTemplateRows: `${side} ${middle} ${side}`,
                gridTemplateColumns: `${side} ${middle} ${side}`,
            }}
            aria-hidden="true"
        >
            {positions.map((pos, index) => (
                <button
                    key={index}
                    onClick={() => onCellClick(pos)}
                    className={`border border-white/40 transition-colors duration-200 focus:outline-none ${selectedCells.includes(pos) ? 'bg-purple-500/60' : 'hover:bg-purple-500/50 focus:bg-purple-500/60'}`}
                    aria-label={`Select ${pos} area based on golden ratio`}
                />
            ))}
        </div>
    );
};

const ImageCompareSlider: React.FC<{ original: string; generated: string }> = ({ original, generated }) => {
  const [sliderPos, setSliderPos] = useState(50);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMove = useCallback((clientX: number) => {
    if (!isDragging.current || !imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPos(percent);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
  };
  
  const handleTouchStart = () => {
    isDragging.current = true;
  };
  
  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    handleMove(e.clientX);
  }, [handleMove]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    handleMove(e.touches[0].clientX);
  }, [handleMove]);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp, handleTouchMove]);

  return (
    <div ref={imageContainerRef} className="relative w-full h-full select-none cursor-ew-resize" onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
      <img src={generated} alt="Generated" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
      <div
        className="absolute inset-0 w-full h-full object-cover overflow-hidden pointer-events-none"
        style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
      >
        <img src={original} alt="Original" className="w-full h-full object-cover" />
      </div>
      <div
        className="absolute top-0 bottom-0 w-1.5 bg-white/80 backdrop-blur-sm cursor-ew-resize"
        style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -left-4 bg-white w-10 h-10 rounded-full shadow-xl grid place-items-center">
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 17l-4-4 4-4m2 8l4-4-4-4"></path></svg>
        </div>
      </div>
    </div>
  );
};

const OnionSkinComparator: React.FC<{ original: string; generated: string; opacity: number; }> = ({ original, generated, opacity }) => {
    return (
        <div className="relative w-full h-full">
            <img src={original} alt="Original" className="absolute inset-0 w-full h-full object-cover" />
            <img
                src={generated}
                alt="Generated"
                className="absolute inset-0 w-full h-full object-cover"
                style={{ opacity: opacity / 100, transition: 'opacity 0.1s ease-in-out' }}
            />
        </div>
    );
};

const SideBySideComparator: React.FC<{ original: string; generated: string }> = ({ original, generated }) => {
    return (
        <div className="flex w-full h-full">
            <div className="w-1/2 h-full relative border-r border-gray-300 dark:border-gray-600">
                <img src={original} alt="Original" className="object-cover w-full h-full" />
                <span className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Original</span>
            </div>
            <div className="w-1/2 h-full relative">
                <img src={generated} alt="Generated" className="object-cover w-full h-full" />
                <span className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Generated</span>
            </div>
        </div>
    );
};

const DiffComparator: React.FC<{ generated: string; overlay: string | null; isLoading: boolean; error: string | null }> = ({ generated, overlay, isLoading, error }) => {
    return (
        <div className="relative w-full h-full">
            <img src={generated} alt="Generated" className="absolute inset-0 w-full h-full object-cover" />
            {isLoading && (
                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-20">
                    <SpinnerIcon className="w-10 h-10 text-white" />
                    <p className="mt-2 text-white text-sm">Generating difference map...</p>
                </div>
            )}
            {error && !isLoading && (
                 <div className="absolute inset-0 bg-red-900/80 flex flex-col items-center justify-center text-center p-4 z-20">
                    <p className="text-red-200 font-semibold">Overlay Failed</p>
                    <p className="text-red-300 text-xs mt-1">{error}</p>
                </div>
            )}
            {overlay && !isLoading && (
                <img 
                    src={overlay} 
                    alt="Difference Overlay" 
                    className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none" 
                />
            )}
        </div>
    );
};

const ImagePanel: React.FC<{
    title: string;
    imageSrc: string | null;
    isLoading?: boolean;
    error?: string | null;
    children?: React.ReactNode;
    loadingMessage?: string;
    comparisonMode?: ComparisonMode;
    originalImageForCompare?: string | null;
    diffOverlay?: string | null;
    isDiffLoading?: boolean;
    diffError?: string | null;
    onClick?: () => void;
    showExpandIcon?: boolean;
    onionOpacity?: number;
}> = ({ title, imageSrc, isLoading = false, error = null, children, loadingMessage = 'Conjuring pixels...', comparisonMode = 'slider', originalImageForCompare = null, diffOverlay, isDiffLoading, diffError, onClick, showExpandIcon, onionOpacity = 50 }) => {
    const showComparator = !isLoading && !error && imageSrc && originalImageForCompare && title === 'Generated';
    const panelCursor = showExpandIcon ? 'cursor-pointer' : '';

    return (
        <div className="flex-1 min-w-0 flex flex-col">
            <h3 className="text-lg font-semibold text-center text-gray-700 dark:text-gray-300 mb-3">{title}</h3>
            <div 
                className={`flex-grow min-h-[400px] bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex items-center justify-center relative overflow-hidden group ${panelCursor}`}
                onClick={showExpandIcon ? onClick : undefined}
            >
                {isLoading && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center z-30">
                        <SpinnerIcon className="w-12 h-12 text-purple-400" />
                        <p className="mt-4 text-white dark:text-gray-200">{loadingMessage}</p>
                    </div>
                )}
                {error && !isLoading && (
                    <div className="absolute inset-0 bg-red-100 dark:bg-red-900 dark:bg-opacity-80 flex flex-col items-center justify-center text-center p-4 z-30">
                         <span className="text-3xl mb-2">😞</span>
                        <p className="text-red-800 dark:text-red-200 font-semibold">Generation Failed</p>
                        <p className="text-red-700 dark:text-red-300 text-sm mt-1">{error}</p>
                    </div>
                )}
                
                {showComparator ? (
                    <>
                        {comparisonMode === 'slider' && <ImageCompareSlider original={originalImageForCompare!} generated={imageSrc!} />}
                        {comparisonMode === 'onion' && <OnionSkinComparator original={originalImageForCompare!} generated={imageSrc!} opacity={onionOpacity} />}
                        {comparisonMode === 'side-by-side' && <SideBySideComparator original={originalImageForCompare!} generated={imageSrc!} />}
                        {comparisonMode === 'diff' && <DiffComparator generated={imageSrc!} overlay={diffOverlay || null} isLoading={!!isDiffLoading} error={diffError || null} />}
                    </>
                ) : imageSrc ? (
                    <img src={imageSrc} alt={title} className="object-cover w-full h-full" />
                ) : null }

                {!imageSrc && !isLoading && !error && (
                     <div className="text-center text-gray-500 p-8">
                        <span className="text-4xl">🖼️</span>
                        <p className="mt-2">{title === 'Original' ? 'Upload an image to start' : 'Your result will appear here'}</p>
                    </div>
                )}
                {children}

                {showExpandIcon && (
                    <div className="absolute top-3 right-3 bg-black/60 text-white rounded-full flex items-center justify-center w-9 h-9 hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100 focus-within:opacity-100 z-20" title="Expand View">
                        <span className="text-xl" role="img" aria-label="Expand View">🔎</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export const ComparisonToolbar: React.FC<{
    currentMode: ComparisonMode;
    setMode: (mode: ComparisonMode) => void;
    className?: string;
}> = ({ currentMode, setMode, className = '' }) => {
    const modes: { id: ComparisonMode; label: string; icon: React.ReactNode }[] = [
        { id: 'slider', label: 'Slider', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg> },
        { id: 'onion', label: 'Onion Skin', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg> },
        { id: 'side-by-side', label: 'Side-by-Side', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" transform="rotate(90 12 12)"/></svg> },
        { id: 'diff', label: 'Highlight', icon: <span role="img" aria-label="Highlight differences">✨</span> },
    ];

    return (
        <div className={`flex justify-center items-center gap-2 p-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 ${className}`}>
            {modes.map(mode => (
                <button
                    key={mode.id}
                    onClick={() => setMode(mode.id)}
                    title={mode.label}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 ${
                        currentMode === mode.id 
                        ? 'bg-purple-600 text-white shadow' 
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                >
                    {mode.icon}
                    <span className="hidden sm:inline">{mode.label}</span>
                </button>
            ))}
        </div>
    );
};


export const ImageDisplay: React.FC<ImageDisplayProps> = ({ originalImage, generatedImages, isLoading, error, activeToolId, selectedCells = [], onCompositionChange, onRecompose, loadingMessage, onOpenLightbox, lastGeneratedPrompt, onRegenerate, onSelectForEditing }) => {
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>('slider');
  const [diffOverlay, setDiffOverlay] = useState<string | null>(null);
  const [isDiffLoading, setIsDiffLoading] = useState<boolean>(false);
  const [diffError, setDiffError] = useState<string | null>(null);
  const [onionOpacity, setOnionOpacity] = useState(50);
  
  const generatedImage = generatedImages.length > 0 ? generatedImages[0] : null;

  useEffect(() => {
    if (generatedImages.length > 0) {
        setComparisonMode('slider');
        setDiffOverlay(null);
        setDiffError(null);
    }
  }, [generatedImages]);

  const handleModeChange = useCallback(async (mode: ComparisonMode) => {
    setComparisonMode(mode);
    if (mode === 'diff' && !diffOverlay && !isDiffLoading && originalImage && generatedImage) {
        setIsDiffLoading(true);
        setDiffError(null);
        try {
            const generatedImageFile = dataUrlToImageFile(generatedImage);
            if (!generatedImageFile) {
                throw new Error("Could not parse generated image data.");
            }
            const overlay = await generateDiffOverlay(originalImage, generatedImageFile);
            if (overlay) {
                setDiffOverlay(overlay);
            } else {
                throw new Error("The model could not generate a difference overlay.");
            }
        } catch (e) {
            console.error(e);
            setDiffError(e instanceof Error ? e.message : "An unknown error occurred.");
        } finally {
            setIsDiffLoading(false);
        }
    }
  }, [diffOverlay, isDiffLoading, originalImage, generatedImage]);

  const renderContent = () => {
      if (generatedImages.length > 1) {
          // Multi-image grid view
          return (
            <div className="grid grid-cols-2 gap-4">
              {generatedImages.map((imgSrc, index) => (
                <div key={index} className="relative group bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden aspect-square">
                   <img src={imgSrc} alt={`Generated variation ${index + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                            onClick={() => onSelectForEditing(imgSrc)}
                            className="bg-pink-600 text-white py-1 px-3 rounded-lg text-xs font-medium hover:bg-pink-700 transition-all shadow-lg"
                        >
                            Edit 🎨
                        </button>
                        <a
                            href={imgSrc}
                            download={`generated-image-${index + 1}.png`}
                            className="bg-purple-600 text-white py-1 px-3 rounded-lg text-xs font-medium hover:bg-purple-700 transition-all shadow-lg"
                        >
                            Download
                        </a>
                    </div>
                </div>
              ))}
            </div>
          );
      }

      // Single image or original image view
      return (
        <div className="flex flex-col sm:flex-row gap-6 h-full">
            {originalImage && (
                <ImagePanel title="Original" imageSrc={originalImage.previewUrl} >
                    {activeToolId === 'rule-of-thirds' && onCompositionChange && (
                        <RuleOfThirdsGrid onCellClick={onCompositionChange} selectedCells={selectedCells} />
                    )}
                    {activeToolId === 'golden-ratio' && onCompositionChange && (
                        <GoldenRatioGrid onCellClick={onCompositionChange} selectedCells={selectedCells} />
                    )}
                </ImagePanel>
            )}
            <ImagePanel 
                title="Generated" 
                imageSrc={generatedImage} 
                isLoading={isLoading} 
                error={error} 
                loadingMessage={loadingMessage}
                comparisonMode={comparisonMode}
                originalImageForCompare={originalImage?.previewUrl || null}
                diffOverlay={diffOverlay}
                isDiffLoading={isDiffLoading}
                diffError={diffError}
                onClick={onOpenLightbox}
                showExpandIcon={!!generatedImage && !isLoading && !error}
                onionOpacity={onionOpacity}
            >
                {generatedImage && !isLoading && (
                     <div className="absolute bottom-4 right-4 flex gap-2 z-20">
                        <button
                            onClick={() => onSelectForEditing(generatedImage)}
                            className="bg-pink-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-pink-700 transition-colors shadow-lg"
                            title="Use this image as the new base for further edits"
                        >
                            Edit 🎨
                        </button>
                        <a
                            href={generatedImage}
                            download="generated-image.png"
                            className="bg-purple-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors shadow-lg"
                        >
                            Download
                        </a>
                    </div>
                )}
            </ImagePanel>
        </div>
      );
  };

  return (
    <div className="flex flex-col gap-4 h-full">
       <div className="flex-grow min-h-0">
         {renderContent()}
       </div>

       {originalImage && generatedImage && !isLoading && !error && (
           <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                <ComparisonToolbar currentMode={comparisonMode} setMode={handleModeChange} />
                {comparisonMode === 'onion' && (
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                        <label htmlFor="onion-opacity-main" className="text-sm font-medium text-gray-600 dark:text-gray-300">Opacity</label>
                        <input
                            id="onion-opacity-main"
                            type="range"
                            min="0"
                            max="100"
                            value={onionOpacity}
                            onChange={(e) => setOnionOpacity(Number(e.target.value))}
                            className="w-32 accent-purple-500"
                            aria-label="Onion skin opacity"
                        />
                    </div>
                )}
            </div>
       )}

       {lastGeneratedPrompt && !isLoading && (
           <GeneratedPromptControls
             lastGeneratedPrompt={lastGeneratedPrompt}
             onRegenerate={onRegenerate}
             isLoading={isLoading}
           />
       )}

       {originalImage && (activeToolId === 'rule-of-thirds' || activeToolId === 'golden-ratio') && onRecompose && (
        <div>
            <button
                onClick={onRecompose}
                disabled={selectedCells.length === 0 || isLoading}
                className="w-full mt-2 inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-pink-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
            >
                Recompose Image 🧠
            </button>
        </div>
      )}
    </div>
  );
};