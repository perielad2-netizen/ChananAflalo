export function BookArt({ className = "h-44 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 190" className={className} aria-hidden="true">
      <ellipse cx="122" cy="168" rx="86" ry="12" fill="rgba(0,0,0,0.28)" />
      <g transform="translate(34 36) rotate(-11 28 62)">
        <rect width="58" height="124" rx="4" fill="#F8F5EE" />
        <rect width="12" height="124" rx="2" fill="#6E5730" />
        <rect x="18" y="22" width="28" height="3" fill="#B89B60" />
        <rect x="18" y="32" width="22" height="2" fill="#14263D" opacity="0.35" />
      </g>
      <g transform="translate(78 24)">
        <rect width="70" height="138" rx="4" fill="#F4EFE4" />
        <rect width="14" height="138" rx="2" fill="#B89B60" />
        <rect x="24" y="28" width="32" height="46" rx="2" fill="#14263D" />
        <rect x="28" y="84" width="26" height="2" fill="#6E5730" />
        <rect x="28" y="92" width="20" height="2" fill="#6E5730" opacity="0.6" />
      </g>
      <g transform="translate(138 40) rotate(9 30 60)">
        <rect width="62" height="118" rx="4" fill="#426C65" />
        <rect width="12" height="118" rx="2" fill="#F8F5EE" />
        <rect x="22" y="26" width="28" height="3" fill="#F8F5EE" opacity="0.85" />
        <rect x="22" y="36" width="20" height="2" fill="#F8F5EE" opacity="0.55" />
      </g>
    </svg>
  );
}
