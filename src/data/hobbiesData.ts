export type HobbyId =
  | 'football'
  | 'cricket'
  | 'formula-1'
  | 'technology-ai'
  | 'music'
  | 'anime';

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
    id: 'formula-1',
    indexLabel: '03',
    title: 'Formula 1',
    subtitle: 'Speed & Engineering Precision',
    description: 'Motorsport, speed, racing technology, and precision.',
    accentColor: '#DC2626',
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
    id: 'anime',
    indexLabel: '06',
    title: 'Anime',
    subtitle: 'Artistry & World-Building',
    description: 'Enjoying anime storytelling, characters, and creative worlds.',
    accentColor: '#D6336C',
  },
];
