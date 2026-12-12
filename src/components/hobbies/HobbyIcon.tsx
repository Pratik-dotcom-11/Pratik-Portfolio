import type {HobbyId} from '../../data/hobbiesData';

interface HobbyIconProps {
  id: HobbyId;
  active?: boolean;
}

export function HobbyIcon({id, active = false}: HobbyIconProps) {
  const stroke = active ? '#6455E8' : '#171626';

  switch (id) {
    case 'football':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.25" stroke={stroke} strokeWidth="1.7" />
          <polygon
            points="12,7.8 15.6,10.4 14.2,14.6 9.8,14.6 8.4,10.4"
            fill={active ? '#6455E8' : '#059669'}
          />
          <path
            d="M12 7.8V3M15.6 10.4l4.8-1.4M14.2 14.6l3 4.2M9.8 14.6l-3 4.2M8.4 10.4L3.6 9"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'cricket':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M17.5 3.5L20.5 6.5L11.2 15.8L8.2 12.8L17.5 3.5Z"
            fill={active ? '#6455E8' : '#D97706'}
            fillOpacity="0.2"
            stroke={stroke}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path d="M8.5 15.5L4.5 19.5" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="18.2" cy="17.8" r="2.8" fill={active ? '#6455E8' : '#DC2626'} />
        </svg>
      );

    case 'formula-1':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M3 13.5H7L10 9.5H15.5L18.5 13H21.5"
            stroke={stroke}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M5 10H9.5" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="7.5" cy="15.5" r="2.4" fill="#171626" stroke={stroke} strokeWidth="1.4" />
          <circle cx="17.5" cy="15.5" r="2.2" fill="#DC2626" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );

    case 'technology-ai':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <polygon
            points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5"
            stroke={stroke}
            strokeWidth="1.65"
            fill="#6455E8"
            fillOpacity={active ? '0.18' : '0.08'}
          />
          <circle cx="12" cy="12" r="2.6" fill="#6455E8" />
          <path
            d="M12 5.5V9.4M12 14.6V18.5M6.4 8.8L9.6 10.6M14.4 13.4L17.6 15.2M17.6 8.8L14.4 10.6M9.6 13.4L6.4 15.2"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'music':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <rect x="4" y="10" width="2.4" height="7" rx="1.2" fill={active ? '#6455E8' : '#8B5CF6'} />
          <rect x="8.5" y="6" width="2.4" height="13" rx="1.2" fill={stroke} />
          <rect x="13" y="4" width="2.4" height="16" rx="1.2" fill={active ? '#6455E8' : '#8B5CF6'} />
          <rect x="17.5" y="8.5" width="2.4" height="9" rx="1.2" fill={stroke} />
        </svg>
      );

    case 'anime':
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M12 3.2L14.4 9.6L20.8 12L14.4 14.4L12 20.8L9.6 14.4L3.2 12L9.6 9.6L12 3.2Z"
            fill={active ? '#6455E8' : '#D6336C'}
            fillOpacity="0.2"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="18.2" cy="5.8" r="1.4" fill="#D6336C" />
        </svg>
      );
  }
}
