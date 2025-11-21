import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom';
// FIX: Import `ImageFile` type to fix 'Cannot find name' errors.
import { Tool, ImageFile } from '../types';
import { ComparisonToolbar } from './ImageDisplay';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { generateDiffOverlay } from '../services/geminiService';
import { CloseIcon } from './icons/CloseIcon';
import { ZoomInIcon } from './icons/ZoomInIcon';
import { ZoomOutIcon } from './icons/ZoomOutIcon';
import { ResetZoomIcon } from './icons/ResetZoomIcon';
import { EditingTools } from './EditingTools';


type ComparisonMode = 'slider' | 'onion' | 'side-by-side' | 'diff';

interface ImageLightboxProps {
  originalImage: ImageFile | null;
  generatedImage: string;
  onClose: () => void;
  onSelectTool: (tool: Tool, inputs: Record<string, string>) => void;
  isDisabled: boolean;
}

const dataUrlToImageFile = (dataUrl: string): ImageFile | null => {
    const match = dataUrl.match(/^data:(image\/\w+);base64,(.*)$/);
    if (!match) return null;
    return {
        mimeType: match[1],
        data: match[2],
        previewUrl: dataUrl,
    };
};

const ZoomControls: React.FC<{ zoom: number, setZoom: (zoom: number) => void, onReset: () => void, minZoom: number, maxZoom: number }> = ({ zoom, setZoom, onReset, minZoom, maxZoom }) => {
    return (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
             <button onClick={() => setZoom(Math.max(minZoom, zoom - 0.2))} title="Zoom Out" className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"><ZoomOutIcon className="w-5 h-5"/></button>
             <input
                type="range"
                min={minZoom}
                max={maxZoom}
                step="0.1"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-24 sm:w-32 accent-purple-500"
                aria-label="Zoom slider"
            />
             <button onClick={() => setZoom(Math.min(maxZoom, zoom + 0.2))} title="Zoom In" className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"><ZoomInIcon className="w-5 h-5"/></button>
             <div className="w-16 text-center text-sm font-mono text-gray-700 dark:text-gray-300">{Math.round(zoom * 100)}%</div>
             <button onClick={onReset} title="Reset View" className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"><ResetZoomIcon className="w-5 h-5"/></button>
        </div>
    )
}

const LightboxComparator: React.FC<{
    original: string;
    generated: string;
    mode: ComparisonMode;
    zoom: number;
    pan: { x: number; y: number };
    diffOverlay: string | null;
    isDiffLoading: boolean;
    diffError: string | null;
    opacity: number;
}> = ({ original, generated, mode, zoom, pan, diffOverlay, isDiffLoading, diffError, opacity }) => {
    const [sliderPos, setSliderPos] = useState(50);
    const sliderRef = useRef<HTMLDivElement>(null);
    const isSliderDragging = useRef(false);

    const imageStyle: React.CSSProperties = {
        transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
        transition: isSliderDragging.current ? 'none' : 'transform 0.1s ease-out',
        willChange: 'transform',
        maxWidth: '100%',
        maxHeight: '100%',
        pointerEvents: 'none',
    };

    const handleSliderMove = useCallback((clientX: number) => {
        if (!isSliderDragging.current || !sliderRef.current) return;
        const rect = sliderRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        const percent = (x / rect.width) * 100;
        setSliderPos(percent);
      }, []);
    
    const handleSliderMouseUp = useCallback(() => { isSliderDragging.current = false; }, []);

    useEffect(() => {
        const moveHandler = (e: MouseEvent) => handleSliderMove(e.clientX);
        const touchMoveHandler = (e: TouchEvent) => handleSliderMove(e.touches[0].clientX);

        document.addEventListener('mousemove', moveHandler);
        document.addEventListener('mouseup', handleSliderMouseUp);
        document.addEventListener('touchmove', touchMoveHandler);
        document.addEventListener('touchend', handleSliderMouseUp);
        
        return () => {
          document.removeEventListener('mousemove', moveHandler);
          document.removeEventListener('mouseup', handleSliderMouseUp);
          document.removeEventListener('touchmove', touchMoveHandler);
          document.removeEventListener('touchend', handleSliderMouseUp);
        };
      }, [handleSliderMove, handleSliderMouseUp]);

    switch (mode) {
        case 'slider':
            return (
                <div ref={sliderRef} className="w-full h-full relative overflow-hidden">
                    <img src={generated} alt="Generated" style={imageStyle} className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 w-full h-full object-cover overflow-hidden" style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}>
                        <img src={original} alt="Original" style={imageStyle} className="w-full h-full object-cover" />
                    </div>
                    <div onMouseDown={(e) => { e.stopPropagation(); isSliderDragging.current = true; }} onTouchStart={(e) => { e.stopPropagation(); isSliderDragging.current = true; }} className="absolute top-0 bottom-0 w-1.5 bg-white/80 backdrop-blur-sm cursor-ew-resize z-10" style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}>
                        <div className="absolute top-1/2 -translate-y-1/2 -left-4 bg-white w-10 h-10 rounded-full shadow-xl grid place-items-center"><svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 17l-4-4 4-4m2 8l4-4-4-4"></path></svg></div>
                    </div>
                </div>
            );
        case 'onion':
             return (
                <div className="w-full h-full relative overflow-hidden">
                    <img src={original} alt="Original" style={imageStyle} className="absolute inset-0 w-full h-full object-cover" />
                    <img src={generated} alt="Generated" style={{...imageStyle, opacity: opacity / 100}} className="absolute inset-0 w-full h-full object-cover" />
                </div>
            );
        case 'side-by-side':
            return (
                <div className="w-full h-full flex">
                    <div className="w-1/2 h-full overflow-hidden relative border-r border-gray-500"><img src={original} style={imageStyle} className="w-full h-full object-cover" /><span className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Original</span></div>
                    <div className="w-1/2 h-full overflow-hidden relative"><img src={generated} style={imageStyle} className="w-full h-full object-cover" /><span className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Generated</span></div>
                </div>
            );
        case 'diff':
             return (
                <div className="w-full h-full relative overflow-hidden">
                    <img src={generated} alt="Generated" style={imageStyle} className="absolute inset-0 w-full h-full object-cover" />
                    {isDiffLoading && <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-20"><SpinnerIcon className="w-10 h-10" /></div>}
                    {diffError && <div className="absolute inset-0 bg-red-900/80 flex items-center justify-center z-20 text-center"><p className="text-red-200">{diffError}</p></div>}
                    {diffOverlay && <img src={diffOverlay} alt="Difference" style={imageStyle} className="absolute inset-0 w-full h-full object-cover z-10" />}
                </div>
            );
        default:
            return null;
    }
};

export const ImageLightbox: React.FC<ImageLightboxProps> = ({ 
    originalImage, 
    generatedImage, 
    onClose,
    onSelectTool,
    isDisabled,
}) => {
    const [mode, setMode] = useState<ComparisonMode>('side-by-side');
    const [diffOverlay, setDiffOverlay] = useState<string | null>(null);
    const [isDiffLoading, setIsDiffLoading] = useState<boolean>(false);
    const [diffError, setDiffError] = useState<string | null>(null);
    const [isMounted, setIsMounted] = useState<boolean>(false);
    const [onionOpacity, setOnionOpacity] = useState(50);
    
    const [toolkitWidth, setToolkitWidth] = useState(420);
    const [isResizing, setIsResizing] = useState(false);

    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const panStart = useRef({ mouseX: 0, mouseY: 0, panX: 0, panY: 0 });
    const imageContainerRef = useRef<HTMLDivElement>(null);
    const lightboxContainerRef = useRef<HTMLDivElement>(null);
    const minZoom = 0.5;
    const maxZoom = 8;
    
    const handleClose = useCallback(() => {
        setIsMounted(false);
        setTimeout(onClose, 300); // Wait for animation to finish
    }, [onClose]);

    useEffect(() => {
        setIsMounted(true);
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                handleClose();
                return;
            }
            if (e.key === 'Tab') {
                const container = lightboxContainerRef.current;
                if (!container) return;

                // FIX: Use NodeListOf directly from querySelectorAll to preserve HTMLElement type.
                const focusableElements =
                    container.querySelectorAll<HTMLElement>(
                        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
                    );
                
                if (focusableElements.length === 0) return;

                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];
                
                if (e.shiftKey) { // Shift + Tab
                    if (document.activeElement === firstElement) {
                        lastElement.focus();
                        e.preventDefault();
                    }
                } else { // Tab
                    if (document.activeElement === lastElement) {
                        firstElement.focus();
                        e.preventDefault();
                    }
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        
        // Focus first element on mount
        const firstFocusable = lightboxContainerRef.current?.querySelector<HTMLElement>('button');
        firstFocusable?.focus();
        
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleClose]);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            requestAnimationFrame(() => {
                const newWidth = e.clientX;
                const minWidth = 320;
                const maxWidth = window.innerWidth * 0.6;
                setToolkitWidth(Math.max(minWidth, Math.min(newWidth, maxWidth)));
            });
        };
    
        const handleMouseUp = () => {
            setIsResizing(false);
        };
    
        if (isResizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        }
    
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isResizing]);

    const handleModeChange = useCallback(async (newMode: ComparisonMode) => {
        setMode(newMode);
        if (newMode === 'diff' && !diffOverlay && !isDiffLoading && originalImage) {
            setIsDiffLoading(true);
            setDiffError(null);
            try {
                const genImgFile = dataUrlToImageFile(generatedImage);
                if (!genImgFile) throw new Error("Could not parse generated image data.");
                const overlay = await generateDiffOverlay(originalImage, genImgFile);
                if (overlay) setDiffOverlay(overlay);
                else throw new Error("Failed to generate difference overlay.");
            } catch (e) {
                setDiffError(e instanceof Error ? e.message : "An unknown error occurred.");
            } finally {
                setIsDiffLoading(false);
            }
        }
      }, [diffOverlay, isDiffLoading, originalImage, generatedImage]);

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        panStart.current = { mouseX: e.clientX, mouseY: e.clientY, panX: pan.x, panY: pan.y };
        setIsPanning(true);
        e.currentTarget.style.cursor = 'grabbing';
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isPanning) return;
        const dx = (e.clientX - panStart.current.mouseX) / zoom;
        const dy = (e.clientY - panStart.current.mouseY) / zoom;
        setPan({ x: panStart.current.panX + dx, y: panStart.current.panY + dy });
    };

    const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
        setIsPanning(false);
        e.currentTarget.style.cursor = 'grab';
    };

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        e.preventDefault();
        const container = imageContainerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const wheel = e.deltaY < 0 ? 1 : -1;
        const zoomIntensity = 0.1;
        const newZoom = Math.max(minZoom, Math.min(maxZoom, zoom * (1 + wheel * zoomIntensity)));

        const newPanX = pan.x + (mouseX / zoom) - (mouseX / newZoom);
        const newPanY = pan.y + (mouseY / zoom) - (mouseY / newZoom);

        setZoom(newZoom);
        setPan({ x: newPanX, y: newPanY });
    };

    const handleReset = () => {
        setZoom(1);
        setPan({x: 0, y: 0});
    }
    
    const [lightboxToolInputValues, setLightboxToolInputValues] = useState<Record<string, Record<string, string>>>({});
    const [selectedLightboxTools, setSelectedLightboxTools] = useState<Tool[]>([]);

    const handleLightboxToolToggle = (tool: Tool) => {
        const isSelected = selectedLightboxTools.some(t => t.id === tool.id);
        if (isSelected) {
            setSelectedLightboxTools([]);
            setLightboxToolInputValues({});
        } else {
            setSelectedLightboxTools([tool]);
            if (!tool.inputs) {
                // If the tool has no inputs, trigger the action immediately.
                onSelectTool(tool, {});
            }
        }
    };
    
    const handleLightboxToolInputChange = (toolId: string, inputId: string, value: string) => {
        setLightboxToolInputValues(prev => ({
            ...prev,
            [toolId]: {
                ...(prev[toolId] || {}),
                [inputId]: value,
            }
        }));
    };
    
    const handleApplyFromLightbox = (tool: Tool) => {
        onSelectTool(tool, lightboxToolInputValues[tool.id] || {});
    };

    const imageStyle: React.CSSProperties = {
        transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
        willChange: 'transform',
        maxWidth: '100%',
        maxHeight: '100%',
        pointerEvents: 'none',
    };

    const content = (
        <div 
            className={`fixed inset-0 bg-gray-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 transition-opacity duration-300 ${isMounted ? 'opacity-100' : 'opacity-0'}`} 
            onMouseDown={handleClose}
            aria-modal="true"
            role="dialog"
        >
             <div 
                ref={lightboxContainerRef}
                className={`w-full h-full max-w-screen-2xl flex bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden transition-transform duration-300 ease-out ${isMounted ? 'scale-100' : 'scale-95'}`}
                onMouseDown={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={handleClose} 
                    className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors z-[52]" 
                    aria-label="Close lightbox"
                >
                    <CloseIcon className="w-8 h-8"/>
                </button>
                {/* Left Column: Editing Tools */}
                <div 
                    className="h-full flex-shrink-0 flex flex-col"
                    style={{ width: `${toolkitWidth}px` }}
                >
                    <div className="flex-grow w-full h-full overflow-y-auto">
                        <EditingTools 
                            onSelectTool={handleLightboxToolToggle} 
                            isDisabled={isDisabled}
                            selectedTools={selectedLightboxTools}
                            activeCompositionToolId={null}
                            onToolInputChange={handleLightboxToolInputChange}
                            toolInputValues={lightboxToolInputValues}
                        />
                    </div>
                    {selectedLightboxTools.length > 0 && selectedLightboxTools[0].inputs && (
                        <div className="flex-shrink-0 p-4 border-t border-gray-200 dark:border-gray-700">
                             <button
                                onClick={() => handleApplyFromLightbox(selectedLightboxTools[0])}
                                disabled={isDisabled}
                                className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-purple-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                             >
                                Apply 
                             </button>
                        </div>
                    )}
                </div>

                {/* Resizer */}
                <div
                    className="w-1.5 h-full cursor-col-resize bg-gray-200 dark:bg-gray-700 hover:bg-purple-500 transition-colors duration-200"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        setIsResizing(true);
                    }}
                    tabIndex={0}
                    aria-label="Resize editing panel"
                />

                {/* Right Column: Image Comparison */}
                <div className="flex-1 flex flex-col p-4 gap-4 min-w-0">
                    <div 
                        ref={imageContainerRef}
                        className="flex-grow bg-gray-100 dark:bg-gray-900/50 rounded-lg relative cursor-grab overflow-hidden select-none"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                        onWheel={handleWheel}
                    >
                       {originalImage ? (
                            <LightboxComparator 
                                original={originalImage.previewUrl}
                                generated={generatedImage}
                                mode={mode}
                                zoom={zoom}
                                pan={pan}
                                diffOverlay={diffOverlay}
                                isDiffLoading={isDiffLoading}
                                diffError={diffError}
                                opacity={onionOpacity}
                            />
                       ) : (
                            <div className="w-full h-full relative overflow-hidden">
                                <img src={generatedImage} alt="Generated" style={imageStyle} className="absolute inset-0 w-full h-full object-cover" />
                            </div>
                       )}
                    </div>
                    <div className="flex-shrink-0 flex flex-col sm:flex-row items-center justify-center gap-4">
                        {originalImage && <ComparisonToolbar currentMode={mode} setMode={handleModeChange} />}
                         <div className="flex items-center justify-center" style={{width: '240px', height: '44px'}}>
                            {mode === 'onion' && originalImage && (
                                <div
                                    className="flex items-center gap-2 p-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 w-full"
                                    onMouseDown={(e) => e.stopPropagation()}
                                >
                                    <label htmlFor="onion-opacity-lightbox" className="text-sm font-medium text-gray-600 dark:text-gray-300 px-2">Opacity</label>
                                    <input
                                        id="onion-opacity-lightbox"
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={onionOpacity}
                                        onChange={(e) => setOnionOpacity(Number(e.target.value))}
                                        className="w-full accent-purple-500"
                                        aria-label="Onion skin opacity"
                                    />
                                </div>
                            )}
                        </div>
                        <ZoomControls zoom={zoom} setZoom={setZoom} onReset={handleReset} minZoom={minZoom} maxZoom={maxZoom} />
                    </div>
                </div>
            </div>
        </div>
    );

    return ReactDOM.createPortal(content, document.body);
};