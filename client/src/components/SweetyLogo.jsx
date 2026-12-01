export default function SweetyLogo({ size = 40, showWordmark = true, compact = false }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className="relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-pink-100 via-rose-50 to-lavender-100 p-1.5 shadow-soft ring-1 ring-pink-200/70"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="sweetyHeartDrop" x1="8" y1="6" x2="40" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="55%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient id="sweetyShine" x1="16" y1="12" x2="26" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          {/* Heart-inspired top lobes tapering into a gentle glucose droplet */}
          <path
            d="M24 42C24 42 9.5 32.8 9.5 20.5C9.5 14.8 13.9 10.5 19.2 10.5C21.6 10.5 23.1 11.6 24 13.1C24.9 11.6 26.4 10.5 28.8 10.5C34.1 10.5 38.5 14.8 38.5 20.5C38.5 32.8 24 42 24 42Z"
            fill="url(#sweetyHeartDrop)"
          />
          {/* Inner glucose droplet highlight */}
          <path
            d="M24 18.5C24 18.5 19.2 24.4 19.2 27.6C19.2 30.25 21.35 32.4 24 32.4C26.65 32.4 28.8 30.25 28.8 27.6C28.8 24.4 24 18.5 24 18.5Z"
            fill="url(#sweetyShine)"
          />
          <circle cx="22.4" cy="27.2" r="1.35" fill="#FFFFFF" fillOpacity="0.9" />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="text-lg font-extrabold tracking-tight text-sweety-navy">
            Sweety
          </span>
          {!compact && (
            <span className="text-[11px] font-medium text-sweety-muted">
              A little care, one reading at a time.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
