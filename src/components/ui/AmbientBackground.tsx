export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F8F7FA]"
    >
      {/* Fine multi-tone architectural grid */}
      <div className="absolute inset-0 bg-editorial-grid opacity-80" />

      {/* Warm multi-color ambient studio washes (lavender, blush rose, amber peach, sage — zero blue) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 65% 48% at 14% 10%, rgba(182, 167, 255, 0.28), transparent 70%)',
            'radial-gradient(ellipse 56% 44% at 86% 22%, rgba(253, 215, 229, 0.45), transparent 72%)',
            'radial-gradient(ellipse 55% 46% at 78% 66%, rgba(254, 240, 215, 0.48), transparent 74%)',
            'radial-gradient(ellipse 65% 50% at 24% 86%, rgba(220, 252, 231, 0.36), transparent 74%)',
          ].join(', '),
        }}
      />

      {/* Full-viewport studio vignette overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 84% 80% at 50% 48%, transparent 55%, rgba(23, 22, 38, 0.055) 82%, rgba(23, 22, 38, 0.13) 100%)',
          boxShadow: 'inset 0 0 120px rgba(23, 22, 38, 0.08)',
        }}
      />
    </div>
  );
}
