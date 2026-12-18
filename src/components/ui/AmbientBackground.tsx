import {memo} from 'react';

export const AmbientBackground = memo(function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F8F7FA] transform-gpu [contain:strict]"
    >
      {/* Single GPU-cached static studio tonal base + subtle perimeter framing */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 68% 50% at 14% 10%, rgba(182, 167, 255, 0.22), transparent 72%)',
            'radial-gradient(ellipse 58% 46% at 86% 22%, rgba(253, 215, 229, 0.32), transparent 72%)',
            'radial-gradient(ellipse 56% 48% at 78% 64%, rgba(254, 240, 215, 0.36), transparent 74%)',
            'radial-gradient(ellipse 66% 52% at 24% 86%, rgba(220, 252, 231, 0.26), transparent 74%)',
            'radial-gradient(ellipse 90% 86% at 50% 48%, transparent 58%, rgba(23, 22, 38, 0.08) 100%)',
          ].join(', '),
        }}
      />

      {/* Subtle static editorial grid */}
      <div className="absolute inset-0 bg-editorial-grid opacity-70" />
    </div>
  );
});
