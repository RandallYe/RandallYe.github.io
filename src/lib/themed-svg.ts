// An SVG loaded through <img> cannot see the page's theme toggle, so simple diagram SVGs
// are inlined instead and recoloured by CSS (see `.themed-figure` in global.css). Only
// structural attributes change here: IDs are prefixed so several figures can share a
// page, and the accessible name comes from the caller's alt text. Colours, geometry and
// text are left exactly as authored. `fixedPalette` marks a diagram whose own palette must
// survive both themes, so CSS leaves its authored colours alone.
// `use` and `clipPath` cover diagrams converted from PDF (such as the QANAD framework), whose text is drawn as reused glyph paths.
const ALLOWED_ELEMENTS = new Set(['svg', 'title', 'desc', 'defs', 'marker', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'use', 'clipPath']);

const escapeAttribute = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export function themeSvg(markup: string, prefix: string, label: string, { fixedPalette = false } = {}): string {
  if (!/^[a-z][\w-]*$/.test(prefix)) throw new Error(`Invalid SVG ID prefix: ${prefix}`);
  const svg = markup
    .replace(/^﻿?(?:<\?xml[^>]*\?>\s*)?/, '')
    .trim();
  if (!svg.startsWith('<svg ') || !svg.endsWith('</svg>')) throw new Error(`${prefix}: expected a single <svg> element`);
  for (const [, name] of svg.matchAll(/<([a-zA-Z][\w:-]*)/g)) {
    if (!ALLOWED_ELEMENTS.has(name)) throw new Error(`${prefix}: unsupported SVG element <${name}>`);
  }
  // Only references to IDs inside the same SVG are allowed; they are scoped below like other IDs.
  if (/\s(?:on[a-z]+|style)=|\s(?:xlink:)?href="(?!#)/i.test(svg)) throw new Error(`${prefix}: scripts, inline styles and links are not inlined`);
  const ids = new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]));
  const scoped = (id: string) => {
    if (!ids.has(id)) throw new Error(`${prefix}: reference to unknown ID #${id}`);
    return `${prefix}-${id}`;
  };
  return svg
    .replace(/\sid="([^"]+)"/g, (_match, id: string) => ` id="${scoped(id)}"`)
    .replace(/url\(#([^)]+)\)/g, (_match, id: string) => `url(#${scoped(id)})`)
    .replace(/\s((?:xlink:)?href)="#([^"]+)"/g, (_match, attribute: string, id: string) => ` ${attribute}="#${scoped(id)}"`)
    .replace(/\saria-labelledby="[^"]*"/, '')
    // The source may already carry an aria-label on its root; remove it before adding the caller's.
    .replace(/(<svg\b[^>]*?)\saria-label="[^"]*"/, '$1')
    .replace(/^<svg /, `<svg class="themed-figure"${fixedPalette ? ' data-fixed-palette="true"' : ''} aria-label="${escapeAttribute(label)}" `)
    .replace(/^(<svg (?![^>]*\srole=)[^>]*)>/, '$1 role="img">');
}
