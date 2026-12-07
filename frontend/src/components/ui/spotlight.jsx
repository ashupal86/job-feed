export function Spotlight({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute -top-32 left-1/2 h-[34rem] w-[52rem] -translate-x-1/2 opacity-70 ${className}`}
      fill="none"
      viewBox="0 0 900 600"
    >
      <g filter="url(#spotlight-blur)">
        <ellipse cx="450" cy="140" fill="url(#spotlight-gradient)" rx="310" ry="180" />
      </g>
      <defs>
        <filter
          id="spotlight-blur"
          width="1200"
          height="1000"
          x="-150"
          y="-300"
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
        >
          <feGaussianBlur stdDeviation="55" />
        </filter>
        <linearGradient id="spotlight-gradient" x1="140" x2="760" y1="140" y2="140">
          <stop stopColor="#C5F36B" stopOpacity=".4" />
          <stop offset="1" stopColor="#5E9F67" stopOpacity=".12" />
        </linearGradient>
      </defs>
    </svg>
  );
}
