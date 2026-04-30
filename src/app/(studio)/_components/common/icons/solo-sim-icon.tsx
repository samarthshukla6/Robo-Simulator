interface SoloSimIconProps {
  className?: string;
  size?: number;
}

/** Robot arm / sim — used for Solo Sim nav entry. */
export function SoloSimIcon({ className, size = 24 }: SoloSimIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M12 3v4" />
      <path d="M9 7h6" />
      <path d="M10 11h4v6a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2v-6z" />
      <path d="M8 21h8" />
      <circle cx="12" cy="5" r="2" />
    </svg>
  );
}
