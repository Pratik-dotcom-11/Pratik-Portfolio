import type {CSSProperties} from 'react';

export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F8F7FA] transform-gpu [contain:strict]"
    >
      {/* Calm static studio tonal base (lavender, blush rose, warm amber, soft mint — zero blue) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 68% 50% at 14% 10%, rgba(182, 167, 255, 0.24), transparent 72%)',
            'radial-gradient(ellipse 58% 46% at 86% 22%, rgba(253, 215, 229, 0.36), transparent 72%)',
            'radial-gradient(ellipse 56% 48% at 78% 64%, rgba(254, 240, 215, 0.40), transparent 74%)',
            'radial-gradient(ellipse 66% 52% at 24% 86%, rgba(220, 252, 231, 0.30), transparent 74%)',
          ].join(', '),
        }}
      />

      {/* Precision editorial blueprint grid */}
      <div className="absolute inset-0 bg-editorial-grid opacity-75" />

      {/* Subtle hairline engineering traces gliding along grid tracks */}
      <div className="absolute inset-0 overflow-hidden">
        <span
          className="bg-trace-x absolute top-[192px] left-0 h-px w-40"
          style={
            {
              '--trace-dur': '14s',
              backgroundImage:
                'linear-gradient(90deg, transparent 0%, rgba(100,85,232,0.45) 55%, transparent 100%)',
            } as CSSProperties
          }
        />
        <span
          className="bg-trace-x absolute top-[512px] left-0 h-px w-48"
          style={
            {
              '--trace-dur': '18s',
              animationDelay: '-6s',
              backgroundImage:
                'linear-gradient(90deg, transparent 0%, rgba(214,51,108,0.42) 55%, transparent 100%)',
            } as CSSProperties
          }
        />
        <span
          className="bg-trace-y absolute left-[256px] top-0 w-px h-40 hidden sm:block"
          style={
            {
              '--trace-dur': '16s',
              animationDelay: '-4s',
              backgroundImage:
                'linear-gradient(180deg, transparent 0%, rgba(217,119,6,0.38) 55%, transparent 100%)',
            } as CSSProperties
          }
        />
        <span
          className="bg-trace-y absolute right-[256px] top-0 w-px h-44 hidden lg:block"
          style={
            {
              '--trace-dur': '20s',
              animationDelay: '-11s',
              backgroundImage:
                'linear-gradient(180deg, transparent 0%, rgba(5,150,105,0.36) 55%, transparent 100%)',
            } as CSSProperties
          }
        />
      </div>

      {/* Architectural slow-rotating hairline compass arcs in opposite corners */}
      <svg
        viewBox="0 0 600 600"
        fill="none"
        className="bg-arc-cw absolute -top-48 -right-48 h-[460px] w-[460px] sm:h-[620px] sm:w-[620px] opacity-55"
      >
        <circle
          cx="300"
          cy="300"
          r="270"
          stroke="#6455E8"
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="6 12"
        />
        <circle
          cx="300"
          cy="300"
          r="210"
          stroke="#D6336C"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="2 10"
        />
        <circle
          cx="300"
          cy="300"
          r="150"
          stroke="#D97706"
          strokeOpacity="0.14"
          strokeWidth="1"
        />
      </svg>

      <svg
        viewBox="0 0 600 600"
        fill="none"
        className="bg-arc-ccw absolute -bottom-52 -left-52 h-[440px] w-[440px] sm:h-[600px] sm:w-[600px] opacity-50"
      >
        <circle
          cx="300"
          cy="300"
          r="268"
          stroke="#059669"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="8 14"
        />
        <circle
          cx="300"
          cy="300"
          r="204"
          stroke="#6455E8"
          strokeOpacity="0.15"
          strokeWidth="1"
          strokeDasharray="3 11"
        />
      </svg>

      {/* Flowing editorial topographic silk contour lines */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
        className="bg-contour-a absolute -inset-[4%] h-[108%] w-[108%]"
      >
        <defs>
          <linearGradient id="bg-ribbon-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6455E8" stopOpacity="0" />
            <stop offset="28%" stopColor="#6455E8" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#D6336C" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-80 220 C240 130, 520 330, 860 215 C1140 120, 1320 260, 1540 190"
          stroke="url(#bg-ribbon-1)"
          strokeWidth="1.25"
        />
        <path
          d="M-80 258 C260 170, 540 365, 880 252 C1160 160, 1340 295, 1540 228"
          stroke="url(#bg-ribbon-1)"
          strokeWidth="0.95"
          opacity="0.7"
        />
        <path
          d="M-80 680 C280 580, 580 780, 940 650 C1200 555, 1360 690, 1540 630"
          stroke="url(#bg-ribbon-1)"
          strokeWidth="1.15"
          opacity="0.8"
        />
      </svg>

      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
        className="bg-contour-b absolute -inset-[4%] h-[108%] w-[108%]"
      >
        <defs>
          <linearGradient id="bg-ribbon-2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D6336C" stopOpacity="0" />
            <stop offset="35%" stopColor="#D97706" stopOpacity="0.18" />
            <stop offset="72%" stopColor="#059669" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#6455E8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-80 465 C220 555, 560 365, 900 475 C1180 565, 1340 430, 1540 495"
          stroke="url(#bg-ribbon-2)"
          strokeWidth="1.2"
        />
        <path
          d="M-80 502 C240 590, 580 402, 920 510 C1200 600, 1360 468, 1540 532"
          stroke="url(#bg-ribbon-2)"
          strokeWidth="0.9"
          opacity="0.65"
        />
      </svg>

      {/* Soft center-to-edge studio falloff keeping foreground typography crisp */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 78% 74% at 50% 46%, rgba(255, 255, 255, 0.34) 0%, transparent 66%, rgba(23, 22, 38, 0.035) 100%)',
        }}
      />
    </div>
  );
}

export function ViewportVignette() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 vignette-viewport"
    />
  );
}
