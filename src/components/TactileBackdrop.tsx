export function TactileBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Architectural dot-matrix micro-grid */}
      <div className="absolute inset-0 dot-matrix-bg" />

      {/* Soft slow-moving radial ambient glow behind hero KPIs */}
      <div className="ambient-glow absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[340px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(165,180,252,0.14)_0%,rgba(78,186,141,0.06)_45%,transparent_75%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(165,180,252,0.11)_0%,rgba(78,186,141,0.05)_45%,transparent_75%)] blur-2xl" />

      {/* Subtle fixed full-screen SVG fractalNoise film-grain overlay (opacity: 0.04) */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
        <filter id="moneywise-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#moneywise-film-grain)" />
      </svg>
    </div>
  );
}
