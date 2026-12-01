/** Small outline icons (24x24 grid, drawn with the current text colour). */
const PATHS = {
  view: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  filter: 'M3 5h18l-7 8v6l-4 2v-8z',
  settings:
    'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100',
  palette:
    'M12 3a9 9 0 1 0 0 18c1 0 1.500-.7 1.500-1.500 0-.5-.2-.8-.5-1.200-.3-.4-.5-.7-.5-1.300 0-.8.7-1.500 1.500-1.500H16a5 5 0 0 0 5-5c0-4-4-7.500-9-7.500z',
  album: 'M4 4h12a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2zM18 8h2v12h-2',
  card: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 7h6M9 17h6',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  socket: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  element: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 0-3-1-5 2-9.500z',
  source:
    'M12 3a8 8 0 0 0-8 8c0 3 1.500 5 3 6v3h10v-3c1.500-1 3-3 3-6a8 8 0 0 0-8-8zM9 12h.01M15 12h.01',
  effect: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  tag: 'M3 12V4h8l10 10-8 8zM7.500 8h.01',
  clear: 'M6 6l12 12M18 6L6 18',
  reset: 'M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5',
} as const;

export type IconName = keyof typeof PATHS;

export function icon(name: IconName): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `icon icon-${name}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', PATHS[name]);
  svg.append(path);
  return svg;
}
