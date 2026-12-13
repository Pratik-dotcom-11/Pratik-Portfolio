import avatarGreetingImg from '../assets/images/avatar_pratik_greeting_1797136662210.jpg';
import avatarIdleImg from '../assets/images/avatar_pratik_idle_1797136664765.jpg';
import avatarTalkingImg from '../assets/images/avatar_pratik_talking_1797136665498.jpg';
import avatarPointingImg from '../assets/images/avatar_pratik_pointing_1797136666681.jpg';
import avatarPresentingImg from '../assets/images/avatar_pratik_presenting_1797136668668.jpg';
import avatarCelebratingImg from '../assets/images/avatar_pratik_celebrating_1797136669320.jpg';

export type AvatarAnimationState =
  | 'idle'
  | 'greeting'
  | 'talking'
  | 'explaining'
  | 'pointing'
  | 'presenting'
  | 'thinking'
  | 'celebrating'
  | 'waving-goodbye';

export type PortfolioSectionId =
  | 'home'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'beyond-the-code'
  | 'contact';

export interface AvatarSectionConfig {
  id: PortfolioSectionId;
  sectionLabel: string;
  animationState: AvatarAnimationState;
  expression: string;
  speech: string;
  action?: {
    label: string;
    targetId: PortfolioSectionId;
  };
}

export const AVATAR_POSE_ASSETS: Record<AvatarAnimationState, string> = {
  idle: avatarIdleImg,
  greeting: avatarGreetingImg,
  talking: avatarTalkingImg,
  explaining: avatarTalkingImg,
  pointing: avatarPointingImg,
  presenting: avatarPresentingImg,
  thinking: avatarIdleImg,
  celebrating: avatarCelebratingImg,
  'waving-goodbye': avatarGreetingImg,
};

export const UNIQUE_AVATAR_PRELOAD_URLS: string[] = [
  avatarGreetingImg,
  avatarIdleImg,
  avatarTalkingImg,
  avatarPointingImg,
  avatarPresentingImg,
  avatarCelebratingImg,
];

export const PORTFOLIO_SECTION_ORDER: PortfolioSectionId[] = [
  'home',
  'about',
  'skills',
  'projects',
  'experience',
  'beyond-the-code',
  'contact',
];

export const AVATAR_SECTION_CONFIGS: Record<PortfolioSectionId, AvatarSectionConfig> = {
  home: {
    id: 'home',
    sectionLabel: 'Home',
    animationState: 'greeting',
    expression: 'Welcoming',
    speech:
      "Hey, I'm Pratik Ghosh. Welcome to my digital space. Let me show you what I've been learning, building, and exploring.",
    action: {
      label: 'Explore projects',
      targetId: 'projects',
    },
  },
  about: {
    id: 'about',
    sectionLabel: 'About Me',
    animationState: 'talking',
    expression: 'Conversational',
    speech:
      "Here's a little about me, my journey, and my interests in technology and software development.",
    action: {
      label: 'See my skills',
      targetId: 'skills',
    },
  },
  skills: {
    id: 'skills',
    sectionLabel: 'Skills',
    animationState: 'pointing',
    expression: 'Informative',
    speech:
      "Explore the technologies and tools I'm learning and using to develop my technical skills.",
    action: {
      label: 'Jump to projects',
      targetId: 'projects',
    },
  },
  projects: {
    id: 'projects',
    sectionLabel: 'Projects',
    animationState: 'presenting',
    expression: 'Presenting',
    speech:
      "These are some of the projects I've been building. Explore their features, technologies, and live demonstrations.",
    action: {
      label: 'View journey',
      targetId: 'experience',
    },
  },
  experience: {
    id: 'experience',
    sectionLabel: 'Journey & GitHub',
    animationState: 'celebrating',
    expression: 'Milestone Focus',
    speech:
      "Here's my academic journey at JIS University, hackathon milestones, and real engineering practice.",
    action: {
      label: 'Beyond the code',
      targetId: 'beyond-the-code',
    },
  },
  'beyond-the-code': {
    id: 'beyond-the-code',
    sectionLabel: 'Beyond the Code',
    animationState: 'presenting',
    expression: 'Relaxed',
    speech:
      'Technology is a big part of my life, but these are some of the interests I enjoy outside coding.',
    action: {
      label: 'Connect with me',
      targetId: 'contact',
    },
  },
  contact: {
    id: 'contact',
    sectionLabel: 'Contact',
    animationState: 'waving-goodbye',
    expression: 'Inviting',
    speech:
      "Thanks for exploring my portfolio! Feel free to get in touch if you'd like to connect.",
    action: {
      label: 'Back to top',
      targetId: 'home',
    },
  },
};
