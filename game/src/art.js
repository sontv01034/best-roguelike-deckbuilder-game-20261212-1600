// art.js — every creature is an inline SVG drawn from primitives in code.
// No image files: the whole bestiary is these path strings, tinted per foe.

const eye = (x, y, r = 4, fill = "#ffe9a8") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#10131f"/>`;

const SHAPES = {
  keeper: (h) => `
    <path d="M100 30 L138 78 L128 190 L72 190 L62 78 Z" fill="hsl(${h} 45% 26%)"/>
    <path d="M100 30 L138 78 L100 92 L62 78 Z" fill="hsl(${h} 55% 38%)"/>
    <circle cx="100" cy="66" r="21" fill="#e8c39a"/>
    <path d="M76 58 Q100 30 124 58 L118 44 Q100 34 82 44 Z" fill="hsl(${h} 60% 20%)"/>
    ${eye(92, 66, 3.4, "#20304a")}${eye(108, 66, 3.4, "#20304a")}
    <path d="M92 80 Q100 85 108 80" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M64 96 L34 140" stroke="#e8c39a" stroke-width="11" stroke-linecap="round"/>
    <path d="M136 96 L164 128" stroke="#e8c39a" stroke-width="11" stroke-linecap="round"/>
    <rect x="150" y="118" width="30" height="40" rx="5" fill="#2b2f45" stroke="#c9a24b" stroke-width="3"/>
    <circle cx="165" cy="138" r="11" fill="#ffd970"/>
    <circle cx="165" cy="138" r="20" fill="#ffd970" opacity="0.25"/>
    <path d="M158 118 Q165 104 172 118" stroke="#c9a24b" stroke-width="3" fill="none"/>
    <path d="M72 190 L128 190 L134 204 L66 204 Z" fill="hsl(${h} 40% 16%)"/>`,
  gull: (h) => `
    <ellipse cx="100" cy="118" rx="52" ry="40" fill="hsl(${h} 30% 82%)"/>
    <path d="M52 108 Q10 66 22 40 Q64 58 82 96 Z" fill="hsl(${h} 35% 62%)"/>
    <path d="M148 108 Q190 66 178 40 Q136 58 118 96 Z" fill="hsl(${h} 35% 62%)"/>
    <circle cx="100" cy="72" r="27" fill="hsl(${h} 25% 92%)"/>
    <path d="M100 78 L128 90 L100 98 L84 88 Z" fill="#f2a541"/>
    ${eye(90, 68, 4.5)}${eye(112, 68, 4.5)}
    <path d="M80 56 L94 62 M120 56 L106 62" stroke="#33404f" stroke-width="4" stroke-linecap="round"/>
    <path d="M84 156 L80 186 M116 156 L120 186" stroke="#f2a541" stroke-width="5" stroke-linecap="round"/>
    <path d="M66 186 L94 186 M106 186 L134 186" stroke="#f2a541" stroke-width="5" stroke-linecap="round"/>`,
  crab: (h) => `
    <path d="M30 150 L8 178 M44 162 L26 194 M156 162 L174 194 M170 150 L192 178" stroke="hsl(${h} 55% 34%)" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="100" cy="126" rx="62" ry="46" fill="hsl(${h} 62% 44%)"/>
    <path d="M48 112 Q100 76 152 112 Q100 96 48 112Z" fill="hsl(${h} 70% 56%)"/>
    <circle cx="36" cy="78" r="27" fill="hsl(${h} 62% 40%)"/>
    <path d="M36 78 L14 52 Q40 48 48 66 Z" fill="hsl(${h} 70% 52%)"/>
    <circle cx="164" cy="78" r="27" fill="hsl(${h} 62% 40%)"/>
    <path d="M164 78 L186 52 Q160 48 152 66 Z" fill="hsl(${h} 70% 52%)"/>
    <path d="M82 88 L78 62 M118 88 L122 62" stroke="hsl(${h} 55% 30%)" stroke-width="6" stroke-linecap="round"/>
    ${eye(78, 58, 7)}${eye(122, 58, 7)}
    <path d="M78 140 Q100 152 122 140" stroke="#5c2413" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="118" r="6" fill="hsl(${h} 45% 30%)"/><circle cx="130" cy="118" r="6" fill="hsl(${h} 45% 30%)"/>`,
  eel: (h) => `
    <path d="M40 190 Q30 110 78 96 Q128 82 118 44 Q112 20 140 16" fill="none" stroke="hsl(${h} 55% 38%)" stroke-width="30" stroke-linecap="round"/>
    <path d="M40 190 Q30 110 78 96 Q128 82 118 44" fill="none" stroke="hsl(${h} 70% 52%)" stroke-width="12" stroke-linecap="round" opacity="0.7"/>
    <ellipse cx="146" cy="22" rx="24" ry="17" fill="hsl(${h} 55% 42%)" transform="rotate(-18 146 22)"/>
    <path d="M162 30 L186 40 L160 42 Z" fill="hsl(${h} 60% 34%)"/>
    ${eye(140, 16, 5)}
    <path d="M66 132 L40 118 L52 148 Z M96 92 L74 72 L72 104 Z" fill="hsl(${h} 80% 62%)" opacity="0.85"/>
    <path d="M120 60 l10 -14 l2 16 l14 -8 l-6 16" stroke="#ffe970" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <path d="M52 168 l8 -12 l2 14 l12 -6 l-4 14" stroke="#ffe970" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
  acolyte: (h) => `
    <path d="M100 24 L146 84 L136 198 L64 198 L54 84 Z" fill="hsl(${h} 42% 24%)"/>
    <path d="M100 24 L146 84 L100 104 L54 84 Z" fill="hsl(${h} 50% 34%)"/>
    <ellipse cx="100" cy="70" rx="24" ry="28" fill="#141021"/>
    ${eye(90, 68, 4, "#b79cff")}${eye(110, 68, 4, "#b79cff")}
    <path d="M88 88 Q100 94 112 88" stroke="#b79cff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M58 110 L26 150 M142 110 L174 150" stroke="hsl(${h} 42% 30%)" stroke-width="14" stroke-linecap="round"/>
    <circle cx="24" cy="156" r="13" fill="#8fd8ff" opacity="0.9"/>
    <circle cx="24" cy="156" r="24" fill="#8fd8ff" opacity="0.22"/>
    <circle cx="176" cy="156" r="13" fill="#8fd8ff" opacity="0.9"/>
    <circle cx="176" cy="156" r="24" fill="#8fd8ff" opacity="0.22"/>
    <path d="M100 118 l10 20 l-10 20 l-10 -20 Z" fill="#b79cff"/>`,
  jelly: (h) => `
    <path d="M34 104 Q34 34 100 34 Q166 34 166 104 Q150 88 134 104 Q118 88 100 104 Q82 88 66 104 Q50 88 34 104Z" fill="hsl(${h} 65% 62%)" opacity="0.92"/>
    <path d="M52 96 Q56 48 100 44 Q144 48 148 96 Q100 76 52 96Z" fill="hsl(${h} 80% 78%)" opacity="0.8"/>
    ${eye(82, 76, 5)}${eye(118, 76, 5)}
    <path d="M88 92 Q100 98 112 92" stroke="#5c1e44" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M52 104 Q40 146 56 182 M82 108 Q74 152 88 194 M118 108 Q126 152 112 194 M148 104 Q160 146 144 182"
      stroke="hsl(${h} 70% 58%)" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>
    <circle cx="70" cy="60" r="6" fill="#fff" opacity="0.55"/><circle cx="128" cy="54" r="4" fill="#fff" opacity="0.55"/>`,
  brute: (h) => `
    <path d="M58 84 L30 168 M142 84 L172 160" stroke="hsl(${h} 38% 40%)" stroke-width="24" stroke-linecap="round"/>
    <path d="M100 52 L148 84 L140 196 L60 196 L52 84 Z" fill="hsl(${h} 34% 34%)"/>
    <path d="M60 120 L140 120 L140 140 L60 140Z" fill="#4a3421"/>
    <rect x="90" y="118" width="20" height="24" fill="#c9a24b"/>
    <circle cx="100" cy="46" r="27" fill="#d9a878"/>
    <path d="M72 40 Q100 12 128 40 L124 26 Q100 16 76 26Z" fill="#3a3f52"/>
    ${eye(90, 46, 4, "#20304a")}${eye(110, 46, 4, "#20304a")}
    <path d="M86 62 Q100 56 114 62" stroke="#7a4a28" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M172 160 L186 116 M160 128 L198 128 M186 116 l-8 -14 M186 116 l12 -10" stroke="#59617a" stroke-width="9" stroke-linecap="round"/>
    <circle cx="30" cy="176" r="14" fill="#d9a878"/>`,
  siren: (h) => `
    <path d="M84 92 Q20 60 14 14 Q70 22 96 66 Z" fill="hsl(${h} 45% 40%)"/>
    <path d="M116 92 Q180 60 186 14 Q130 22 104 66 Z" fill="hsl(${h} 45% 40%)"/>
    <path d="M84 100 Q34 96 22 66 Q66 66 92 84Z" fill="hsl(${h} 55% 54%)"/>
    <path d="M116 100 Q166 96 178 66 Q134 66 108 84Z" fill="hsl(${h} 55% 54%)"/>
    <path d="M100 62 L132 108 L122 198 L78 198 L68 108 Z" fill="hsl(${h} 40% 28%)"/>
    <circle cx="100" cy="52" r="23" fill="#ecd9c8"/>
    <path d="M78 44 Q84 16 100 22 Q116 16 122 44 Q110 32 100 34 Q90 32 78 44Z" fill="hsl(${h} 60% 22%)"/>
    <path d="M84 26 Q76 6 62 2 M116 26 Q124 6 138 2" stroke="hsl(${h} 60% 30%)" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${eye(92, 52, 3.6, "#3a1440")}${eye(108, 52, 3.6, "#3a1440")}
    <ellipse cx="100" cy="66" rx="5" ry="7" fill="#8e2f4f"/>
    <circle cx="100" cy="118" r="9" fill="#ffd970" opacity="0.9"/>`,
  warden: (h) => `
    <path d="M100 14 L160 70 L148 204 L52 204 L40 70 Z" fill="hsl(${h} 44% 20%)"/>
    <path d="M100 14 L160 70 L100 96 L40 70 Z" fill="hsl(${h} 52% 30%)"/>
    <ellipse cx="100" cy="62" rx="27" ry="32" fill="#0b1226"/>
    ${eye(88, 60, 5, "#7fe7ff")}${eye(112, 60, 5, "#7fe7ff")}
    <path d="M84 82 Q100 90 116 82" stroke="#7fe7ff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M46 96 L14 160 M154 96 L188 148" stroke="hsl(${h} 44% 26%)" stroke-width="18" stroke-linecap="round"/>
    <rect x="168" y="128" width="34" height="46" rx="6" fill="#1b2440" stroke="#7fe7ff" stroke-width="3"/>
    <circle cx="185" cy="151" r="12" fill="#7fe7ff"/>
    <circle cx="185" cy="151" r="24" fill="#7fe7ff" opacity="0.2"/>
    <path d="M60 130 Q100 112 140 130 M58 158 Q100 140 142 158" stroke="#7fe7ff" stroke-width="4" fill="none" opacity="0.6"/>
    <path d="M100 104 l12 24 l-12 24 l-12 -24Z" fill="#7fe7ff" opacity="0.85"/>
    <path d="M70 30 L58 8 M130 30 L142 8" stroke="hsl(${h} 60% 40%)" stroke-width="6" stroke-linecap="round"/>`,
  shrine: (h) => `
    <path d="M40 198 L56 96 L144 96 L160 198Z" fill="hsl(${h} 30% 30%)"/>
    <path d="M100 20 L152 96 L48 96Z" fill="hsl(${h} 45% 38%)"/>
    <circle cx="100" cy="140" r="30" fill="#9fe8c0" opacity="0.9"/>
    <circle cx="100" cy="140" r="48" fill="#9fe8c0" opacity="0.2"/>
    ${eye(100, 140, 8, "#0d2b1c")}`,
  wreck: (h) => `
    <path d="M20 150 L180 150 L158 192 L44 192Z" fill="hsl(${h} 35% 30%)"/>
    <path d="M100 150 L100 30 M100 44 L150 96 L100 96" stroke="#8a6a44" stroke-width="7" fill="none"/>
    <path d="M100 44 L150 96 L100 96Z" fill="#e8dcc0" opacity="0.85"/>
    <rect x="128" y="118" width="38" height="30" rx="4" fill="#4a3421" stroke="#c9a24b" stroke-width="3"/>`,
};

export function creatureSvg(art, hue, cls = "") {
  const draw = SHAPES[art] || SHAPES.gull;
  return `<svg class="creature ${cls}" viewBox="0 0 200 210" role="img" aria-label="${art}">${draw(hue)}</svg>`;
}

export function lanternSvg(size = 54) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 60 60" aria-hidden="true">
    <path d="M24 8 Q30 0 36 8" stroke="#c9a24b" stroke-width="3" fill="none"/>
    <rect x="16" y="10" width="28" height="40" rx="6" fill="#232842" stroke="#c9a24b" stroke-width="3"/>
    <circle cx="30" cy="30" r="10" fill="#ffd970"/>
    <circle cx="30" cy="30" r="17" fill="#ffd970" opacity="0.28"/>
    <path d="M16 22 L44 22 M16 38 L44 38" stroke="#c9a24b" stroke-width="2" opacity="0.6"/>
  </svg>`;
}
