// Generated cover art (SVG data URI) — works offline, no external image hosting needed.
// Used as a fallback whenever a course / class has no custom thumbnail.

const PALETTES = {
  backend: { from: '#1e3a8a', to: '#2563eb', accent: '#93c5fd', glyph: 'API' },
  frontend: { from: '#0369a1', to: '#38bdf8', accent: '#e0f2fe', glyph: 'UI' },
  database: { from: '#134e4a', to: '#0ea5e9', accent: '#99f6e4', glyph: 'SQL' },
  devops: { from: '#1e293b', to: '#3b82f6', accent: '#bfdbfe', glyph: 'CI/CD' },
  'data & ai': { from: '#3730a3', to: '#7c3aed', accent: '#ddd6fe', glyph: 'AI' },
  mobile: { from: '#0e7490', to: '#22d3ee', accent: '#cffafe', glyph: 'APP' },
  design: { from: '#0f766e', to: '#34d399', accent: '#d1fae5', glyph: 'UX' },
  default: { from: '#1d4ed8', to: '#60a5fa', accent: '#dbeafe', glyph: '</>' }
};

const hash = (str = '') => {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
};

export function getCategoryPalette(category = '') {
  return PALETTES[String(category).trim().toLowerCase()] || PALETTES.default;
}

export function coverFor({ title = '', category = '', kind = 'course', id = 0 } = {}) {
  const p = getCategoryPalette(category);
  const h = hash(`${title}|${category}|${id}`);
  const cx1 = 520 + (h % 220);
  const cy1 = 60 + ((h >> 3) % 120);
  const cx2 = 80 + ((h >> 5) % 260);
  const cy2 = 300 + ((h >> 7) % 120);
  const angle = (h % 40) + 115;
  const label = kind === 'class' ? 'TRACK' : p.glyph;
  const stripe =
    kind === 'class'
      ? `<g opacity="0.18" fill="#fff"><rect x="60" y="70" width="320" height="16" rx="8"/><rect x="60" y="104" width="250" height="16" rx="8"/><rect x="60" y="138" width="290" height="16" rx="8"/></g>`
      : `<g opacity="0.16" fill="#fff"><rect x="60" y="70" width="24" height="24" rx="6"/><rect x="96" y="70" width="24" height="24" rx="6"/><rect x="132" y="70" width="24" height="24" rx="6"/></g>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="g" gradientTransform="rotate(${angle})"><stop offset="0" stop-color="${p.from}"/><stop offset="1" stop-color="${p.to}"/></linearGradient>
<pattern id="d" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#fff" opacity="0.16"/></pattern>
</defs>
<rect width="800" height="450" fill="url(#g)"/>
<rect width="800" height="450" fill="url(#d)"/>
<circle cx="${cx1}" cy="${cy1}" r="190" fill="#fff" opacity="0.08"/>
<circle cx="${cx2}" cy="${cy2}" r="130" fill="${p.accent}" opacity="0.14"/>
${stripe}
<text x="740" y="400" text-anchor="end" font-family="Segoe UI,Arial,sans-serif" font-weight="800" font-size="150" fill="#fff" opacity="0.2" letter-spacing="-4">${label}</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const courseCover = (c) =>
  c?.thumbnail_url ||
  c?.thumbnailUrl ||
  coverFor({
    title: c?.title,
    category: c?.category_name || c?.category?.name || c?.category,
    kind: 'course',
    id: c?.id
  });

export const classCover = (c) =>
  c?.thumbnail_url ||
  c?.thumbnailUrl ||
  coverFor({
    title: c?.title,
    category: c?.category_name || c?.category?.name || c?.category,
    kind: 'class',
    id: c?.id
  });
