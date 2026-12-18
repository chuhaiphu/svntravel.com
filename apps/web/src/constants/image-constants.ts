export const IMAGE_FALLBACK_DELAY_MS = 300;

// Repeats the colour, timing and reduced-motion rule of skeleton.module.css,
// since a data URL cannot read CSS variables.
const IMAGE_SKELETON_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">',
  '<style>',
  '.pulse{animation:skeleton-pulse 1.5s ease-in-out infinite}',
  '@keyframes skeleton-pulse{50%{opacity:.5}}',
  '@media (prefers-reduced-motion:reduce){.pulse{animation:none}}',
  '</style>',
  '<rect width="100" height="100" fill="#ffffff"/>',
  '<rect class="pulse" width="100" height="100" fill="#e5e5e5"/>',
  '</svg>',
].join('');

export const IMAGE_SKELETON_PLACEHOLDER =
  `data:image/svg+xml,${encodeURIComponent(IMAGE_SKELETON_SVG)}` as const;
