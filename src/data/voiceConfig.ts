export type VoiceDeliveryContextId =
  | 'home'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'beyond-the-code'
  | 'contact'
  | 'sample';

export type VoiceStylePresetId = 'conversational' | 'studio';

export interface VoiceSectionExpression {
  id: VoiceDeliveryContextId;
  label: string;
  toneSummary: string;
  deliveryPrompt: string;
}

export interface VoiceStylePreset {
  id: VoiceStylePresetId;
  label: string;
  description: string;
  styleDirection: string;
}

export const PRATIK_VOICE_IDENTITY = {
  cacheVersion: 'tts-v2',
  model: 'gemini-3.8-flash-tts',
  prebuiltVoiceName: 'Fenrir',
  speakerName: 'Pratik Ghosh',
  accentLabel: 'Natural Indian English',
  voiceTypeLabel: 'Adult Male · Gemini Voice Design (Fenrir)',
  maxSpeechChars: 900,
  basePersonaPrompt:
    "Natural adult male Indian English speaker in his mid-20s to early-30s, representing software developer Pratik Ghosh. Warm, naturally deep, resonant chest voice with organic vocal richness—never artificially lowered, never over-boosted bass, and free of metallic or robotic artifacts. Neutral, internationally clear Indian English pronunciation with authentic natural Indian rhythm; pronounce the name 'Pratik Ghosh' naturally and articulate technical terms cleanly. Calm, composed, confident, friendly, and approachable speaking style at a moderate conversational pace with subtle natural pauses and smooth sentence endings.",
} as const;

export const VOICE_STYLE_PRESETS: Record<VoiceStylePresetId, VoiceStylePreset> = {
  conversational: {
    id: 'conversational',
    label: 'Warm Conversational',
    description: 'Default live avatar voice—natural, relaxed, and approachable developer tone.',
    styleDirection:
      'Speak as a friendly software developer introducing his own work: relaxed conversational rhythm, subtle emotional warmth, effortless breathing pauses, never theatrical or radio-announcer style.',
  },
  studio: {
    id: 'studio',
    label: 'Focused Crisp Delivery',
    description: 'Same adult male speaker with slightly tighter pacing and crisp technical articulation.',
    styleDirection:
      'Maintain the exact same warm adult male Indian English speaker identity, with slightly crisper articulation on technical terminology and measured, confident pacing.',
  },
};

export const VOICE_SECTION_EXPRESSIONS: Record<
  VoiceDeliveryContextId,
  VoiceSectionExpression
> = {
  home: {
    id: 'home',
    label: 'Home',
    toneSummary: 'Friendly, confident introduction',
    deliveryPrompt:
      'Friendly, confident, and welcoming introduction inviting visitors into the portfolio.',
  },
  about: {
    id: 'about',
    label: 'About',
    toneSummary: 'Relaxed, conversational explanation',
    deliveryPrompt:
      'Relaxed, thoughtful, conversational explanation sharing background and engineering focus.',
  },
  skills: {
    id: 'skills',
    label: 'Skills',
    toneSummary: 'Clear and informative delivery',
    deliveryPrompt:
      'Clear, well-paced, and informative delivery presenting core technologies and tools.',
  },
  projects: {
    id: 'projects',
    label: 'Projects',
    toneSummary: 'Enthusiastic yet professional',
    deliveryPrompt:
      'Enthusiastic yet composed and professional explanation highlighting built software projects.',
  },
  experience: {
    id: 'experience',
    label: 'GitHub & Journey',
    toneSummary: 'Confident and informative',
    deliveryPrompt:
      'Confident, grounded, and informative delivery sharing academic milestones and GitHub activity.',
  },
  'beyond-the-code': {
    id: 'beyond-the-code',
    label: 'Hobbies',
    toneSummary: 'Relaxed and expressive',
    deliveryPrompt:
      'Relaxed, warm, and naturally expressive tone sharing creative hobbies outside programming.',
  },
  contact: {
    id: 'contact',
    label: 'Contact',
    toneSummary: 'Warm and welcoming',
    deliveryPrompt:
      'Warm, approachable, and genuinely welcoming closing note inviting collaboration.',
  },
  sample: {
    id: 'sample',
    label: 'Portfolio Sample',
    toneSummary: 'Balanced full introduction',
    deliveryPrompt:
      'Warm, calm, confident full portfolio introduction with natural breath pauses between paragraphs.',
  },
};

export const VOICE_EVALUATION_SCRIPT =
  "Hey, I'm Pratik Ghosh. Welcome to my portfolio.\n\n" +
  "I'm an aspiring software developer with a strong interest in technology, software engineering, and artificial intelligence.\n\n" +
  "I enjoy exploring new ideas, building digital products, and turning creative concepts into practical solutions.\n\n" +
  "Take a look around, explore my projects, and get to know a little more about me.\n\n" +
  'Thanks for visiting!';

export function sanitizeVoiceContextId(raw: unknown): VoiceDeliveryContextId {
  if (typeof raw === 'string' && raw in VOICE_SECTION_EXPRESSIONS) {
    return raw as VoiceDeliveryContextId;
  }
  return 'home';
}

export function sanitizeVoicePresetId(raw: unknown): VoiceStylePresetId {
  if (typeof raw === 'string' && raw in VOICE_STYLE_PRESETS) {
    return raw as VoiceStylePresetId;
  }
  return 'conversational';
}

export function buildTtsStylePrompt(
  sectionId: VoiceDeliveryContextId = 'home',
  presetId: VoiceStylePresetId = 'conversational'
): string {
  const section = VOICE_SECTION_EXPRESSIONS[sectionId];
  const preset = VOICE_STYLE_PRESETS[presetId];
  return `${PRATIK_VOICE_IDENTITY.basePersonaPrompt} ${preset.styleDirection} Section delivery expression (${section.label}): ${section.deliveryPrompt}`;
}
