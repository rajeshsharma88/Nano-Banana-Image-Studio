import { Tool, ImageRole } from './types';

const STYLE_OPTIONS = [
  '2D whimsical hand-drawn anime',
  'Oil painting',
  'Watercolor painting',
  'Pencil sketch',
  'High-contrast black & white photo',
  'Vintage sepia photo',
  'Pop art',
  '3D render',
  'Pixel art',
  'Claymation',
  'Cyberpunk neon',
  'Gritty noir comic',
  'Studio Ghibli movie scene',
];

export const IMAGE_ROLES: { value: ImageRole, label: string, description: string }[] = [
    { value: 'Subject', label: '👤 Subject', description: 'This image contains the main character, person, or object of focus.' },
    { value: 'Pose Reference', label: '🤸 Pose Reference', description: 'Use the pose from this image for the main subject. The reference can be a photo, a mannequin, or a drawing.' },
    { value: 'Style Reference', label: '🎨 Style Reference', description: 'Apply the artistic style, color palette, and mood of this image to the final creation.' },
    { value: 'Scene / Background', label: '🏞️ Scene / Background', description: 'Use this image as the background or environment for the final scene.' },
    { value: 'Object to Include', label: '📦 Object to Include', description: 'Take the main object from this image and place it into the final scene.' },
    { value: 'Composition Guide', label: '📐 Composition Guide', description: 'Use this image as a rough guide for the layout and placement of elements. This could be a sketch or a wireframe.' },
    { value: 'Texture / Pattern', label: '🎨 Texture / Pattern', description: 'Apply the texture or pattern from this image to a surface or object in the final scene.' },
];


export const ALL_TOOLS: Tool[] = [
  // People & Characters
  {
    id: 'blend-people',
    name: 'Blend People',
    description: 'Combines two people, character, or main object/subject into a single image, like a selfie.',
    emoji: '👥',
    category: 'People & Characters',
    prompt: 'Create a new image of the two people, character, or main object/subject from the provided images together, taking a selfie at a fancy gala.',
    requiresSecondaryImage: true,
  },
  {
    id: 'remove-people',
    name: 'Remove People',
    description: 'Removes all people, character, or object/subject mentioned from the background of an image.',
    emoji: '🚶‍♂️➡️',
    category: 'People & Characters',
    prompt: 'Remove all the people, character, or object/subject mentioned from this image, leaving only the scenery.',
    conflictsWith: ['professional-headshot', 'extend-headshot', 'virtual-try-on', 'new-hairstyle', 'magazine-cover', 'movie-poster', 'wanted-poster'],
  },
  {
    id: 'rotate-subject',
    name: 'Change Camera Angle',
    description: 'Changes the camera angle to view the subject from different perspectives.',
    emoji: '🔄',
    category: 'People & Characters',
    prompt: '',
    getPrompt: (inputs) => `Change the camera angle to a ${inputs.angle || 'side profile view'} of the person.`,
    inputs: [{
        id: 'angle',
        label: 'Camera Angle',
        placeholder: 'Select an angle',
        type: 'combobox',
        options: [
            'Side Profile',
            'From Above (Bird\'s Eye)',
            'From Below (Worm\'s Eye)',
            'Dramatic Low Angle',
            'Dutch Angle',
            'Fisheye Lens',
        ],
    }]
  },
  {
    id: 'professional-headshot',
    name: 'Professional Headshot',
    description: 'Turns a casual photo into a high-quality studio headshot.',
    emoji: '👔',
    category: 'People & Characters',
    prompt: '',
    getPrompt: (inputs) => `Create a professional, studio-quality headshot of this person, character, or main object/subject in frame. They should be wearing ${inputs.attire || 'business casual attire'} against a ${inputs.background || 'clean, neutral background'}.`,
    inputs: [
        {
            id: 'attire',
            label: 'Attire',
            placeholder: 'e.g., a black turtleneck',
            type: 'text',
        },
        {
            id: 'background',
            label: 'Background',
            placeholder: 'Select or type a background',
            type: 'combobox',
            options: [
                'Clean, neutral studio background',
                'Outdoor with bokeh',
                'Modern office setting',
                'Urban brick wall',
            ]
        }
    ],
    loadingMessage: 'Perfecting your portrait...',
    conflictsWith: ['remove-people'],
  },
  {
    id: 'extend-headshot',
    name: 'Full Body Image',
    description: 'Extends a headshot or portrait to a full-body photo.',
    emoji: '🧍',
    category: 'People & Characters',
    prompt: 'Create a full body professional photo of this person, character, or main object/subject in frame based on the provided headshot.',
    conflictsWith: ['remove-people'],
  },
  {
    id: 'virtual-try-on',
    name: 'Virtual Outfit Try-On',
    description: 'See how you would look in a different outfit.',
    emoji: '👕',
    category: 'People & Characters',
    prompt: 'Take the person, character, or main object/subject in frame from the first image and give them the outfit from the second image. The final image should be the person from the first image wearing the clothes of the person in the second.',
    requiresSecondaryImage: true,
  },
  {
    id: 'new-hairstyle',
    name: 'Try a New Hairstyle',
    description: 'Give the person in the image a different hairstyle.',
    emoji: '💇‍♀️',
    category: 'People & Characters',
    prompt: '',
    getPrompt: (inputs) => `Give this person, character, or main object/subject in frame a ${inputs.hairstyle || 'colorful mohawk'}.`,
    inputs: [{
      id: 'hairstyle',
      label: 'Hairstyle Description',
      placeholder: 'e.g., long curly red hair',
      type: 'text'
    }]
  },
  {
    id: 'magazine-cover',
    name: 'Magazine Cover',
    description: 'Put the subject on the cover of a magazine.',
    emoji: '📖',
    category: 'People & Characters',
    prompt: '',
    getPrompt: (inputs) => `Put this person, character, or main object/subject in frame on the cover of "${inputs.title || 'Vogue'}" magazine. The main headline is "${inputs.headline || 'The Power of Style'}".`,
    inputs: [
        {
            id: 'title',
            label: 'Magazine Title',
            placeholder: 'Select or type a title',
            type: 'combobox',
            options: ['Vogue', 'TIME', 'Wired', 'National Geographic', 'Rolling Stone']
        },
        {
            id: 'headline',
            label: 'Main Headline',
            placeholder: 'e.g., The Future is Now',
            type: 'text',
        }
    ],
  },
  {
    id: 'movie-poster',
    name: 'Movie Poster',
    description: 'Turn the image into a cinematic movie poster.',
    emoji: '🎬',
    category: 'People & Characters',
    prompt: '',
    getPrompt: (inputs) => `Create an epic ${inputs.genre || 'action movie'} poster featuring this person, character, or main object/subject in frame. The movie is called "${inputs.title || 'Gemini Rising'}".`,
    inputs: [
        {
            id: 'title',
            label: 'Movie Title',
            placeholder: 'e.g., Gemini Rising',
            type: 'text',
        },
        {
            id: 'genre',
            label: 'Genre',
            placeholder: 'Select or type a genre',
            type: 'combobox',
            options: ['Sci-Fi Thriller', 'Romantic Comedy', 'Indie Drama', 'Horror', 'Epic Action']
        }
    ]
  },
  {
    id: 'wanted-poster',
    name: 'Wanted Poster',
    description: 'Create a Wild West-style wanted poster.',
    emoji: '🤠',
    category: 'People & Characters',
    prompt: '',
    getPrompt: (inputs) => `Create a Wild West style "WANTED" poster for this person, character, or main object/subject in frame. Include funny text about their "crimes", such as being wanted "${inputs.crimes || 'for stealing all the cookies'}".`,
    inputs: [{
        id: 'crimes',
        label: 'Alleged "Crimes"',
        placeholder: 'e.g., for being too awesome',
        type: 'text'
    }]
  },
  {
    id: 'character-consistency',
    name: 'Consistent Character Scene',
    description: 'Place the person, character, or main object/subject in frame in a new scene while keeping them consistent.',
    emoji: '👽',
    category: 'People & Characters',
    prompt: '',
    getPrompt: (inputs) => `Place the person, character, or main object/subject in frame from the image into a new scene where they are ${inputs.scene || 'riding a bike'}.`,
    inputs: [{
      id: 'scene',
      label: 'New Scene Description',
      placeholder: 'e.g., riding a bike',
      type: 'text'
    }]
  },
  // Objects & Scene
  {
    id: 'remove-object',
    name: 'Remove Object',
    description: 'Removes a specified object from the scene.',
    emoji: '🚫',
    category: 'Objects & Scene',
    prompt: '',
    getPrompt: (inputs) => `Using the provided image, please remove the ${inputs.object || 'main object in the foreground'} from the scene.`,
    inputs: [{
      id: 'object',
      label: 'Object to Remove',
      placeholder: 'e.g., the red car',
      type: 'text'
    }]
  },
  {
    id: 'replace-object',
    name: 'Replace Object',
    description: 'Replaces an object in the image with something else.',
    emoji: '📱➡️🍌',
    category: 'Objects & Scene',
    prompt: '',
    getPrompt: (inputs) => `Replace the main object in the foreground with a ${inputs.replacement || 'banana'}.`,
    inputs: [{
      id: 'replacement',
      label: 'Replacement Object',
      placeholder: 'e.g., a banana',
      type: 'text'
    }]
  },
  {
    id: 'change-location',
    name: 'Change Location',
    description: 'Moves the subject to a completely new location.',
    emoji: '🏞️',
    category: 'Objects & Scene',
    prompt: '',
    getPrompt: (inputs) => `Place the subject of this photo into a new location: ${inputs.location || 'a monkey enclosure at the zoo'}.`,
    inputs: [{
      id: 'location',
      label: 'New Location',
      placeholder: 'e.g., the surface of Mars',
      type: 'text'
    }]
  },
  {
    id: 'change-object-color',
    name: 'Change Object Color',
    description: 'Change the color of a specific object in the image.',
    emoji: '🎨',
    category: 'Objects & Scene',
    prompt: '',
    getPrompt: (inputs) => `Change the color of the main person, character, or main object/subject in frame in the image to ${inputs.color || 'purple'}.`,
    inputs: [{
      id: 'color',
      label: 'New Color',
      placeholder: 'e.g., vibrant purple',
      type: 'text'
    }]
  },
  {
    id: 'style-portion',
    name: 'Style a Portion of Image',
    description: 'Apply a style to just one part of the image.',
    emoji: '🍜',
    category: 'Objects & Scene',
    prompt: '',
    getPrompt: (inputs) => `Make only the ${inputs.object || 'main subject'} look like ${inputs.style || 'a 2D whimsical hand-drawn anime'}. Keep everything else photorealistic.`,
    inputs: [
      {
        id: 'object',
        label: 'Object/Area to Style',
        placeholder: 'e.g., the man\'s jacket',
        type: 'text',
      },
      {
        id: 'style',
        label: 'New Style',
        placeholder: 'e.g., Oil painting',
        type: 'combobox',
        options: STYLE_OPTIONS,
      }
    ]
  },
  {
    id: 'deconstructed-view',
    name: 'Deconstructed View',
    description: 'Creates a deconstructed or "exploded" view of an object.',
    emoji: '💥',
    category: 'Objects & Scene',
    prompt: '',
    getPrompt: (inputs) => `Create a ${inputs.style || 'technical blueprint'} deconstructed, exploded view of the object in this image, showing its inner parts.`,
    inputs: [{
      id: 'style',
      label: 'Deconstruction Style',
      placeholder: 'Select a style',
      type: 'combobox',
      options: [
        'Technical Blueprint',
        'Artistic Explosion',
        'Floating Components',
        'Wireframe Overlay',
      ]
    }]
  },
  // Style & Transformation
  {
    id: 'colorize',
    name: 'Colorize Image',
    description: 'Adds color to a black and white photo.',
    emoji: '🌈',
    category: 'Style & Transformation',
    prompt: 'Colorize this black and white image with realistic, natural colors.',
    conflictsWith: ['black-and-white'],
  },
  {
    id: 'black-and-white',
    name: 'Black & White',
    description: 'Converts an image to a high-contrast black and white photo.',
    emoji: '⚪️',
    category: 'Style & Transformation',
    prompt: 'Convert this image to a high-contrast, dramatic black and white photograph.',
    conflictsWith: ['colorize', 'vibrant-colors'],
  },
  {
    id: 'vibrant-colors',
    name: 'Make Colors Vibrant',
    description: 'Enhances the colors in an image to be more vibrant and modern.',
    emoji: '✨',
    category: 'Style & Transformation',
    prompt: 'Make the colors in this image more vibrant, colorful, and modern.',
    conflictsWith: ['black-and-white'],
  },
  {
    id: 'change-perspective',
    name: 'Change Perspective',
    description: 'Changes the camera perspective (e.g., to a top-down view).',
    emoji: '👁️',
    category: 'Style & Transformation',
    prompt: '',
    getPrompt: (inputs) => `Change the perspective of this image to a ${inputs.perspective || 'top-down, bird\'s eye view'} of the scene.`,
    inputs: [{
      id: 'perspective',
      label: 'New Perspective',
      placeholder: 'Select a perspective',
      type: 'combobox',
      options: [
        'Top-down, bird\'s eye view',
        'Low-angle, worm\'s eye view',
        'Isometric view',
        'Wide-angle fisheye lens effect'
      ]
    }]
  },
  {
    id: 'make-older',
    name: 'Age Image (by Decade)',
    description: 'Makes a new photo look like it was taken in a past decade.',
    emoji: '🕰️',
    category: 'Style & Transformation',
    prompt: '',
    getPrompt: (inputs) => `Change this photo to an image that looks like it was taken in the ${inputs.decade || '1940s'}. Change any outfits to look similar to what people from that era would wear.`,
    inputs: [{
      id: 'decade',
      label: 'Decade',
      placeholder: 'e.g., 1980s',
      type: 'combobox',
      options: [
        '1920s',
        '1950s',
        '1970s',
        '1980s',
        '1990s',
      ]
    }]
  },
  {
    id: 'change-style-text',
    name: 'Change Style (Text)',
    description: 'Change the artistic style of the image based on a description.',
    emoji: '🎭',
    category: 'Style & Transformation',
    prompt: '',
    getPrompt: (inputs) => `Change the style of this image to look like ${inputs.style || 'a Studio Ghibli movie'}.`,
    inputs: [{
      id: 'style',
      label: 'Artistic Style',
      placeholder: 'e.g., a gritty noir comic',
      type: 'text'
    }]
  },
  {
    id: 'change-style-image',
    name: 'Transfer Style (Image)',
    description: 'Applies the artistic style of a second image to the first.',
    emoji: '🖼️➡️🎨',
    category: 'Style & Transformation',
    prompt: 'Transform the first photograph into the artistic style of the second image. Preserve the original composition but render it with the new style.',
    requiresSecondaryImage: true,
  },
  {
    id: 'isometric-view',
    name: 'Isometric View',
    description: 'Converts a photo of a building into an isometric illustration.',
    emoji: '🏛️',
    category: 'Style & Transformation',
    prompt: 'Make this image into a daytime, isometric view of the building only. Exclude surrounding elements.',
  },
  {
    id: 'coloring-page',
    name: 'Create Coloring Page',
    description: 'Turns an image into a black and white coloring book outline.',
    emoji: '🖍️',
    category: 'Style & Transformation',
    prompt: 'Convert this image into a black and white outline for a coloring book.',
  },
  {
    id: 'make-drawing-real',
    name: 'Make Drawing Realistic',
    description: 'Turns a child-like drawing into a photorealistic image.',
    emoji: '✍️➡️📷',
    category: 'Style & Transformation',
    prompt: 'Convert this drawing into a photorealistic image.',
    loadingMessage: 'Bringing imagination to life...',
  },
  {
    id: 'behind-the-scenes',
    name: 'Behind-the-Scenes View',
    description: 'Creates a behind-the-scenes shot of a movie still.',
    emoji: '🎥',
    category: 'Style & Transformation',
    prompt: 'Create the behind-the-scenes view of them shooting this movie scene. Show cameras, green screens, and lighting rigs.',
  },
  // Text & Logos
  {
    id: 'add-text',
    name: 'Add Text',
    description: 'Adds text to the image.',
    emoji: '✍️',
    category: 'Text & Logos',
    prompt: '',
    getPrompt: (inputs) => `Add the text "${inputs.text || 'Hello World'}" to the image.`,
    inputs: [{
      id: 'text',
      label: 'Text to Add',
      placeholder: 'Your text here',
      type: 'text'
    }]
  },
  {
    id: 'change-text',
    name: 'Change Existing Text',
    description: 'Changes text that already exists in an image (e.g., on a sign).',
    emoji: '🔄',
    category: 'Text & Logos',
    prompt: '',
    getPrompt: (inputs) => `Change the most prominent text in the image to say "${inputs.newText || 'Nano Banana!'}"`,
    inputs: [{
      id: 'newText',
      label: 'New Text',
      placeholder: 'The new text',
      type: 'text'
    }]
  },
  {
    id: 'replace-logo',
    name: 'Replace Logo',
    description: 'Swaps an existing logo in an image with a new one.',
    emoji: '🔄',
    category: 'Text & Logos',
    prompt: 'Take the first image and replace the logo in it with the logo from the second image. Ensure the features of the person remain completely unchanged.',
    requiresSecondaryImage: true,
  },
  // Design & Mockups
  {
    id: 'branded-tshirt',
    name: 'Branded T-Shirt',
    description: 'Generate a t-shirt with a logo on it.',
    emoji: '👕',
    category: 'Design & Mockups',
    prompt: '',
    getPrompt: (inputs) => `Generate a photorealistic image of ${inputs.person || 'a person'} wearing a ${inputs.color || 'white'} t-shirt with the provided logo on it.`,
    inputs: [
      {
        id: 'person',
        label: 'Person Description',
        placeholder: 'e.g., a young woman smiling',
        type: 'text',
      },
      {
        id: 'color',
        label: 'T-Shirt Color',
        placeholder: 'Select or type a color',
        type: 'combobox',
        options: ['White', 'Black', 'Heather Gray', 'Navy Blue', 'Red']
      }
    ]
  },
  {
    id: 'perfume-bottle',
    name: 'Perfume Bottle Mockup',
    description: 'Create a realistic perfume bottle with a logo.',
    emoji: '🧴',
    category: 'Design & Mockups',
    prompt: '',
    getPrompt: (inputs) => `Create a photorealistic, high-end perfume bottle with this logo on it. The bottle should be in a ${inputs.style || 'minimalist'} style. The perfume is called "${inputs.name || 'Essence of Future'}".`,
    inputs: [
      {
        id: 'name',
        label: 'Product Name',
        placeholder: 'e.g., Starlight',
        type: 'text',
      },
      {
        id: 'style',
        label: 'Bottle Style',
        placeholder: 'Select or type a style',
        type: 'combobox',
        options: ['Minimalist', 'Art Deco', 'Gothic', 'Vintage Apothecary', 'Modern & Sleek']
      }
    ]
  },
  {
    id: 'design-business-card',
    name: 'Design Business Card',
    description: 'Mock up a professional business card with a logo and text.',
    emoji: '📇',
    category: 'Design & Mockups',
    prompt: '',
    getPrompt: (inputs) => `Mock up a ${inputs.style || 'professional'} business card with this logo on it. It should have the name "${inputs.name || 'Alex Doe'}" and the title/contact "${inputs.contact || 'CEO, Gemini Corp'}".`,
    inputs: [
      {
        id: 'name',
        label: 'Name on Card',
        placeholder: 'e.g., Alex Doe',
        type: 'text',
      },
      {
        id: 'contact',
        label: 'Title / Contact Info',
        placeholder: 'e.g., CEO, Gemini Corp',
        type: 'text',
      },
      {
        id: 'style',
        label: 'Card Style',
        placeholder: 'Select or type a style',
        type: 'combobox',
        options: ['Minimalist & Clean', 'Corporate & Bold', 'Tech Startup', 'Luxury & Elegant', 'Creative & Colorful']
      }
    ]
  },
  {
    id: 'website-mockup',
    name: 'Website Mockup',
    description: 'Create a landing page mockup for a website.',
    emoji: '💻',
    category: 'Design & Mockups',
    prompt: '',
    getPrompt: (inputs) => `Mockup a landing page for a site called ${inputs.name || 'Future Tools'}. Use the logo in the image provided. The site should be in a ${inputs.theme || 'modern tech'} style and focused on promoting the latest AI technology.`,
    inputs: [
      {
        id: 'name',
        label: 'Site Name',
        placeholder: 'e.g., Future Tools',
        type: 'text',
      },
      {
        id: 'theme',
        label: 'Site Theme',
        placeholder: 'Select or type a theme',
        type: 'combobox',
        options: ['Modern Tech', 'E-commerce', 'Portfolio', 'SaaS', 'Health & Wellness']
      }
    ]
  },
  {
    id: 'banner-ad',
    name: 'Create Banner Ad',
    description: 'Generate an online banner ad for a product.',
    emoji: '📢',
    category: 'Design & Mockups',
    prompt: '',
    getPrompt: (inputs) => `Create a professional online banner ad that promotes the product in the provided image. Include the text "${inputs.copy || 'Limited Time Offer'}". The call-to-action button should say "${inputs.button || 'Shop Now'}".`,
    inputs: [
      {
        id: 'copy',
        label: 'Ad Copy',
        placeholder: 'e.g., Limited Time Offer',
        type: 'text'
      },
      {
        id: 'button',
        label: 'Button Text',
        placeholder: 'e.g., Learn More',
        type: 'text'
      }
    ]
  },
  {
    id: 'youtube-thumbnail',
    name: 'YouTube Thumbnail',
    description: 'Create a clickbaity YouTube thumbnail.',
    emoji: '📺',
    category: 'Design & Mockups',
    prompt: '',
    getPrompt: (inputs) => `Create a clickbait YouTube thumbnail that includes the person, character, or main object/subject in frame in the image provided. They should be making a ${inputs.expression || 'surprised'} face. The thumbnail should be for a video about "${inputs.topic || 'AI image generation'}".`,
    inputs: [
      {
        id: 'topic',
        label: 'Video Topic',
        placeholder: 'e.g., I tried the world\'s hottest pepper',
        type: 'text'
      },
      {
        id: 'expression',
        label: 'Subject\'s Expression',
        placeholder: 'Select or type an expression',
        type: 'combobox',
        options: ['Surprised', 'Shocked', 'Excited', 'Serious', 'Humorous', 'Angry']
      }
    ]
  },
  // Real World & AR
  {
    id: 'landscape-design',
    name: 'Landscape Design',
    description: 'Redesign a backyard with beautiful landscaping.',
    emoji: '🌳',
    category: 'Real World & AR',
    prompt: 'Add beautiful, lush landscaping to this yard. Include a stone path, colorful flowers, and some small trees.',
    loadingMessage: 'Planting new ideas...',
  },
  {
    id: 'interior-design',
    name: 'Interior Design',
    description: 'Redesign the interior of a room.',
    emoji: '🛋️',
    category: 'Real World & AR',
    prompt: 'Redesign this room in a modern Scandinavian style. Change the sofa to a light gray color and add some minimalist art to the walls.',
  },
  {
    id: 'annotate-location',
    name: 'Annotate Location',
    description: 'Highlight and annotate points of interest in a photo.',
    emoji: '📍',
    category: 'Real World & AR',
    prompt: 'You are a location-based AR experience generator. Highlight the main point of interest in this image and annotate it with relevant information.',
  },
  {
    id: 'explore-vantage',
    name: 'Explore Vantage Point',
    description: 'Show what can be seen from a specific point in an image.',
    emoji: '🔭',
    category: 'Real World & AR',
    prompt: 'Show me what the red arrow in this image would see. Generate a new image from that perspective.',
  },
  // Composition & Framing
  {
    id: 'rule-of-thirds',
    name: 'Rule of Thirds',
    description: 'Activate a grid to recompose your image by moving the subject to a key intersection point.',
    emoji: '📏',
    category: 'Composition & Framing',
    prompt: '', // This is handled interactively
  },
  {
    id: 'golden-ratio',
    name: 'Golden Ratio',
    description: 'Use the divine proportion to compose your image with a Phi grid.',
    emoji: '🌀',
    category: 'Composition & Framing',
    prompt: '', // This is handled interactively
  },
  {
    id: 'auto-compose',
    name: 'Auto-Compose',
    description: 'Let AI analyze your image and automatically apply the rule of thirds for the most dynamic composition.',
    emoji: '🪄',
    category: 'Composition & Framing',
    prompt: "Analyze this image and recompose it using the rule of thirds for the most visually appealing and dynamic result. Consider the subject's gaze and direction of movement to create a compelling composition.",
    loadingMessage: 'Analyzing composition...',
  },
  {
    id: 'leading-lines',
    name: 'Enhance Leading Lines',
    description: 'Strengthen natural lines in the photo to draw the viewer\'s eye to the subject.',
    emoji: '🛤️',
    category: 'Composition & Framing',
    prompt: 'Analyze this image and strengthen the leading lines to guide the viewer\'s eye towards the main subject. Enhance the composition by emphasizing natural paths, roads, or architectural lines to create a strong sense of depth and focus.',
    loadingMessage: 'Enhancing perspective...',
  },
   {
    id: 'align-eyes',
    name: 'Align Eyes',
    description: 'Adjusts the framing of a portrait to place the subject\'s eyes on the top third line.',
    emoji: '👁️',
    category: 'Composition & Framing',
    prompt: 'Adjust the framing of this portrait so the subject\'s eyes fall directly on the upper horizontal line of the rule of thirds grid. This will create a more engaging and professional composition.',
    loadingMessage: 'Aligning subject\'s eyes...',
  },
  // Advanced Composition
  {
    id: 'scene-composer',
    name: 'Scene Composer',
    description: 'Compose a scene by combining a subject, a pose, and a background from three different images.',
    emoji: '🎭',
    category: 'Advanced Composition',
    prompt: '', // Handled specially
    isSceneComposer: true,
    loadingMessage: 'Composing your scene...',
  },
  {
    id: 'advanced-mixer',
    name: 'Advanced Mixer',
    description: 'Combine 1-7 images with assigned roles (Subject, Style, Scene, etc.) for ultimate creative control.',
    emoji: '🧪',
    category: 'Advanced Composition',
    prompt: '', // Handled specially
    isAdvancedMixer: true,
    loadingMessage: 'Mixing your creation...',
  },
  {
    id: 'image-annotations',
    name: 'Edit with Annotations',
    description: 'Completes prompts written directly on an image.',
    emoji: '📝',
    category: 'Advanced Composition',
    prompt: 'Complete the prompts written inside the image. Create a cohesive final scene.',
  },
  {
    id: 'multi-image-prompt',
    name: 'Collage to Scene',
    description: 'Combines multiple items from a collage into one new scene.',
    emoji: '🖼️',
    category: 'Advanced Composition',
    prompt: 'Create a single, cohesive image of a desk that has all of the items from the provided collage neatly organized on top of it.',
  },
  {
    id: 'stick-figure-pose',
    name: 'Pose with Stick Figures',
    description: 'Pose characters from two images based on a stick figure drawing.',
    emoji: '🤸',
    category: 'Advanced Composition',
    prompt: 'Recreate the scene from the stick figure drawing (image 3) using the characters from the first two images. The character from image 1 should be on the left, and the character from image 2 should be on the right.',
    requiresSecondaryImage: true,
  },
  {
    id: 'split-screen-concept-generator',
    name: 'Split-Screen Concept Generator',
    description: 'Let AI brainstorm detailed split-screen image prompts based on a theme.',
    emoji: '🎭',
    category: 'Advanced Composition',
    prompt: '', // This tool has a custom workflow
    isConceptGenerator: true,
    loadingMessage: 'Brainstorming creative concepts...',
    inputs: [
      {
        id: 'theme',
        label: 'Comparison or Theme',
        placeholder: 'e.g., Order vs Chaos, Slow vs Fast Shutter',
        type: 'text'
      },
      {
        id: 'textStyle',
        label: 'Text Style in Image',
        placeholder: 'Select a text style',
        type: 'combobox',
        options: [
            'Descriptive Captions',
            'Simple Labels',
            'Creative Slogan',
            'AI\'s Choice',
            'No Text'
        ]
      }
    ]
  },
];
