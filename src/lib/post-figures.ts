import type { ImageMetadata } from 'astro';
import { themeSvg } from './themed-svg';

// Raw SVG figures of the Markdown posts, read from their unpublished source folders under posts/
// and keyed by the root-relative path the post records use (e.g. /posts/formal_AI_workflow/fig1.svg).
const sources: Record<string, string> = import.meta.glob<string>('/posts/**/*.svg', { query: '?raw', import: 'default', eager: true });

// Raster (PNG) figures of the Markdown posts, bundled by Vite as hashed assets under _astro/,
// keyed the same way. The metadata carries the URL and the intrinsic width and height.
// posts/SEFM_DataMod/ is left out: that report's images are published from public/posts/.
const rasters: Record<string, ImageMetadata> = import.meta.glob<ImageMetadata>(['/posts/**/*.png', '!/posts/SEFM_DataMod/**'], { import: 'default', eager: true });

/** Whether a root-relative path names a bundled Markdown-post PNG rather than a published file. */
export const isBundledPostPng = (path: string) => /^\/posts\/(?!SEFM_DataMod\/)[^"]+\.png$/.test(path);

/** Bundled URL and size of a post PNG; an unknown post PNG fails the build rather than ship a broken image. */
export function postRasterSrc(path: string): ImageMetadata {
  const image = rasters[path];
  if (!image) throw new Error(`No source PNG for ${path}`);
  return image;
}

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

/** Replace <img> references to post SVGs in an article body with their inline, theme-aware markup,
 * and point Markdown-post PNG figures at their bundled assets with their intrinsic size. Only
 * `<figure><img>`, which the Markdown migration emits, is matched: the SEFM report's plain
 * `<img src="/posts/SEFM_DataMod/…png">` references stay published files. */
export const inlinePostFigures = (html: string, fixedPalette = false) => html.replace(/<figure><img src="(\/posts\/[^"]+\.png)" alt="([^"]*)">/g, (_match, path: string, alt: string) => {
  const { src, width, height } = postRasterSrc(path);
  return `<figure><img src="${src}" alt="${alt}" width="${width}" height="${height}" decoding="async">`;
}).replace(/<img src="(\/posts\/[^"]+\.svg)" alt="([^"]*)">/g, (_match, path: string, alt: string) => {
  const svg = themedPostFigure(path, alt.replaceAll('&quot;', '"').replaceAll('&amp;', '&'), 'figure', fixedPalette);
  // Post SVGs are not published as files, so an unknown one would be a broken image.
  if (!svg) throw new Error(`No source SVG for ${path}`);
  return isWide(svg) ? `<div class="figure-scroll" tabindex="0" role="group" aria-label="Scrollable diagram">${svg}</div>` : svg;
});
