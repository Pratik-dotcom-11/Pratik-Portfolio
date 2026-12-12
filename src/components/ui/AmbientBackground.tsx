export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#08090D]"
    >
      {/* Fine architectural grid */}
      <div className="absolute inset-0 bg-architectural-grid opacity-75" />

      {/* Lightweight radial lighting (zero CSS blur filters or SVG turbulence) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 70% 50% at 20% 10%, rgba(120, 87, 255, 0.14), transparent 70%)',
            'radial-gradient(ellipse 60% 45% at 85% 35%, rgba(0, 217, 255, 0.08), transparent 70%)',
            'radial-gradient(ellipse 80% 60% at 50% 95%, rgba(21, 19, 38, 0.85), transparent 75%)',
          ].join(', '),
        }}
      />
    </div>
  );
}
