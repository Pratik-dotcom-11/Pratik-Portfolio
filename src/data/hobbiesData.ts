export type HobbyId =
  | 'football'
  | 'cricket'
  | 'travelling'
  | 'technology-ai'
  | 'music'
  | 'poetry';

export interface HobbyItem {
  id: HobbyId;
  indexLabel: string;
  title: string;
  subtitle: string;
  description: string;
  accentColor: string;
}

export const HOBBY_SCENES: HobbyItem[] = [
  {
    id: 'football',
    indexLabel: '01',
    title: 'Football',
    subtitle: 'Teamwork & Matchday Energy',
    description: 'A passion for the game, movement, teamwork, and competition.',
    accentColor: '#059669',
  },
  {
    id: 'cricket',
    indexLabel: '02',
    title: 'Cricket',
    subtitle: 'Strategy & Execution',
    description: 'Enjoying the sport, its strategy, and the excitement of the game.',
    accentColor: '#D97706',
  },
  {
    id: 'travelling',
    indexLabel: '03',
    title: 'Travelling',
    subtitle: 'New Horizons & Perspectives',
    description: 'Exploring new places, landscapes, cultures, and stories beyond the screen.',
    accentColor: '#0284C7',
  },
  {
    id: 'technology-ai',
    indexLabel: '04',
    title: 'Technology & AI',
    subtitle: 'Emerging Systems & Craft',
    description: 'Exploring emerging technologies, AI tools, and building digital products.',
    accentColor: '#6455E8',
  },
  {
    id: 'music',
    indexLabel: '05',
    title: 'Music',
    subtitle: 'Soundwaves & Discovery',
    description: 'Listening to music, discovering artists, and enjoying different genres.',
    accentColor: '#8B5CF6',
  },
  {
    id: 'poetry',
    indexLabel: '06',
    title: 'Poetry',
    subtitle: 'Rhythm, Imagery & Emotion',
    description: 'Writing and reading verse—finding clarity, cadence, and quiet meaning in words.',
    accentColor: '#D6336C',
  },
];
