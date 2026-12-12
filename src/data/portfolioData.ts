import type {ProjectItem, SkillGroup} from '../types/portfolio';

export const PERSONAL_INFO = {
  name: 'Pratik Ghosh',
  monogram: 'PG',
  role: 'Aspiring Software Developer',
  headline: 'Building Digital Experiences, One Idea at a Time.',
  subheading: 'Aspiring Software Developer | Computer Science Student | Creative Problem Solver',
  supportingText:
    'I turn ideas into interactive digital products through code, creativity, and continuous experimentation.',
  aboutDescription:
    'I am an aspiring software developer and computer science student passionate about building meaningful digital products, exploring modern technologies, and transforming ideas into functional applications.',
  education: {
    degree: 'B.Tech in Computer Science and Engineering (AI & ML)',
    institution: 'JIS University, Kolkata',
    location: 'Kolkata, West Bengal, India',
    level: 'First-year undergraduate student',
  },
  links: {
    github: 'https://github.com/Pratik-dotcom-11',
    linkedin: 'https://www.linkedin.com/in/pratik-ghosh-255b0a32b/',
    instagram: 'https://www.instagram.com/_prytk__?avpt=emVlZnFtMmRibms3',
    email: 'pratikghosh161@gmail.com',
  },
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'programming',
    label: 'Programming',
    description: 'Core languages used across coursework, problem-solving, and full-stack web builds.',
    items: [
      {
        name: 'TypeScript',
        tier: 'Core & Practiced',
        note: 'Primary typed language across CafeOS, Subpilot, QuantumHost, and Mivo.',
      },
      {
        name: 'JavaScript',
        tier: 'Core & Practiced',
        note: 'Interactive browser logic, DOM manipulation, and asynchronous API workflows.',
      },
      {
        name: 'Python',
        tier: 'Core & Practiced',
        note: 'Foundational programming, problem-solving, and AI/ML exploration.',
      },
      {
        name: 'C',
        tier: 'Core & Practiced',
        note: 'Computer science fundamentals, memory concepts, and structured algorithms.',
      },
    ],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    description: 'Interface architecture, component systems, and responsive visual craft.',
    items: [
      {
        name: 'React',
        tier: 'Core & Practiced',
        note: 'Component-driven interfaces powering deployed SaaS and productivity apps.',
      },
      {
        name: 'Tailwind CSS',
        tier: 'Core & Practiced',
        note: 'Rapid design systems, responsive grids, and cohesive dark-mode interfaces.',
      },
      {
        name: 'HTML',
        tier: 'Core & Practiced',
        note: 'Semantic document structure, accessibility attributes, and SEO markup.',
      },
      {
        name: 'CSS',
        tier: 'Core & Practiced',
        note: 'Custom layouts, fluid typography, keyframe transitions, and visual polish.',
      },
      {
        name: 'Next.js',
        tier: 'Currently Exploring',
        note: 'Exploring full-stack App Router patterns, server actions, and SSR workflows.',
      },
    ],
  },
  {
    id: 'backend',
    label: 'Backend & Database',
    description: 'Data modeling, authentication workflows, and cloud persistence layers.',
    items: [
      {
        name: 'Supabase',
        tier: 'Core & Practiced',
        note: 'Used for authentication, Postgres tables, and real-time order workflows in CafeOS & Mivo.',
      },
      {
        name: 'PostgreSQL',
        tier: 'Core & Practiced',
        note: 'Relational schema design for structured application data and queries.',
      },
      {
        name: 'Firebase',
        tier: 'Currently Exploring',
        note: 'Exploring real-time document databases and hosted authentication services.',
      },
    ],
  },
  {
    id: 'tools',
    label: 'Development Tools',
    description: 'Everyday environment, version control, and cloud deployment workflow.',
    items: [
      {
        name: 'Git',
        tier: 'Core & Practiced',
        note: 'Branching, commit history hygiene, and collaborative project workflows.',
      },
      {
        name: 'GitHub',
        tier: 'Core & Practiced',
        note: 'Public repository hosting, documentation, and continuous build tracking.',
      },
      {
        name: 'VS Code',
        tier: 'Core & Practiced',
        note: 'Primary code editor configured for TypeScript, Python, and C development.',
      },
      {
        name: 'Vercel',
        tier: 'Core & Practiced',
        note: 'Production deployments for CafeOS, Subpilot, QuantumHost, Mivo, and Digital Diya.',
      },
      {
        name: 'Google Antigravity',
        tier: 'Core & Practiced',
        note: 'AI-assisted product prototyping and iterative engineering workflows.',
      },
      {
        name: 'Netlify',
        tier: 'Currently Exploring',
        note: 'Exploring static site hosting, edge redirects, and preview builds.',
      },
    ],
  },
  {
    id: 'interests',
    label: 'Additional Interests',
    description: 'Long-term academic and product directions shaping what I build next.',
    items: [
      {
        name: 'Artificial Intelligence',
        tier: 'Currently Exploring',
        note: 'Core specialization in B.Tech CSE and practical integration in tools like Mivo.',
      },
      {
        name: 'Machine Learning',
        tier: 'Currently Exploring',
        note: 'Studying foundational models, data pipelines, and applied intelligence.',
      },
      {
        name: 'SaaS Development',
        tier: 'Core & Practiced',
        note: 'Designing multi-view web products with authentication, dashboards, and billing flows.',
      },
      {
        name: 'AI-Powered Applications',
        tier: 'Core & Practiced',
        note: 'Applying speech-to-text, automation, and intelligent assistants to user workflows.',
      },
      {
        name: 'Product Development',
        tier: 'Core & Practiced',
        note: 'Taking ideas from initial concept to shipped, publicly accessible deployments.',
      },
    ],
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 'subpilot',
    indexLabel: '01',
    name: 'Subpilot',
    repoName: 'Subpilot',
    category: 'SaaS / Subscription Management',
    filterCategory: 'SaaS',
    tagline: 'Unified recurring subscription tracking, renewal monitoring, and spend clarity.',
    description:
      'A subscription management platform designed to help users organize and monitor their recurring digital subscriptions.',
    highlights: [
      'Subscription lifecycle tracking and upcoming renewal alerts',
      'Modern analytical dashboard experience with spend insights',
      'User authentication and account-scoped data workflows',
      'Supported payment-related organization and custom subscription details',
    ],
    image: '/src/assets/images/project_subpilot_1797056253284.jpg',
    imageAlt: 'Subpilot dark-mode subscription analytics dashboard preview',
    fallbackLiveUrl: 'https://subpilot-navy.vercel.app/',
    stack: ['TypeScript', 'React', 'Tailwind CSS', 'Authentication', 'Vercel'],
    featured: true,
  },
  {
    id: 'cafeos',
    indexLabel: '02',
    name: 'CafeOS',
    repoName: 'CafeOS',
    category: 'Restaurant Management System',
    filterCategory: 'SaaS',
    tagline: 'Dual-portal restaurant operations connecting customer ordering and kitchen flow.',
    description:
      'A restaurant management application designed around customer and restaurant-facing experiences.',
    highlights: [
      'Dedicated customer ordering portal and restaurant operations portal',
      'Authentication and role-separated dashboard views',
      'Real-time order management backed by Supabase & PostgreSQL',
      'Inventory tracking and operational summary metrics',
    ],
    image: '/src/assets/images/project_cafeos_1797056253765.jpg',
    imageAlt: 'CafeOS restaurant operations tablet interface preview',
    fallbackLiveUrl: 'https://cafe-os-cyan-iota.vercel.app/',
    stack: ['TypeScript', 'React', 'Supabase', 'PostgreSQL', 'Tailwind CSS'],
    featured: true,
  },
  {
    id: 'quantumhost',
    indexLabel: '03',
    name: 'QuantumHost',
    repoName: 'QuantumHost',
    category: 'Cloud Hosting Platform Concept',
    filterCategory: 'SaaS',
    tagline: 'Streamlined frontend deployment workflow with health insights and upload flows.',
    description:
      'A modern hosting platform concept focused on simplifying the project deployment experience.',
    highlights: [
      'Hosting-oriented dashboard with drag-and-drop project upload workflow',
      'Authenticated project spaces and static deployment previews',
      'Deployment pipeline insights and service health monitoring concepts',
    ],
    image: '/src/assets/images/project_quantumhost_1797056254643.jpg',
    imageAlt: 'QuantumHost cloud deployment platform interface preview',
    fallbackLiveUrl: 'https://quantumhost.vercel.app',
    stack: ['TypeScript', 'React', 'Tailwind CSS', 'Vercel'],
  },
  {
    id: 'mivo',
    indexLabel: '04',
    name: 'Mivo',
    repoName: 'Mivo',
    category: 'Productivity Application',
    filterCategory: 'Productivity',
    tagline: 'Voice-first note capture turning spoken recordings into searchable text.',
    description:
      'A minimal productivity application focused on providing a clean and practical user experience.',
    highlights: [
      'Speech-to-text voice recording transformed into editable notes',
      'Clean, distraction-free writing and search organization',
      'Cloud persistence and authentication powered by Supabase',
    ],
    image: '/src/assets/images/project_mivo_1797056254460.jpg',
    imageAlt: 'Mivo voice notes and waveform interface preview',
    fallbackLiveUrl: 'https://mivo-voice.vercel.app',
    stack: ['TypeScript', 'React', 'Supabase', 'Speech-to-Text', 'Tailwind CSS'],
  },
  {
    id: 'digital-diya',
    indexLabel: '05',
    name: 'Digital Diya',
    repoName: 'Digital_Diya',
    category: 'Creative Web Experience',
    filterCategory: 'Web Experience',
    tagline: 'Interactive Diwali greeting studio with digital rangoli, glowing diyas, and cards.',
    description:
      'An interactive digital Diwali greeting experience designed with a festive visual identity.',
    highlights: [
      'Personalized greeting cards crafted for festive sharing',
      'Interactive digital diya lighting, rangoli motifs, and visual motion',
      'Atmospheric audio and responsive web experience across devices',
    ],
    image: '/src/assets/images/project_digital_diya_1797056253308.jpg',
    imageAlt: 'Digital Diya warm illuminated diya lamp creative web preview',
    fallbackLiveUrl: 'https://diwali-greeting-website-5f35.vercel.app',
    stack: ['TypeScript', 'React', 'Tailwind CSS', 'Interactive Canvas'],
  },
];

export const EXPERIENCE_TIMELINE = [
  {
    period: 'Present · First-Year Undergraduate',
    title: 'B.Tech in Computer Science and Engineering (AI & ML)',
    organization: 'JIS University, Kolkata',
    type: 'Academic Foundation',
    description:
      'Building a strong foundation in computer science fundamentals, programming in C and Python, and exploring Artificial Intelligence and Machine Learning alongside practical web engineering.',
    points: [
      'Computer Science & Engineering curriculum with AI & ML specialization',
      'Translating core programming concepts into full-stack web products',
    ],
  },
  {
    period: 'Hackathon Participation',
    title: 'Smart India Hackathon Participant',
    organization: 'National Innovation Initiative',
    type: 'Collaborative Engineering',
    description:
      'Participated in Smart India Hackathon, collaborating on structured problem statements, rapid ideation, and solution architecture under real-world constraints.',
    points: [
      'Rapid problem framing and collaborative prototyping',
      'Practical exposure to team-based engineering workflows',
    ],
  },
  {
    period: 'Ongoing · Product Building',
    title: 'Independent Software Development & Deployed Products',
    organization: 'Personal Engineering Studio',
    type: 'Applied Practice',
    description:
      'Designing, building, and shipping web applications across SaaS, restaurant operations, cloud hosting concepts, voice productivity, and interactive media.',
    points: [
      'Shipped live web deployments including Subpilot, CafeOS, QuantumHost, Mivo, and Digital Diya',
      'Hands-on integration with React, TypeScript, Supabase, PostgreSQL, and Vercel',
    ],
  },
  {
    period: 'Continuous · Open Practice',
    title: 'GitHub Portfolio Development & Technical Learning',
    organization: 'GitHub · Pratik-dotcom-11',
    type: 'Version Control & Growth',
    description:
      'Maintaining public repositories, refining code structure, documenting projects, and steadily expanding capability across modern frontend and backend tooling.',
    points: [
      'Consistent repository commits and public code iteration',
      'Active exploration of Next.js, Firebase, and AI-powered application patterns',
    ],
  },
];
