import { GoogleGenAI, Modality, GenerateContentResponse, Type } from "@google/genai";
import { ImageFile, AspectRatio, Concept, AnalysisType } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (file: ImageFile) => {
  return {
    inlineData: {
      data: file.data,
      mimeType: file.mimeType,
    },
  };
};

export async function deconstructImage(image: ImageFile, type: AnalysisType): Promise<string> {
  let metaPrompt: string;

  switch (type) {
    case 'style':
      metaPrompt = `Analyze the artistic style of this image. Ignore the specific subject and scene. Describe the medium (e.g., photo, oil painting), color palette, lighting, mood, camera lens, and overall aesthetic. The output must be a concise, descriptive prompt for an AI image generator, with no preamble.`;
      break;
    case 'scene':
      metaPrompt = `Focus on the environment in this image. Describe the location, time of day, weather, architecture, and background elements. The output must be a concise, descriptive prompt for an AI image generator, with no preamble.`;
      break;
    case 'subject':
      metaPrompt = `Focus only on the main person, character, or object in this image. Describe their appearance, clothing, pose, expression, and actions in detail. The output must be a concise, descriptive prompt for an AI image generator, with no preamble.`;
      break;
    default:
      throw new Error("Invalid analysis type");
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [fileToGenerativePart(image), { text: metaPrompt }] },
      config: {
        temperature: 0.2,
      }
    });

    const deconstructedPrompt = response.text.trim();
    if (!deconstructedPrompt) {
      throw new Error("Model returned an empty description.");
    }
    return deconstructedPrompt;

  } catch (error) {
    console.error("Image deconstruction failed:", error);
    throw new Error("Failed to analyze the image. Please try again.");
  }
}


export async function synthesizePrompt(basePrompt: string, toolPrompts: string[], baseImage: ImageFile | null): Promise<string> {
  const fullPrompt = [basePrompt, ...toolPrompts].filter(Boolean).join('. ');
  
  if (!basePrompt.trim() && toolPrompts.length === 0) {
    return '';
  }

  try {
    let metaPrompt: string;
    const imageContextInstruction = baseImage ? "Critically analyze the provided image. " : "";

    if (toolPrompts.length > 0) {
      // Logic for COMBINING multiple inputs
      metaPrompt = `${imageContextInstruction}You are an expert prompt engineer for an advanced AI image generation model. 
Your task is to synthesize the following user inputs into a single, cohesive, and highly effective prompt.
The final prompt should be a clear, detailed, and creative instruction for generating a visually stunning image.
Retain the core intent and all key details from the inputs. Combine them logically. The output must be only the synthesized prompt itself, with no preamble or explanation.

**Inputs:**
- Base Prompt: "${basePrompt}"
${toolPrompts.map((p, i) => `- Tool Effect ${i + 1}: "${p}"`).join('\n')}

**Synthesized Prompt:**`;
    } else {
      // New logic for ENHANCING a single input
      metaPrompt = `${imageContextInstruction}You are an expert prompt engineer for an advanced AI image generation model.
Your task is to take the user's prompt and enhance it to be more descriptive, evocative, and visually detailed.
Expand on the core idea, add artistic details about lighting, composition, and style, but stay true to the original intent.
The output must be only the enhanced prompt itself, with no preamble or explanation.

**User's Prompt:** "${basePrompt}"

**Enhanced Prompt:**`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: baseImage 
        ? { parts: [fileToGenerativePart(baseImage), { text: metaPrompt }] }
        : metaPrompt,
      config: {
        temperature: 0.3, 
      }
    });

    const synthesized = response.text.trim();
    if (synthesized && synthesized.length > 10) {
      return synthesized;
    }
    return fullPrompt;
  } catch (error) {
    console.warn("Prompt synthesis failed. Falling back to simple join.", error);
    return fullPrompt;
  }
}

export async function generateSplitScreenConcepts(mainPrompt: string, theme: string, textStyle: string): Promise<Concept[]> {
    let textInstruction = '';
    switch (textStyle) {
        case 'Descriptive Captions':
            textInstruction = 'Each side of the split-screen visual should include detailed, descriptive captions that explain the concept being shown.';
            break;
        case 'Simple Labels':
            textInstruction = 'Each side of the split-screen visual should have a simple, concise, one or two-word label.';
            break;
        case 'Creative Slogan':
            textInstruction = 'The visual should feature a single, creative, and punchy slogan that spans across the entire image, unifying the two sides.';
            break;
        case 'No Text':
            textInstruction = 'The visual should be purely illustrative with absolutely no text.';
            break;
        case "AI's Choice":
        default:
            textInstruction = 'You have creative freedom to decide if text is needed. If you add text, it should be impactful and complement the visual.';
            break;
    }

    const keywordInstruction = `The user has provided a creative theme to focus on: "${theme}". Ensure the generated prompts reflect this theme as a visual comparison or narrative. Regarding text in the image: ${textInstruction}`;

    const metaPrompt = `
      You are a creative visual strategist and expert prompt engineer. Based on the user's idea, generate 3 distinct, detailed prompts for a split-screen image for an AI image generation model. For each prompt, also suggest 3-4 suitable artistic styles.

      ${keywordInstruction}

      User's Core Idea:
      ---
      ${mainPrompt || 'An interesting visual concept.'}
      ---

      Return ONLY a JSON array of objects, where each object contains a "prompt" (string) and "styles" (an array of 3-4 strings).
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: metaPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            prompt: { type: Type.STRING },
                            styles: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING },
                            },
                        },
                        required: ["prompt", "styles"],
                    },
                },
            },
        });

        const jsonStr = response.text.trim();
        const concepts = JSON.parse(jsonStr);
        if (Array.isArray(concepts) && concepts.every(c => c.prompt && c.styles)) {
            return concepts;
        } else {
            throw new Error("Invalid JSON structure received from API.");
        }
    } catch (error) {
        console.error("Failed to generate concepts:", error);
        throw new Error("The AI failed to brainstorm concepts. Please try a different theme.");
    }
}


export async function generateOrEditImage(
  prompt: string,
  images: (ImageFile | null | undefined)[]
): Promise<string | null> {
  const model = 'gemini-2.5-flash-image-preview';

  const validImages = images.filter((img): img is ImageFile => !!img);

  if (validImages.length === 0) {
      // This function requires at least one image to edit, otherwise use Imagen.
      // This check prevents an error, but the calling logic should be responsible for routing.
      console.warn("generateOrEditImage called with no valid images.");
      return null;
  }

  const parts: any[] = [{ text: prompt }, ...validImages.map(fileToGenerativePart)];
  
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: model,
    contents: { parts: parts },
    config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData?.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  return null;
}

export async function generateImageWithImagen(prompt: string, numberOfImages: number, aspectRatio: AspectRatio): Promise<string[] | null> {
    
    type ApiAspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
    let apiAspectRatio: ApiAspectRatio = '1:1';
    if (aspectRatio !== 'Original') {
        apiAspectRatio = aspectRatio;
    }

    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: numberOfImages,
          outputMimeType: 'image/png',
          aspectRatio: apiAspectRatio,
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
        return response.generatedImages.map(img => `data:image/png;base64,${img.image.imageBytes}`);
    }

    return null;
}

export async function generateDiffOverlay(
  originalImage: ImageFile,
  generatedImage: ImageFile
): Promise<string | null> {
  const model = 'gemini-2.5-flash-image-preview';

  const prompt = `Analyze the two provided images. The first image is the 'before' and the second is the 'after'. Create a transparent PNG overlay that highlights the differences. Use a semi-transparent green color (#00FF0080) to mark areas that were added or significantly changed in the 'after' image. Use a semi-transparent red color (#FF000080) to mark areas that were removed from the 'before' image. All other areas of the overlay must be fully transparent. The output must be a single transparent PNG image.`;

  const parts: any[] = [
    { text: prompt },
    fileToGenerativePart(originalImage),
    fileToGenerativePart(generatedImage),
  ];
  
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: model,
    contents: { parts: parts },
    config: {
        responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData?.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  return null;
}
