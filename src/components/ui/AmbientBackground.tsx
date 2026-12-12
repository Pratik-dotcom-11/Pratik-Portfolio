export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F7F8FC]"
    >
      {/* Fine architectural grid */}
      <div className="absolute inset-0 bg-editorial-grid opacity-80" />

      {/* Lightweight radial studio washes (zero CSS blur filters) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 68% 48% at 14% 8%, rgba(182, 167, 255, 0.24), transparent 72%)',
            'radial-gradient(ellipse 58% 44% at 86% 24%, rgba(238, 244, 255, 0.95), transparent 72%)',
            'radial-gradient(ellipse 75% 55% at 50% 92%, rgba(240, 238, 255, 0.85), transparent 75%)',
          ].join(', '),
        }}
      />
    </div>
  );
}
