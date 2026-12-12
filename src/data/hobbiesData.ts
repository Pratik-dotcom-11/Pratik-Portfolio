import footballArenaImg from '../assets/images/hobby_football_arena_1797072089689.jpg';
import cricketStadiumImg from '../assets/images/hobby_cricket_stadium_1797072089138.jpg';
import formulaOneImg from '../assets/images/hobby_formula_one_1797072089337.jpg';
import techAiImg from '../assets/images/hobby_tech_ai_1797072088752.jpg';
import musicStudioImg from '../assets/images/hobby_music_studio_1797072090530.jpg';
import animeSkylineImg from '../assets/images/hobby_anime_skyline_1797072090207.jpg';

export interface HobbyScene {
  id: string;
  indexLabel: string;
  title: string;
  discipline: string;
  description: string;
  image: string;
  imageAlt: string;
  accentColor: string;
  accentGradient: string;
  motionDirection: 'zoom-in' | 'pan-right' | 'pan-left' | 'zoom-out';
}

export const HOBBY_SCENES: HobbyScene[] = [
  {
    id: 'football',
    indexLabel: '01',
    title: 'Football',
    discipline: 'Teamwork & Movement',
    description: 'A passion for the game, movement, teamwork, and competition.',
    image: footballArenaImg,
    imageAlt: 'Floodlit emerald green football stadium pitch under golden twilight skies',
    accentColor: '#10B981',
    accentGradient: 'from-[#059669] via-[#10B981] to-[#F59E0B]',
    motionDirection: 'zoom-in',
  },
  {
    id: 'cricket',
    indexLabel: '02',
    title: 'Cricket',
    discipline: 'Strategy & Rhythm',
    description: 'Enjoying the sport, its strategy, and the excitement of the game.',
    image: cricketStadiumImg,
    imageAlt: 'Late afternoon sunlight across a manicured green cricket stadium oval',
    accentColor: '#F59E0B',
    accentGradient: 'from-[#D97706] via-[#F59E0B] to-[#059669]',
    motionDirection: 'pan-right',
  },
  {
    id: 'formula-1',
    indexLabel: '03',
    title: 'Formula 1',
    discipline: 'Speed & Precision',
    description: 'Motorsport, speed, racing technology, and precision.',
    image: formulaOneImg,
    imageAlt: 'Open-wheel formula race car cornering across red-and-white circuit kerbs at dusk',
    accentColor: '#D6336C',
    accentGradient: 'from-[#D6336C] via-[#EA580C] to-[#F59E0B]',
    motionDirection: 'pan-left',
  },
  {
    id: 'technology-ai',
    indexLabel: '04',
    title: 'Technology & AI',
    discipline: 'Craft & Curiosity',
    description: 'Exploring emerging technologies, AI tools, and building digital products.',
    image: techAiImg,
    imageAlt: 'Minimalist engineering desk illuminated by soft electric indigo lighting and node visualizations',
    accentColor: '#6455E8',
    accentGradient: 'from-[#6455E8] via-[#B6A7FF] to-[#D6336C]',
    motionDirection: 'zoom-out',
  },
  {
    id: 'music',
    indexLabel: '05',
    title: 'Music',
    discipline: 'Sound & Atmosphere',
    description: 'Listening to music, discovering artists, and enjoying different genres.',
    image: musicStudioImg,
    imageAlt: 'Studio headphones resting on an analog audio console under warm amber stage bokeh',
    accentColor: '#EA580C',
    accentGradient: 'from-[#D6336C] via-[#EA580C] to-[#F59E0B]',
    motionDirection: 'zoom-in',
  },
  {
    id: 'anime',
    indexLabel: '06',
    title: 'Anime',
    discipline: 'Storytelling & Worlds',
    description: 'Enjoying anime storytelling, characters, and creative worlds.',
    image: animeSkylineImg,
    imageAlt: 'Original painterly anime sunset vista with glowing dusk clouds and drifting cherry blossoms',
    accentColor: '#B6A7FF',
    accentGradient: 'from-[#6455E8] via-[#D6336C] to-[#F59E0B]',
    motionDirection: 'pan-right',
  },
];
