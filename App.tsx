import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageInput } from './components/ImageInput';
import { EditingTools } from './components/EditingTools';
import { ImageDisplay } from './components/ImageDisplay';
import { ImageLightbox } from './components/ImageLightbox';
import { HistoryStrip } from './components/HistoryStrip';
import { generateOrEditImage, generateImageWithImagen, synthesizePrompt, generateSplitScreenConcepts, deconstructImage } from './services/geminiService';
import { Tool, ImageFile, AspectRatio, Concept, AnalysisType, MixerImage, ImageRole } from './types';
import { ALL_TOOLS, IMAGE_ROLES } from './constants';
import ThemeSwitcher from './components/ThemeSwitcher';
import { ConceptStudioModal } from './components/ConceptStudioModal';

const dataUrlToImageFile = (dataUrl: string): ImageFile | null => {
    const match = dataUrl.match(/^data:(image\/\w+);base64,(.*)$/);
    if (!match) return null;
    
    try {
        const mimeString = match[1];
        const base64Data = match[2];
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mimeString });
        const previewUrl = URL.createObjectURL(blob);

        return {
            mimeType: mimeString,
            data: base64Data,
            previewUrl: previewUrl,
            sourceDataUrl: dataUrl, // Preserve the original data URL
        };
    } catch (e) {
        console.error("Error converting data URL to ImageFile:", e);
        return null;
    }
};


const App: React.FC = () => {
  const [baseImage, setBaseImage] = useState<ImageFile | null>(null);
  const [secondaryImage, setSecondaryImage] = useState<ImageFile | null>(null);
  const [sceneImage, setSceneImage] = useState<ImageFile | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCompositionToolId, setActiveCompositionToolId] = useState<string | null>(null);
  const [selectedTools, setSelectedTools] = useState<Tool[]>([]);
  const [toolInputValues, setToolInputValues] = useState<Record<string, Record<string, string>>>({});
  const [lastGeneratedPrompt, setLastGeneratedPrompt] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('Conjuring pixels...');
  const [selectedCells, setSelectedCells] = useState<string[]>([]);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [selectedImageForLightbox, setSelectedImageForLightbox] = useState<string | null>(null);

  // New state for generation controls
  const [useAiSynthesis, setUseAiSynthesis] = useState<boolean>(true);
  const [numberOfImages, setNumberOfImages] = useState<number>(1);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');

  // State for Concept Studio
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [isConceptModalOpen, setIsConceptModalOpen] = useState<boolean>(false);

  // State for Creation History
  const [history, setHistory] = useState<string[]>([]);

  // State for AI Deconstruction
  const [isAnalyzingFor, setIsAnalyzingFor] = useState<string | null>(null); // string for mixerImage id
  const [analysisType, setAnalysisType] = useState<AnalysisType | null>(null);

  // State for Advanced Mixer
  const [mixerImages, setMixerImages] = useState<MixerImage[]>([]);

  const handleImageUpload = (file: File, type: 'base' | 'secondary' | 'scene', mixerId?: string) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const newImageFile: ImageFile = {
        data: (reader.result as string).split(',')[1],
        mimeType: file.type,
        previewUrl: URL.createObjectURL(file)
      };

      if (mixerId) {
          setMixerImages(prev => prev.map(m => m.id === mixerId ? { ...m, file: newImageFile } : m));
      } else if (type === 'base') {
        setBaseImage(newImageFile);
        setGeneratedImages([]);
        setHistory([]); // Start a new history session
        setAspectRatio('Original');
      } else if (type === 'secondary') {
        setSecondaryImage(newImageFile);
      } else {
        setSceneImage(newImageFile);
      }
    };
    reader.onerror = () => {
      setError("Failed to read the image file.");
    };
    reader.readAsDataURL(file);
  };

  const clearImage = (type: 'base' | 'secondary' | 'scene', mixerId?: string) => {
    if (mixerId) {
        setMixerImages(prev => prev.map(m => m.id === mixerId ? { ...m, file: null } : m));
    } else if (type === 'base') {
        setBaseImage(null);
        setGeneratedImages([]);
        setActiveCompositionToolId(null);
        setSelectedCells([]);
        setSelectedTools([]);
        setToolInputValues({});
        setLastGeneratedPrompt(null);
        setAspectRatio('1:1');
        setHistory([]); // Clear history when base image is cleared
    } else if (type === 'secondary') {
        setSecondaryImage(null);
    } else {
        setSceneImage(null);
    }
  };
  
  const handleImageAnalysis = async (image: ImageFile, type: AnalysisType, imageSource: string) => {
    setIsAnalyzingFor(imageSource);
    setAnalysisType(type);
    setError(null);

    try {
        const generatedPrompt = await deconstructImage(image, type);
        setPrompt(prev => `${prev ? prev + '. ' : ''}${generatedPrompt}`);
    } catch (e) {
        console.error(e);
        setError(e instanceof Error ? e.message : "An unknown error occurred during analysis.");
    } finally {
        setIsAnalyzingFor(null);
        setAnalysisType(null);
    }
  };
  
  // Mixer handlers
  const handleAddMixerSlot = () => {
    if (mixerImages.length < 7) {
        setMixerImages(prev => [...prev, { id: Date.now().toString(), file: null, role: 'Subject' }]);
    }
  };

  const handleRemoveMixerSlot = (id: string) => {
      setMixerImages(prev => prev.filter(m => m.id !== id));
  };
  
  const handleMixerRoleChange = (id: string, role: ImageRole) => {
      setMixerImages(prev => prev.map(m => m.id === id ? { ...m, role } : m));
  };


  const handleGenerateConcepts = async (tool: Tool) => {
    const inputs = toolInputValues[tool.id] || {};
    const theme = inputs.theme || '';
    const textStyle = inputs.textStyle || 'Descriptive Captions'; // Default to a sensible value

    if (!theme) {
        setError("Please provide a theme or comparison for the Concept Generator.");
        return;
    }

    setIsLoading(true);
    setError(null);
    setLoadingMessage(tool.loadingMessage || 'Brainstorming concepts...');

    try {
        const result = await generateSplitScreenConcepts(prompt, theme, textStyle);
        setConcepts(result);
        setIsConceptModalOpen(true);
    } catch (e) {
        console.error(e);
        setError(e instanceof Error ? e.message : "An unknown error occurred.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleSelectConcept = (selectedPrompt: string) => {
    setPrompt(selectedPrompt);
    handleClearAllTools();
    setIsConceptModalOpen(false);
  };

  const handleGeneration = useCallback(async () => {
    const activeTool = selectedTools[0]; // Assuming only one special tool can be active
    
    if (activeTool?.isConceptGenerator) {
        handleGenerateConcepts(activeTool);
        return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);
    setLoadingMessage(activeTool?.loadingMessage || 'Conjuring pixels...');

    try {
        if (activeTool?.isSceneComposer) {
            if (!baseImage || !secondaryImage || !sceneImage) {
                setError("The Scene Composer requires three images: a subject, a pose reference, and a scene.");
                setIsLoading(false);
                return;
            }
            const structuredPrompt = `You are an expert scene composition AI. Follow these instructions precisely:
1.  Take the main subject from the first image provided (the 'Subject Image').
2.  Take the pose from the second image provided (the 'Pose Reference Image').
3.  Take the background environment from the third image provided (the 'Scene Image').
4.  Create a new, photorealistic image where the subject from the Subject Image is seamlessly placed into the Scene Image.
5.  The subject MUST be in the exact pose shown in the Pose Reference image.
6.  Preserve the identity, features, and clothing of the subject. Match the lighting, shadows, and overall style of the Scene Image to make the composition look natural and cohesive.

Additional user instructions: ${prompt || 'None'}`;
            setLastGeneratedPrompt(structuredPrompt);
            const result = await generateOrEditImage(structuredPrompt, [baseImage, secondaryImage, sceneImage]);
            if (result) {
                setGeneratedImages([result]);
                setHistory(prev => [result, ...prev]);
            } else {
                setError("The model did not return an image. Please try again.");
            }

        } else if (activeTool?.isAdvancedMixer) {
            const validMixerImages = mixerImages.filter(m => m.file);
            if (validMixerImages.length === 0) {
                setError("The Advanced Mixer requires at least one image.");
                setIsLoading(false);
                return;
            }

            const roleDescriptions = validMixerImages.map((img, i) => {
                const roleInfo = IMAGE_ROLES.find(r => r.value === img.role);
                return `- Image ${i+1} is the '${img.role}'. ${roleInfo?.description || ''}`;
            }).join('\n');

            const mixerPrompt = `You are an expert visual composition AI. Create a new image by combining multiple sources as instructed.
The user has provided the following images with specific roles:
${roleDescriptions}

Combine these elements into a single, cohesive, and photorealistic image. Faithfully adhere to the role of each image.
Additional user instructions: ${prompt || 'None'}`;
            
            setLastGeneratedPrompt(mixerPrompt);
            const imageFiles = validMixerImages.map(m => m.file);
            const result = await generateOrEditImage(mixerPrompt, imageFiles);
            if (result) {
                setGeneratedImages([result]);
                setHistory(prev => [result, ...prev]);
            } else {
                setError("The model did not return an image. Please try again.");
            }

        } else { // Standard generation logic
            let allToolPrompts = selectedTools.map(tool => 
                tool.getPrompt ? tool.getPrompt(toolInputValues[tool.id] || {}) : tool.prompt
            ).filter(Boolean);

            if (baseImage && aspectRatio !== 'Original') {
                const outpaintingPrompt = `Change the aspect ratio of the image to ${aspectRatio}. Intelligently expand the image by generating new visual content that seamlessly blends with the original, maintaining the existing style and subject matter. This is also known as 'outpainting'.`;
                allToolPrompts.push(outpaintingPrompt);
            }

            if (!baseImage && !prompt.trim() && allToolPrompts.length === 0) {
                setError("Please provide a prompt or an image to start.");
                setIsLoading(false);
                return;
            }

            let finalPrompt: string;
            if (useAiSynthesis) {
                setLoadingMessage('Optimizing your prompt...');
                finalPrompt = await synthesizePrompt(prompt, allToolPrompts, baseImage);
            } else {
                finalPrompt = [prompt, ...allToolPrompts].filter(Boolean).join('. ');
            }
            
            setLastGeneratedPrompt(finalPrompt);

            setLoadingMessage(selectedTools.find(t => t.loadingMessage)?.loadingMessage || 'Conjuring pixels...');

            if (baseImage) {
                const result = await generateOrEditImage(finalPrompt, [baseImage, secondaryImage]);
                if (result) {
                    setGeneratedImages([result]);
                    setHistory(prev => [result, ...prev]);
                } else {
                    setError("The model did not return an image. Please try a different prompt.");
                }
            } else {
                const imagenPrompt = finalPrompt || 'A high-resolution, photorealistic image of a nano banana';
                const results = await generateImageWithImagen(imagenPrompt, numberOfImages, aspectRatio);
                if (results && results.length > 0) {
                    setGeneratedImages(results);
                    setHistory(prev => [...results, ...prev]);
                } else {
                    setError("The model did not return any images. Please try a different prompt.");
                }
            }
        }
    } catch (e) {
        console.error(e);
        setError(e instanceof Error ? e.message : "An unknown error occurred.");
    } finally {
        setIsLoading(false);
    }
  }, [prompt, selectedTools, toolInputValues, baseImage, secondaryImage, sceneImage, mixerImages, useAiSynthesis, numberOfImages, aspectRatio]);

  const handleRemoveToolById = (toolId: string) => {
    setSelectedTools(prev => prev.filter(t => t.id !== toolId));
    setToolInputValues(prev => {
        const newValues = {...prev};
        delete newValues[toolId];
        return newValues;
    });
  };

  const handleClearAllTools = () => {
    setSelectedTools([]);
    setToolInputValues({});
    setActiveCompositionToolId(null);
    setSelectedCells([]);
    setMixerImages([]);
  };

  const handleToggleTool = (tool: Tool) => {
    if (tool.category === 'Composition & Framing') {
        const isDeactivating = activeCompositionToolId === tool.id;
        setActiveCompositionToolId(isDeactivating ? null : tool.id);
        setSelectedCells([]);
        setSelectedTools([]);
        setToolInputValues({});
        setMixerImages([]);
    } else if (tool.isConceptGenerator || tool.isSceneComposer || tool.isAdvancedMixer) {
        setSelectedTools(prev => prev.some(t => t.id === tool.id) ? [] : [tool]);
        setActiveCompositionToolId(null);
        if (tool.isAdvancedMixer && mixerImages.length === 0) {
            setMixerImages([{ id: Date.now().toString(), file: null, role: 'Subject' }]);
        }
    } else {
        setSelectedTools(prev => {
            const isSelected = prev.some(t => t.id === tool.id);
            if (isSelected) {
                const newSelected = prev.filter(t => t.id !== tool.id);
                setToolInputValues(currentValues => {
                    const newValues = {...currentValues};
                    delete newValues[tool.id];
                    return newValues;
                });
                return newSelected;
            } else {
                const otherTools = prev.filter(t => !t.isConceptGenerator && !t.isSceneComposer && !t.isAdvancedMixer);
                return [...otherTools, tool];
            }
        });
        setActiveCompositionToolId(null);
        setMixerImages([]);
    }
  };

  const handleToolInputChange = (toolId: string, inputId: string, value: string) => {
    setToolInputValues(prev => ({
      ...prev,
      [toolId]: {
        ...(prev[toolId] || {}),
        [inputId]: value,
      }
    }));
  };

  const handleRegenerate = useCallback(async (newPrompt: string) => {
    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);
    setLoadingMessage('Regenerating with your edits...');

    try {
        let finalPromptForRegen = newPrompt;
        if (baseImage && aspectRatio !== 'Original') {
            const outpaintingPrompt = `Change the aspect ratio of the image to ${aspectRatio}. Intelligently expand the image by generating new visual content that seamlessly blends with the original, maintaining the existing style and subject matter. This is also known as 'outpainting'.`;
            finalPromptForRegen = [newPrompt, outpaintingPrompt].join('. ');
        }
        
        setLastGeneratedPrompt(finalPromptForRegen);

        if (baseImage) {
            const result = await generateOrEditImage(finalPromptForRegen, [baseImage, secondaryImage]);
            if (result) {
                setGeneratedImages([result]);
                setHistory(prev => [result, ...prev]);
            } else {
                setError("The model did not return an image. Please try a different prompt.");
            }
        } else {
            const results = await generateImageWithImagen(finalPromptForRegen, numberOfImages, aspectRatio);
             if (results && results.length > 0) {
                setGeneratedImages(results);
                setHistory(prev => [...results, ...prev]);
            } else {
                setError("The model did not return any images. Please try a different prompt.");
            }
        }
    } catch (e) {
        console.error(e);
        setError(e instanceof Error ? e.message : "An unknown error occurred.");
    } finally {
        setIsLoading(false);
    }
  }, [baseImage, secondaryImage, numberOfImages, aspectRatio]);

  const handleToolSelectionFromLightbox = async (tool: Tool, inputs: Record<string, string>) => {
      closeLightbox();
      if (!selectedImageForLightbox) return;
  
      const newBaseImage = dataUrlToImageFile(selectedImageForLightbox);
      if (!newBaseImage) {
          setError("Failed to process image from lightbox.");
          return;
      }
      setBaseImage(newBaseImage);
      setAspectRatio('Original');
  
      setTimeout(async () => {
          const toolPrompt = tool.getPrompt ? tool.getPrompt(inputs) : tool.prompt;
          
          setIsLoading(true);
          setError(null);
          setGeneratedImages([]);
          setLoadingMessage(tool.loadingMessage || 'Conjuring pixels...');
  
          try {
              const finalPrompt = useAiSynthesis 
                  ? await synthesizePrompt(prompt, [toolPrompt], newBaseImage) 
                  : [prompt, toolPrompt].filter(Boolean).join('. ');
              
              setLastGeneratedPrompt(finalPrompt);
              
              const result = await generateOrEditImage(finalPrompt, [newBaseImage, secondaryImage]);
              if (result) {
                  setGeneratedImages([result]);
                  setHistory(prev => [result, ...prev]);
              } else {
                  setError("The model did not return an image. Please try a different prompt.");
              }
          } catch (e) {
              console.error(e);
              setError(e instanceof Error ? e.message : "An unknown error occurred.");
          } finally {
              setIsLoading(false);
          }
      }, 300);
  };

  const handleSelectGeneratedImageForEditing = (imageDataUrl: string) => {
    const newBaseImage = dataUrlToImageFile(imageDataUrl);
    if (newBaseImage) {
        setBaseImage(newBaseImage);
        setGeneratedImages([]);
        setAspectRatio('Original');
        setLastGeneratedPrompt(null);
        setPrompt('');
        handleClearAllTools();
    } else {
        setError("Failed to select image for editing.");
    }
  };
  
  const handleDeleteFromHistory = (indexToDelete: number) => {
      setHistory(prev => prev.filter((_, index) => index !== indexToDelete));
  };

  const handleCompositionChange = (position: string) => {
    setSelectedCells(prev =>
        prev.includes(position)
            ? prev.filter(p => p !== position)
            : [...prev, position]
    );
  };

  const generateCompositionPrompt = (cells: string[], toolId: string | null): string => {
      if (cells.length === 0 || !toolId) return '';
  
      const toolName = toolId === 'rule-of-thirds' ? 'the rule of thirds' : 'the Golden Ratio';
      const positionDescription = cells.length === 1 ? `the ${cells[0]} area` : `the area covered by these points: ${[...cells].sort().join(', ')}`;
      
      return `Recompose this image by moving the main subject to ${positionDescription}, following ${toolName}. Ensure the background is seamlessly filled and the overall style remains consistent.`;
  };

  const handleRecompose = async () => {
      if (selectedCells.length === 0 || !activeCompositionToolId) return;
      const recomposePrompt = generateCompositionPrompt(selectedCells, activeCompositionToolId);
      if (recomposePrompt) {
          const finalPrompt = useAiSynthesis ? await synthesizePrompt(prompt, [recomposePrompt], baseImage) : [prompt, recomposePrompt].filter(Boolean).join('. ');
          handleRegenerate(finalPrompt);
          setSelectedCells([]);
      }
  };

  const handleRandomGeneration = async () => {
    const randomTool = ALL_TOOLS[Math.floor(Math.random() * ALL_TOOLS.length)];
    const randomPrompt = `A stunning, award-winning photograph of ${randomTool.name.toLowerCase()}`;
    setPrompt(randomPrompt);
    setSelectedTools([]);
    setToolInputValues({});
    
    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);
    setLoadingMessage(randomTool.loadingMessage || 'Conjuring a surprise...');
    
    try {
        const finalPrompt = useAiSynthesis ? await synthesizePrompt(randomPrompt, [], null) : randomPrompt;
        setLastGeneratedPrompt(finalPrompt);

        const results = await generateImageWithImagen(finalPrompt, numberOfImages, aspectRatio);
        
        if (results && results.length > 0) {
            setGeneratedImages(results);
            setHistory(prev => [...results, ...prev]);
        } else {
            setError("The model did not return an image. Please try a different prompt.");
        }
    } catch(e) {
        console.error(e);
        setError(e instanceof Error ? e.message : "An unknown error occurred.");
    } finally {
        setIsLoading(false);
    }
  };

  const openLightbox = () => {
    if (generatedImages.length > 0 && !isLoading) {
        setSelectedImageForLightbox(generatedImages[0]);
        setIsLightboxOpen(true);
    }
  };

  const closeLightbox = () => setIsLightboxOpen(false);
  
  const isSpecialToolActive = selectedTools.some(t => t.isSceneComposer || t.isAdvancedMixer);
  const isSceneComposerActive = selectedTools.some(t => t.isSceneComposer);
  const isAdvancedMixerActive = selectedTools.some(t => t.isAdvancedMixer);
  
  const isEditing = !!prompt || selectedTools.length > 0;

  return (
    <div className="min-h-screen font-sans p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-7xl relative">
        <ThemeSwitcher />
        <Header />
        <main>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
            <div className="flex flex-col gap-8">
              <ImageInput
                prompt={prompt}
                setPrompt={setPrompt}
                onImageUpload={handleImageUpload}
                onGenerate={handleGeneration}
                onRandom={handleRandomGeneration}
                baseImage={baseImage}
                secondaryImage={secondaryImage}
                sceneImage={sceneImage}
                clearImage={clearImage}
                isLoading={isLoading || !!isAnalyzingFor}
                isEditing={isEditing}
                selectedTools={selectedTools}
                onRemoveTool={handleRemoveToolById}
                onClearAll={handleClearAllTools}
                useAiSynthesis={useAiSynthesis}
                setUseAiSynthesis={setUseAiSynthesis}
                numberOfImages={numberOfImages}
                setNumberOfImages={setNumberOfImages}
                aspectRatio={aspectRatio}
                setAspectRatio={setAspectRatio}
                onImageAnalysis={handleImageAnalysis}
                isAnalyzingFor={isAnalyzingFor}
                analysisType={analysisType}
                isSceneComposerActive={isSceneComposerActive}
                isAdvancedMixerActive={isAdvancedMixerActive}
                mixerImages={mixerImages}
                onAddMixerSlot={handleAddMixerSlot}
                onRemoveMixerSlot={handleRemoveMixerSlot}
                onMixerRoleChange={handleMixerRoleChange}
              />
              <EditingTools
                onSelectTool={handleToggleTool}
                onToolInputChange={handleToolInputChange}
                toolInputValues={toolInputValues}
                selectedTools={selectedTools}
                isDisabled={!baseImage && generatedImages.length === 0 && !isSpecialToolActive}
                activeCompositionToolId={activeCompositionToolId}
              />
            </div>
            <div className="lg:sticky top-8 self-start min-h-[60vh] flex flex-col">
              <ImageDisplay
                originalImage={baseImage}
                generatedImages={generatedImages}
                isLoading={isLoading}
                loadingMessage={loadingMessage}
                error={error}
                activeToolId={activeCompositionToolId}
                selectedCells={selectedCells}
                onCompositionChange={handleCompositionChange}
                onRecompose={handleRecompose}
                onOpenLightbox={openLightbox}
                lastGeneratedPrompt={lastGeneratedPrompt}
                onRegenerate={handleRegenerate}
                onSelectForEditing={handleSelectGeneratedImageForEditing}
              />
            </div>
          </div>
          <HistoryStrip
              images={history}
              onSelectImage={handleSelectGeneratedImageForEditing}
              onDeleteImage={handleDeleteFromHistory}
              currentBaseImage={baseImage}
          />
        </main>
      </div>
      {isLightboxOpen && selectedImageForLightbox && (
        <ImageLightbox
          originalImage={baseImage}
          generatedImage={selectedImageForLightbox}
          onClose={closeLightbox}
          onSelectTool={handleToolSelectionFromLightbox}
          isDisabled={isLoading}
        />
      )}
      <ConceptStudioModal
        isOpen={isConceptModalOpen}
        onClose={() => setIsConceptModalOpen(false)}
        concepts={concepts}
        isLoading={isLoading}
        onSelectConcept={handleSelectConcept}
      />
    </div>
  );
};

export default App;
