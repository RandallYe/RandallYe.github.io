import { themeSvg } from './themed-svg';

// Raw SVG sources served under /posts/, keyed by their public URL path.
const sources = Object.fromEntries(Object.entries(import.meta.glob<string>('/public/posts/**/*.svg', { query: '?raw', import: 'default', eager: true }))
  .map(([path, markup]) => [path.slice('/public'.length), markup]));

const prefixFor = (path: string, context: string) => `${context}-${path.split('/').pop()!.replace(/\.svg$/, '').replace(/[^\w-]/g, '-')}`;

/** Inline, theme-aware markup for a post SVG, or `undefined` when the path is not a post SVG. */
export function themedPostFigure(path: string, label: string, context = 'figure'): string | undefined {
  const markup = sources[path];
  return markup === undefined ? undefined : themeSvg(markup, prefixFor(path, context), label);
}

/** Replace <img> references to post SVGs in an article body with their inline, theme-aware markup. */
export const inlinePostFigures = (html: string) => html.replace(/<img src="(\/posts\/[^"]+\.svg)" alt="([^"]*)">/g,
  (match, path: string, alt: string) => themedPostFigure(path, alt.replaceAll('&quot;', '"').replaceAll('&amp;', '&')) ?? match);
