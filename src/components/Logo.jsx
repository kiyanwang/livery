// The livery fan mark: swatch chips on one pivot, the tall centre chip locked.
export default function Logo({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0b0c0e" />
      <g transform="translate(32 33) scale(0.38) translate(-179 -76)">
        <rect x="168" y="38" width="22" height="80" rx="6" fill="#f43f5e" transform="rotate(-46 179 118)" />
        <rect x="168" y="38" width="22" height="80" rx="6" fill="#f59e0b" transform="rotate(-23 179 118)" />
        <rect x="168" y="38" width="22" height="80" rx="6" fill="#6366f1" transform="rotate(46 179 118)" />
        <rect x="168" y="38" width="22" height="80" rx="6" fill="#0ea5e9" transform="rotate(23 179 118)" />
        <rect x="165" y="24" width="28" height="104" rx="7" fill="#14b8a6" />
        <circle cx="179" cy="116" r="4" fill="#0b0c0e" fillOpacity="0.85" />
      </g>
    </svg>
  );
}
