const PALETTES = [
  ["#0b8f6c", "#bff0df", "#10201c", "#ff7a52"],
  ["#1d2430", "#f4c542", "#8fa3bf", "#fff"],
  ["#e8653f", "#ffe3d3", "#3a1a12", "#ffd166"],
  ["#c9dedb", "#0e8c8c", "#1f2d2c", "#fff"],
  ["#4b3f8f", "#d9d2ff", "#17122f", "#5ee0b5"],
  ["#f2c14e", "#2b2b2b", "#7a5b10", "#fff"],
] as const;

const SHAPES: Record<string, (a: string, b: string, c: string) => string> = {
  dumbbell: (a, b) =>
    `<g transform="rotate(-14 300 200)"><rect x="190" y="186" width="220" height="28" rx="10" fill="${b}"/><g fill="${a}"><rect x="150" y="125" width="52" height="150" rx="16"/><rect x="398" y="125" width="52" height="150" rx="16"/><rect x="108" y="150" width="36" height="100" rx="13"/><rect x="456" y="150" width="36" height="100" rx="13"/></g></g>`,
  kettle: (a, b) =>
    `<path d="M240 175v-45q0-45 60-45t60 45v45" fill="none" stroke="${a}" stroke-width="30"/><circle cx="300" cy="235" r="102" fill="${a}"/><rect x="235" y="318" width="130" height="22" rx="8" fill="${a}"/><circle cx="300" cy="235" r="46" fill="${b}"/>`,
  mat: (a, b, c) =>
    `<rect x="100" y="285" width="400" height="40" rx="14" fill="${a}"/><circle cx="215" cy="205" r="80" fill="${b}"/><path d="M165 170q35-40 85-22" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="335" y="130" width="62" height="155" rx="20" fill="${c}"/><rect x="351" y="105" width="30" height="30" rx="6" fill="${a}"/><circle cx="450" cy="250" r="35" fill="none" stroke="${a}" stroke-width="18"/>`,
  watch: (a, b, c) =>
    `<rect x="282" y="55" width="36" height="35" rx="6" fill="${a}"/><circle cx="300" cy="215" r="132" fill="${a}"/><circle cx="300" cy="215" r="104" fill="${b}"/><path d="M300 215V140M300 215l52 32" stroke="${c}" stroke-width="14" stroke-linecap="round"/><circle cx="300" cy="215" r="13" fill="${c}"/>`,
  bowl: (a, b, c) =>
    `<path d="M150 200h300q-10 140-150 140T150 200z" fill="${a}"/><circle cx="225" cy="182" r="38" fill="${b}"/><circle cx="295" cy="160" r="48" fill="${c}"/><circle cx="372" cy="180" r="40" fill="${b}"/><path d="M330 130q40-60 90-45-20 55-90 45z" fill="${a}"/>`,
  tee: (a, b) =>
    `<path d="M235 85l-110 55 35 80 45-18v130h190V202l45 18 35-80-110-55q-15 40-65 40t-65-40z" fill="${a}"/><path d="M258 215h84M300 185v60" stroke="${b}" stroke-width="16" stroke-linecap="round"/>`,
  bottle: (a, b, c) =>
    `<rect x="265" y="55" width="70" height="40" rx="9" fill="${c}"/><rect x="235" y="95" width="130" height="255" rx="36" fill="${a}"/><rect x="235" y="190" width="130" height="75" fill="${b}"/>`,
};

export function BlogArt({
  icon = "dumbbell",
  tone = 0,
  label = "",
  className = "art",
}: {
  icon?: string;
  tone?: number;
  label?: string;
  className?: string;
}) {
  const [bg, a, b, c] = PALETTES[((Math.trunc(tone) % PALETTES.length) + PALETTES.length) % PALETTES.length];
  const shape = (SHAPES[icon] ?? SHAPES.dumbbell)(a, b, c);

  return (
    <svg
      className={className}
      viewBox="0 0 600 400"
      preserveAspectRatio="xMidYMid slice"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <rect width="600" height="400" fill={bg} />
      <circle cx="500" cy="60" r="150" fill={a} opacity=".13" />
      <circle cx="70" cy="370" r="120" fill={a} opacity=".13" />
      <ellipse cx="300" cy="352" rx="190" ry="12" fill="#000" opacity=".16" />
      <g dangerouslySetInnerHTML={{ __html: shape }} />
    </svg>
  );
}
