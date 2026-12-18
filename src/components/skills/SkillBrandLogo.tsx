import {memo, useId} from 'react';
import {
  siC,
  siCss,
  siFirebase,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siNetlify,
  siNextdotjs,
  siPostgresql,
  siPython,
  siReact,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
} from 'simple-icons';

interface SkillBrandLogoProps {
  name: string;
  className?: string;
}

const PYTHON_TOP_SNAKE =
  'M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095z';

const PYTHON_BOTTOM_SNAKE =
  'M18.418 6.119v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088z';

export function getSkillBrandAccent(name: string): {
  pedestalBg: string;
  pedestalBorder: string;
  glow: string;
} {
  switch (name) {
    case 'TypeScript':
      return {
        pedestalBg: 'bg-[#F1EEFF]',
        pedestalBorder: 'border-[#6455E8]/25',
        glow: 'rgba(100, 85, 232, 0.22)',
      };
    case 'JavaScript':
      return {
        pedestalBg: 'bg-[#FEF9C3]/65',
        pedestalBorder: 'border-[#EAB308]/35',
        glow: 'rgba(234, 179, 8, 0.26)',
      };
    case 'Python':
      return {
        pedestalBg: 'bg-[#FFF7ED]',
        pedestalBorder: 'border-[#D97706]/30',
        glow: 'rgba(217, 119, 6, 0.22)',
      };
    case 'C':
      return {
        pedestalBg: 'bg-[#F1EEFF]',
        pedestalBorder: 'border-[#6455E8]/25',
        glow: 'rgba(100, 85, 232, 0.2)',
      };
    case 'React':
      return {
        pedestalBg: 'bg-[#171626]',
        pedestalBorder: 'border-[#171626]',
        glow: 'rgba(6, 182, 212, 0.24)',
      };
    case 'Tailwind CSS':
      return {
        pedestalBg: 'bg-[#ECFDF5]',
        pedestalBorder: 'border-[#059669]/25',
        glow: 'rgba(6, 182, 212, 0.22)',
      };
    case 'HTML':
      return {
        pedestalBg: 'bg-[#FFF7ED]',
        pedestalBorder: 'border-[#EA580C]/30',
        glow: 'rgba(227, 79, 38, 0.22)',
      };
    case 'CSS':
      return {
        pedestalBg: 'bg-[#F5F0FF]',
        pedestalBorder: 'border-[#663399]/25',
        glow: 'rgba(102, 51, 153, 0.22)',
      };
    case 'Next.js':
      return {
        pedestalBg: 'bg-[#F8F7FA]',
        pedestalBorder: 'border-[#171626]/15',
        glow: 'rgba(23, 22, 38, 0.16)',
      };
    case 'Supabase':
      return {
        pedestalBg: 'bg-[#ECFDF5]',
        pedestalBorder: 'border-[#059669]/30',
        glow: 'rgba(62, 207, 142, 0.28)',
      };
    case 'PostgreSQL':
      return {
        pedestalBg: 'bg-[#F1EEFF]',
        pedestalBorder: 'border-[#6455E8]/25',
        glow: 'rgba(51, 103, 145, 0.22)',
      };
    case 'Firebase':
      return {
        pedestalBg: 'bg-[#FFF7ED]',
        pedestalBorder: 'border-[#F59E0B]/35',
        glow: 'rgba(255, 160, 0, 0.26)',
      };
    case 'Git':
      return {
        pedestalBg: 'bg-[#FDF0F5]',
        pedestalBorder: 'border-[#F05032]/25',
        glow: 'rgba(240, 80, 50, 0.22)',
      };
    case 'GitHub':
      return {
        pedestalBg: 'bg-[#F8F7FA]',
        pedestalBorder: 'border-[#171626]/15',
        glow: 'rgba(23, 22, 38, 0.16)',
      };
    case 'VS Code':
      return {
        pedestalBg: 'bg-[#F1EEFF]',
        pedestalBorder: 'border-[#6455E8]/25',
        glow: 'rgba(100, 85, 232, 0.22)',
      };
    case 'Vercel':
      return {
        pedestalBg: 'bg-[#171626]',
        pedestalBorder: 'border-[#171626]',
        glow: 'rgba(23, 22, 38, 0.24)',
      };
    case 'Google Antigravity':
      return {
        pedestalBg: 'bg-[#FDF0F5]',
        pedestalBorder: 'border-[#D6336C]/25',
        glow: 'rgba(214, 51, 108, 0.22)',
      };
    case 'Netlify':
      return {
        pedestalBg: 'bg-[#ECFDF5]',
        pedestalBorder: 'border-[#059669]/30',
        glow: 'rgba(0, 199, 183, 0.24)',
      };
    default:
      return {
        pedestalBg: 'bg-[#F1EEFF]',
        pedestalBorder: 'border-[#6455E8]/25',
        glow: 'rgba(100, 85, 232, 0.22)',
      };
  }
}

export const SkillBrandLogo = memo(function SkillBrandLogo({
  name,
  className = 'h-9 w-9',
}: SkillBrandLogoProps) {
  const uid = useId().replace(/:/g, '');

  switch (name) {
    case 'TypeScript':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="TypeScript logo">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="#FFFFFF" />
          <path d={siTypescript.path} fill="#3178C6" />
        </svg>
      );

    case 'JavaScript':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="JavaScript logo">
          <defs>
            <clipPath id={`js-clip-${uid}`}>
              <rect width="24" height="24" rx="4" />
            </clipPath>
          </defs>
          <g clipPath={`url(#js-clip-${uid})`}>
            <rect width="24" height="24" fill="#171626" />
            <path d={siJavascript.path} fill="#F7DF1E" />
          </g>
        </svg>
      );

    case 'Python':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Python logo">
          {siPython.path ? (
            <>
              <path d={PYTHON_TOP_SNAKE} fill="#3776AB" />
              <path d={PYTHON_BOTTOM_SNAKE} fill="#FFD43B" />
            </>
          ) : null}
        </svg>
      );

    case 'C':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="C programming logo">
          <polygon points="12,1 22,6.5 22,17.5 12,23 2,17.5 2,6.5" fill="#3949AB" />
          <polygon points="12,1 22,6.5 12,12 2,6.5" fill="#5C6BC0" />
          <polygon points="22,6.5 22,17.5 12,23 12,12" fill="#283593" />
          <g transform="translate(5.5 5.5) scale(0.54)">
            <path d={siC.path} fill="#FFFFFF" />
          </g>
        </svg>
      );

    case 'React':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="React logo">
          <path d={siReact.path} fill="#61DAFB" />
        </svg>
      );

    case 'Tailwind CSS':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Tailwind CSS logo">
          <defs>
            <linearGradient id={`tw-${uid}`} x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <path d={siTailwindcss.path} fill={`url(#tw-${uid})`} />
        </svg>
      );

    case 'HTML':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="HTML5 logo">
          <polygon points="3.5,3 20.5,3 18.8,20.5 12,22.4 5.2,20.5" fill="#FFFFFF" />
          <path d={siHtml5.path} fill="#E34F26" />
        </svg>
      );

    case 'CSS':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="CSS official logo">
          <rect x="2.5" y="9" width="19" height="12.5" rx="2" fill="#FFFFFF" />
          <path d={siCss.path} fill="#663399" />
        </svg>
      );

    case 'Next.js':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Next.js logo">
          <circle cx="12" cy="12" r="11" fill="#FFFFFF" />
          <path d={siNextdotjs.path} fill="#171626" />
        </svg>
      );

    case 'Supabase':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Supabase logo">
          <defs>
            <linearGradient id={`supa-${uid}`} x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3ECF8E" />
              <stop offset="100%" stopColor="#1A9E65" />
            </linearGradient>
          </defs>
          <path d={siSupabase.path} fill={`url(#supa-${uid})`} />
        </svg>
      );

    case 'PostgreSQL':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="PostgreSQL logo">
          <path d={siPostgresql.path} fill="#336791" />
        </svg>
      );

    case 'Firebase':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Firebase logo">
          <defs>
            <linearGradient id={`fb-${uid}`} x1="12" y1="0" x2="12" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFCA28" />
              <stop offset="55%" stopColor="#FFA000" />
              <stop offset="100%" stopColor="#DD2C00" />
            </linearGradient>
          </defs>
          <path d={siFirebase.path} fill={`url(#fb-${uid})`} />
        </svg>
      );

    case 'Git':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Git logo">
          <rect x="6" y="6" width="12" height="12" rx="1.5" transform="rotate(45 12 12)" fill="#FFFFFF" />
          <path d={siGit.path} fill="#F05032" />
        </svg>
      );

    case 'GitHub':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="GitHub logo">
          <path d={siGithub.path} fill="#171626" />
        </svg>
      );

    case 'VS Code':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Visual Studio Code logo">
          <path
            d="M17.5 1.8L22.2 4.1V19.9L17.5 22.2L9.2 14.3L4.1 18.2L2 17V7L4.1 5.8L9.2 9.7L17.5 1.8Z"
            fill="#0065A9"
          />
          <path d="M17.5 1.8L9.2 9.7L4.1 5.8L2 7L7.3 12L2 17L4.1 18.2L17.5 7.7V1.8Z" fill="#007ACC" />
          <path d="M17.5 22.2V16.3L4.1 5.8L2 7L7.3 12L2 17L4.1 18.2L9.2 14.3L17.5 22.2Z" fill="#1F9CF0" />
          <path d="M17.5 1.8L22.2 4.1V19.9L17.5 22.2V1.8Z" fill="#29B6F6" />
        </svg>
      );

    case 'Vercel':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Vercel logo">
          <path d={siVercel.path} fill="#FFFFFF" />
        </svg>
      );

    case 'Google Antigravity':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Google Antigravity logo">
          <path
            d="M12 2.5C9.7 2.5 7.9 4.1 7.1 6.2L2.8 18.9C2.4 20.1 3.3 21.3 4.5 21.3H6.7C7.6 21.3 8.4 20.7 8.7 19.8L10.3 15.1H13.7L15.3 19.8C15.6 20.7 16.4 21.3 17.3 21.3H19.5C20.7 21.3 21.6 20.1 21.2 18.9L16.9 6.2C16.1 4.1 14.3 2.5 12 2.5Z"
            fill="#171626"
          />
          <path d="M12 2.5C9.7 2.5 7.9 4.1 7.1 6.2L5.6 10.7L12 8.2L18.4 10.7L16.9 6.2C16.1 4.1 14.3 2.5 12 2.5Z" fill="#EA4335" />
          <path d="M5.6 10.7L2.8 18.9C2.4 20.1 3.3 21.3 4.5 21.3H6.7C7.6 21.3 8.4 20.7 8.7 19.8L10.6 14.2L5.6 10.7Z" fill="#FBBC05" />
          <path d="M18.4 10.7L13.4 14.2L15.3 19.8C15.6 20.7 16.4 21.3 17.3 21.3H19.5C20.7 21.3 21.6 20.1 21.2 18.9L18.4 10.7Z" fill="#34A853" />
          <circle cx="12" cy="11.2" r="2.1" fill="#FFFFFF" />
          <circle cx="12" cy="11.2" r="1.15" fill="#6455E8" />
        </svg>
      );

    case 'Netlify':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Netlify logo">
          <path d={siNetlify.path} fill="#00C7B7" />
        </svg>
      );

    case 'Artificial Intelligence':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Artificial Intelligence emblem">
          <defs>
            <linearGradient id={`ai-${uid}`} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6455E8" />
              <stop offset="100%" stopColor="#D6336C" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="9.5" stroke={`url(#ai-${uid})`} strokeWidth="1.6" fill="none" strokeDasharray="3 2" />
          <path
            d="M12 4.5L13.9 9.6L19 11.5L13.9 13.4L12 18.5L10.1 13.4L5 11.5L10.1 9.6L12 4.5Z"
            fill={`url(#ai-${uid})`}
          />
          <circle cx="18.2" cy="5.8" r="1.4" fill="#F59E0B" />
        </svg>
      );

    case 'Machine Learning':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Machine Learning emblem">
          <path d="M5 7L12 12M5 17L12 12M12 12L19 6.5M12 12L19 17.5M5 7V17M19 6.5V17.5" stroke="#6455E8" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="5" cy="7" r="2.3" fill="#6455E8" />
          <circle cx="5" cy="17" r="2.3" fill="#6455E8" />
          <circle cx="12" cy="12" r="2.8" fill="#D6336C" />
          <circle cx="19" cy="6.5" r="2.3" fill="#059669" />
          <circle cx="19" cy="17.5" r="2.3" fill="#D97706" />
        </svg>
      );

    case 'SaaS Development':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="SaaS Development emblem">
          <path d="M12 3L21 7.5L12 12L3 7.5L12 3Z" fill="#6455E8" />
          <path d="M3 12L12 16.5L21 12" stroke="#D6336C" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M3 16.5L12 21L21 16.5" stroke="#D97706" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );

    case 'AI-Powered Applications':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="AI-Powered Applications emblem">
          <rect x="3" y="9" width="2.4" height="6" rx="1.2" fill="#6455E8" />
          <rect x="7.5" y="5" width="2.4" height="14" rx="1.2" fill="#D6336C" />
          <rect x="12" y="3" width="2.4" height="18" rx="1.2" fill="#F59E0B" />
          <rect x="16.5" y="6.5" width="2.4" height="11" rx="1.2" fill="#059669" />
          <circle cx="20.5" cy="5.5" r="1.6" fill="#D6336C" />
        </svg>
      );

    case 'Product Development':
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Product Development emblem">
          <defs>
            <linearGradient id={`pd-${uid}`} x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6455E8" />
              <stop offset="60%" stopColor="#D6336C" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <path
            d="M14.5 3.5C17.8 3.5 20.5 6.2 20.5 9.5C20.5 14.2 15.6 17.8 11.4 18.8L9.6 20.6C9.2 21 8.5 20.8 8.3 20.2L7.3 17.2L4.3 16.2C3.7 16 3.5 15.3 3.9 14.9L5.7 13.1C6.7 8.9 10.3 3.5 14.5 3.5Z"
            fill={`url(#pd-${uid})`}
          />
          <circle cx="14.5" cy="9.5" r="2.1" fill="#FFFFFF" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 24 24" className={className} role="img" aria-label={name}>
          <circle cx="12" cy="12" r="9" fill="#6455E8" />
        </svg>
      );
  }
});
