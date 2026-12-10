import { themeSvg } from './themed-svg';

// Raw SVG figures of the Markdown posts, read from their unpublished source folders under posts/
// and keyed by the root-relative path the post records use (e.g. /posts/formal_AI_workflow/fig1.svg).
const sources: Record<string, string> = import.meta.glob<string>('/posts/**/*.svg', { query: '?raw', import: 'default', eager: true });

const prefixFor = (path: string, context: string) => `${context}-${path.split('/').pop()!.replace(/\.svg$/, '').replace(/[^\w-]/g, '-')}`;

/** Inline, theme-aware markup for a post SVG, or `undefined` when the path is not a post SVG. */
export function themedPostFigure(path: string, label: string, context = 'figure', fixedPalette = false): string | undefined {
  const markup = sources[path];
  return markup === undefined ? undefined : themeSvg(markup, prefixFor(path, context), label, { fixedPalette });
}

// Diagrams much wider than tall become unreadable when shrunk to a phone screen, so they keep a
// minimum width inside a keyboard-scrollable container instead (see `.figure-scroll` in global.css).
const WIDE_ASPECT = 2.5;
const isWide = (svg: string) => {
  const box = svg.match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/);
  return box !== null && Number(box[1]) / Number(box[2]) > WIDE_ASPECT;
};

/** Replace <img> references to post SVGs in an article body with their inline, theme-aware markup. */
export const inlinePostFigures = (html: string, fixedPalette = false) => html.replace(/<img src="(\/posts\/[^"]+\.svg)" alt="([^"]*)">/g, (_match, path: string, alt: string) => {
  const svg = themedPostFigure(path, alt.replaceAll('&quot;', '"').replaceAll('&amp;', '&'), 'figure', fixedPalette);
  // Post SVGs are not published as files, so an unknown one would be a broken image.
  if (!svg) throw new Error(`No source SVG for ${path}`);
  return isWide(svg) ? `<div class="figure-scroll" tabindex="0" role="group" aria-label="Scrollable diagram">${svg}</div>` : svg;
});
