export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F8F7FA] transform-gpu [contain:strict]"
    >
      {/* Fine multi-tone architectural grid */}
      <div className="absolute inset-0 bg-editorial-grid opacity-60" />

      {/* Minimal moving ambient studio lights (lavender, blush rose, warm amber, soft mint — zero blue) */}
      <div
        className="bg-aurora-a absolute -top-[20%] -left-[12%] h-[62vmax] w-[62vmax] rounded-full"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(167, 139, 250, 0.25) 0%, rgba(100, 85, 232, 0.10) 40%, transparent 72%)',
        }}
      />
      <div
        className="bg-aurora-b absolute top-[4%] -right-[14%] h-[58vmax] w-[58vmax] rounded-full"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(244, 114, 182, 0.23) 0%, rgba(214, 51, 108, 0.09) 42%, transparent 72%)',
        }}
      />
      <div
        className="bg-aurora-c absolute bottom-[-18%] right-[8%] h-[56vmax] w-[56vmax] rounded-full"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.23) 0%, rgba(245, 158, 11, 0.09) 42%, transparent 72%)',
        }}
      />
      <div
        className="bg-aurora-d absolute bottom-[-16%] -left-[10%] h-[54vmax] w-[54vmax] rounded-full"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(52, 211, 153, 0.18) 0%, rgba(5, 150, 105, 0.07) 42%, transparent 72%)',
        }}
      />

      {/* Minimal diagonal drifting studio light beams */}
      <div
        className="bg-light-sweep-a absolute -inset-y-[25%] left-[12%] w-[44vw] max-w-[620px]"
        style={{
          backgroundImage:
            'linear-gradient(90deg, transparent 0%, rgba(182, 167, 255, 0.16) 35%, rgba(255, 255, 255, 0.55) 50%, rgba(253, 215, 229, 0.16) 65%, transparent 100%)',
        }}
      />
      <div
        className="bg-light-sweep-b absolute -inset-y-[25%] right-[10%] w-[38vw] max-w-[540px]"
        style={{
          backgroundImage:
            'linear-gradient(90deg, transparent 0%, rgba(254, 240, 215, 0.22) 38%, rgba(255, 255, 255, 0.48) 52%, rgba(214, 51, 108, 0.10) 68%, transparent 100%)',
        }}
      />

      {/* Subtle center-to-edge studio falloff keeping typography crisp */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 78% 74% at 50% 46%, rgba(255, 255, 255, 0.35) 0%, transparent 66%, rgba(23, 22, 38, 0.035) 100%)',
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
