import {AVATAR_SECTION_CONFIGS} from './avatarConfig';
import {VOICE_EVALUATION_SCRIPT} from './voiceConfig';

function normalizeSpeechKey(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

const BUNDLED_ENTRIES: Array<[string, string]> = [
  // 7 Portfolio Section Introductions
  [AVATAR_SECTION_CONFIGS.home.speech, '/voice-pack/section-home.mp3'],
  [AVATAR_SECTION_CONFIGS.about.speech, '/voice-pack/section-about.mp3'],
  [AVATAR_SECTION_CONFIGS.skills.speech, '/voice-pack/section-skills.mp3'],
  [AVATAR_SECTION_CONFIGS.projects.speech, '/voice-pack/section-projects.mp3'],
  [AVATAR_SECTION_CONFIGS.experience.speech, '/voice-pack/section-experience.mp3'],
  [
    AVATAR_SECTION_CONFIGS['beyond-the-code'].speech,
    '/voice-pack/section-beyond-the-code.mp3',
  ],
  [AVATAR_SECTION_CONFIGS.contact.speech, '/voice-pack/section-contact.mp3'],

  // 6 Beyond-the-Code Hobby Reactions
  [
    'Football is one of my favorite ways to unwind outside coding—hit Replay anytime to watch it again.',
    '/voice-pack/hobby-football.mp3',
  ],
  [
    'Cricket is one of my favorite ways to unwind outside coding—hit Replay anytime to watch it again.',
    '/voice-pack/hobby-cricket.mp3',
  ],
  [
    'Travelling is one of my favorite ways to unwind outside coding—hit Replay anytime to watch it again.',
    '/voice-pack/hobby-travelling.mp3',
  ],
  [
    'Technology & AI is one of my favorite ways to unwind outside coding—hit Replay anytime to watch it again.',
    '/voice-pack/hobby-technology-ai.mp3',
  ],
  [
    'Music is one of my favorite ways to unwind outside coding—hit Replay anytime to watch it again.',
    '/voice-pack/hobby-music.mp3',
  ],
  [
    'Poetry is one of my favorite ways to unwind outside coding—hit Replay anytime to watch it again.',
    '/voice-pack/hobby-poetry.mp3',
  ],

  // 5 Featured Project Reactions
  [
    'Take a look at Subpilot—you can inspect its stack, highlights, and live links here.',
    '/voice-pack/project-subpilot.mp3',
  ],
  [
    'Take a look at CafeOS—you can inspect its stack, highlights, and live links here.',
    '/voice-pack/project-cafeos.mp3',
  ],
  [
    'Take a look at QuantumHost—you can inspect its stack, highlights, and live links here.',
    '/voice-pack/project-quantumhost.mp3',
  ],
  [
    'Take a look at Mivo—you can inspect its stack, highlights, and live links here.',
    '/voice-pack/project-mivo.mp3',
  ],
  [
    'Take a look at Digital Diya—you can inspect its stack, highlights, and live links here.',
    '/voice-pack/project-digital-diya.mp3',
  ],

  // Full Portfolio Sample Intro
  [VOICE_EVALUATION_SCRIPT, '/voice-pack/sample-intro.mp3'],
];

const VOICE_PACK_MAP = new Map<string, string>(
  BUNDLED_ENTRIES.map(([text, url]) => [normalizeSpeechKey(text), url])
);

export function getBundledVoicePackUrl(text: string): string | null {
  return VOICE_PACK_MAP.get(normalizeSpeechKey(text)) ?? null;
}
