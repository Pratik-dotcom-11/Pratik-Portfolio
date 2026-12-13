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
    subtitle: 'Kolkata Streets & Open Horizons',
    description: 'Wandering through Howrah bridges, heritage trams, yellow taxis, and stories across Kolkata.',
    accentColor: '#0284C7',
  },
  {
    id: 'technology-ai',
    indexLabel: '04',
    title: 'Technology & AI',
    subtitle: 'Learning Systems & Building with AI',
    description: 'Hands-on with code, AI models, and building interactive digital experiences.',
    accentColor: '#6455E8',
  },
  {
    id: 'music',
    indexLabel: '05',
    title: 'Music',
    subtitle: 'Earphones, Rhythm & Discovery',
    description: 'Plugged in with favorite playlists—from mellow late-night lo-fi to upbeat indie tracks.',
    accentColor: '#8B5CF6',
  },
  {
    id: 'poetry',
    indexLabel: '06',
    title: 'Poetry',
    subtitle: 'Ink, Cadence & Quiet Verse',
    description: 'Writing and reading verse—putting fleeting moods, streets, and midnight thoughts onto paper.',
    accentColor: '#D6336C',
  },
];
