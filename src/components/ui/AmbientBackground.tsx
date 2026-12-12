export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F8F7FA] transform-gpu [contain:strict]"
    >
      {/* Fine multi-tone architectural grid */}
      <div className="absolute inset-0 bg-editorial-grid opacity-75" />

      {/* Balanced warm-studio ambient washes (lavender, blush rose, amber peach, botanical mint) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 68% 50% at 14% 10%, rgba(182, 167, 255, 0.28), transparent 72%)',
            'radial-gradient(ellipse 58% 46% at 86% 22%, rgba(253, 215, 229, 0.44), transparent 72%)',
            'radial-gradient(ellipse 56% 48% at 78% 64%, rgba(254, 240, 215, 0.48), transparent 74%)',
            'radial-gradient(ellipse 66% 52% at 24% 86%, rgba(220, 252, 231, 0.36), transparent 74%)',
          ].join(', '),
        }}
      />

      {/* Subtle center-to-edge base shading so the light canvas has natural studio falloff */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 78% 74% at 50% 46%, rgba(255, 255, 255, 0.45) 0%, transparent 65%, rgba(23, 22, 38, 0.04) 100%)',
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
