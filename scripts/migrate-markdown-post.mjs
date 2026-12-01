// Render the authored Markdown post on AI and formal methods into the validated posts data.
// The source folder `posts/formal_AI_workflow/` is copied unchanged to `public/` so that the
// recorded hash, the served Markdown and the SVG figures stay at stable, case-sensitive paths.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { markdownToHtml } from 'satteri';

export const POST_ID = 'ai-formal-software-engineering';
export const SOURCE_DIR = 'posts/formal_AI_workflow/';
export const SOURCE_PATH = `${SOURCE_DIR}ai-formal-software-engineering.md`;
const ASSET_URL = `/${SOURCE_DIR}`;
const root = new URL('../', import.meta.url);

const slugify = text => text.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[#a-z0-9]+;/g, '')
  .replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');

// The source opens with a level-one title and an italic standfirst; they become the page
// title and summary. Each figure image is followed by its italic "Figure N." caption.
export function renderMarkdownPost(markdown, assetUrl = ASSET_URL) {
  const { html } = markdownToHtml(markdown);
  const header = html.match(/^<h1>([^<&]+)<\/h1>\n<p><em>([^<&]+)<\/em><\/p>\n/);
  if (!header) throw new Error('Expected a plain level-one title followed by an italic standfirst');
  let figures = 0;
  let body = html.slice(header[0].length).replace(
    /<p><img src="([\w-]+\.svg)" alt="([^"]*)"><\/p>\n<p><em>(Figure \d+\.[\s\S]*?)<\/em><\/p>/g,
    (_match, src, alt, caption) => {
      figures += 1;
      return `<figure><img src="${assetUrl}${src}" alt="${alt}"><figcaption>${caption}</figcaption></figure>`;
    });
  if (/<img\b(?![^>]*src="\/)/.test(body)) throw new Error('Unresolved relative image in Markdown post');
  const ids = new Set();
  body = body.replace(/<h([2-6])>([\s\S]*?)<\/h\1>/g, (_match, level, text) => {
    const id = slugify(text);
    if (!id || ids.has(id)) throw new Error(`Ambiguous heading anchor: ${text}`);
    ids.add(id);
    return `<h${level} id="${id}">${text}</h${level}>`;
  });
  return { title: header[1], summary: header[2], body, figures };
}

// Links to this site are written as root-relative route paths (e.g. `/research-projects/x/`);
// the post page passes them through `local()` and checks the routes again at build time.
export function internalLinks(body) {
  return [...body.matchAll(/href="(\/[^"]*)"/g)].map(([, href]) => {
    if (!/^\/(?:[a-z0-9-]+\/)*(?:#[\w-]+)?$/.test(href)) throw new Error(`Internal link must be a root-relative route path: ${href}`);
    return href.replace(/#.*$/, '');
  });
}

// A route exists when a static page or a research-project note backs it.
export function routeExists(path) {
  const project = path.match(/^\/research-projects\/([a-z0-9-]+)\/$/);
  if (project) return existsSync(new URL(`src/content/research-projects/${project[1]}.md`, root));
  return existsSync(new URL(`src/pages${path}index.astro`, root));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const target = new URL(`public/${SOURCE_DIR}`, root);
  mkdirSync(target, { recursive: true });
  for (const name of readdirSync(new URL(SOURCE_DIR, root))) copyFileSync(new URL(`${SOURCE_DIR}${name}`, root), new URL(name, target));
  const source = readFileSync(new URL(SOURCE_PATH, root));
  const { title, summary, body, figures } = renderMarkdownPost(source.toString('utf8'));
  if (figures !== 7) throw new Error(`Expected seven captioned figures, found ${figures}`);
  for (const path of internalLinks(body)) if (!routeExists(path)) throw new Error(`Link to unknown route: ${path}`);
  const postsFile = new URL('src/data/posts.json', root);
  const posts = JSON.parse(readFileSync(postsFile, 'utf8')).filter(post => post.id !== POST_ID);
  posts.push({
    id: POST_ID,
    title,
    // The Markdown carries no date; the author confirmed it was written on 1 December 2026.
    date: '2026-12-01',
    dateLabel: '1 December 2026',
    summary,
    math: true,
    sourcePath: SOURCE_PATH,
    sourceSha256: createHash('sha256').update(source).digest('hex'),
    thumbnail: `${ASSET_URL}fig1-current-strands.svg`,
    thumbnailAlt: 'Figure 1. From current strands to continuous assurance',
    thumbnailSource: `${SOURCE_DIR}fig1-current-strands.svg`,
    body,
  });
  posts.sort((a, b) => b.date.localeCompare(a.date));
  writeFileSync(postsFile, `${JSON.stringify(posts, null, 2)}\n`);
  console.log(`Rendered ${POST_ID} with ${figures} figures into src/data/posts.json.`);
}
