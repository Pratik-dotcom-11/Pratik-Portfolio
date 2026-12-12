export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#08090D]"
    >
      {/* Fine architectural grid */}
      <div className="absolute inset-0 bg-architectural-grid opacity-80" />

      {/* Midnight violet radial foundation */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(21,19,38,0.95),transparent_70%)]" />

      {/* Lightweight CSS animated gradient orbs */}
      <div className="animate-orb-slow absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full bg-[#7857FF]/12 blur-[130px]" />
      <div className="animate-orb-reverse absolute top-[35%] -right-40 h-[460px] w-[460px] rounded-full bg-[#00D9FF]/8 blur-[130px]" />
      <div className="animate-orb-slow absolute -bottom-48 left-[22%] h-[500px] w-[500px] rounded-full bg-[#151326]/90 blur-[110px]" />

      {/* Fine noise grain texture */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
