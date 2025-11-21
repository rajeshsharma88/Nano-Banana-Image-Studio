export interface ImageFile {
  data: string; // base64 string without data:image/...;base64,
  mimeType: string;
  previewUrl: string;
  sourceDataUrl?: string; // The original data: URL if generated
}

export type AspectRatio = '1:1' | '9:16' | '16:9' | '4:3' | '3:4' | 'Original';

export type AnalysisType = 'style' | 'scene' | 'subject';

export type ImageRole = 
    | 'Subject' 
    | 'Pose Reference'
    | 'Style Reference' 
    | 'Scene / Background' 
    | 'Object to Include' 
    | 'Composition Guide' 
    | 'Texture / Pattern';

export interface MixerImage {
  id: string;
  file: ImageFile | null;
  role: ImageRole;
}

export type ToolCategory =
  | 'Composition & Framing'
  | 'People & Characters'
  | 'Objects & Scene'
  | 'Style & Transformation'
  | 'Text & Logos'
  | 'Design & Mockups'
  | 'Real World & AR'
  | 'Advanced Composition';

export interface TextInputDef {
  id: string;
  label: string;
  placeholder: string;
  type: 'text' | 'combobox';
  options?: string[];
}

export interface Concept {
  prompt: string;
  styles: string[];
}

export interface Tool {
  id:string;
  name: string;
  description: string;
  emoji: string;
  category: ToolCategory;
  prompt: string;
  requiresSecondaryImage?: boolean;
  conflictsWith?: string[];
  loadingMessage?: string;
  getPrompt?: (inputs: Record<string, string>) => string;
  inputs?: TextInputDef[];
  isConceptGenerator?: boolean;
  isSceneComposer?: boolean;
  isAdvancedMixer?: boolean;
}
