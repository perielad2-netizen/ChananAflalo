type Tone = "light" | "dark" | "mono";

const tones = {
  light: { ink: "#14263D", gold: "#B89B60", teal: "#426C65", paper: "#F8F5EE" },
  dark: { ink: "#F8F5EE", gold: "#D4BC84", teal: "#8FB8B0", paper: "#14263D" },
  mono: { ink: "currentColor", gold: "currentColor", teal: "currentColor", paper: "none" },
};

export function Emblem({ className = "size-14", tone = "light", title }: { className?: string; tone?: Tone; title?: string }) {
  const color = tones[tone];
  return (
    <svg className={className} viewBox="0 0 160 160" role={title ? "img" : "presentation"} aria-hidden={title ? undefined : true} aria-label={title}>
      <g fill="none" stroke={color.ink} strokeWidth="1.6" opacity={tone === "mono" ? 0.55 : 0.45}>
        <path d="M80 10 L146 122 H14 Z" />
        <path d="M80 150 L14 38 H146 Z" />
      </g>
      <path d="M28 112c18-12 36-12 52 0v28c-16-12-34-12-52 0Z" fill={color.paper} stroke={color.ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M132 112c-18-12-36-12-52 0v28c16-12 34-12 52 0Z" fill={color.paper} stroke={color.ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M80 112v28" stroke={color.gold} strokeWidth="2" />
      <path d="M80 50v58" stroke={color.ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="80" cy="44" r="4.5" fill={color.gold} />
      <path d="M38 62h84" stroke={color.gold} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M68 62l8-12 10 24 8-12" stroke={color.teal} strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M54 64v16M106 64v16" stroke={color.ink} strokeWidth="1.8" />
      <path d="M42 82h24c0 12-24 12-24 0Z" fill={color.paper} stroke={color.ink} strokeWidth="2" />
      <path d="M94 82h24c0 12-24 12-24 0Z" fill={color.paper} stroke={color.ink} strokeWidth="2" />
    </svg>
  );
}
