// Render the authored Markdown posts into the validated posts data. The source folders under
// `posts/` are not published: the rendered body lives in posts.json, SVG figures are inlined
// from `posts/` at build time and PNG figures are bundled as hashed assets
// (src/lib/post-figures.ts). Only a post's `animation`, a self-contained page that it embeds or links to, is
// published as a file: a generated copy goes to `public/posts/<id>/`.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { markdownToHtml } from 'satteri';

const root = new URL('../', import.meta.url);

// Dates, labels and links are not in the Markdown sources; they were confirmed by the author.
export const MARKDOWN_POSTS = [
  {
    id: 'ai-formal-software-engineering',
    dir: 'posts/formal_AI_workflow/',
    file: 'ai-formal-software-engineering.md',
    date: '2026-12-01',
    dateLabel: '1 December 2026',
    // Featured on the homepage: it leads posts that share its date.
    sameDayOrder: 1,
    math: true,
    figures: 7,
    thumbnail: { file: 'fig1-current-strands.svg', alt: 'Figure 1. From current strands to continuous assurance' },
  },
  {
    id: 'qanad-review-timeline',
    dir: 'posts/qanad_review_timeline/',
    file: 'qanad-review-timeline.md',
    date: '2026-12-01',
    dateLabel: '1 December 2026',
    math: false,
    figures: 1,
    thumbnail: { file: 'detailed_framework.svg', alt: 'Figure 1. The detailed QANAD framework' },
    // The table under this heading becomes an ordered timeline; it stays the only copy of the dates.
    timeline: 'the-timeline-at-a-glance',
    // Co-authors are read from this publication's author list when the page is built.
    publication: 'quantitative-activity-diagrams',
    resources: [
      { label: 'Camera-ready version (arXiv)', url: 'https://arxiv.org/abs/2403.00169' },
      { label: 'QANAD tool and artefact (GitHub)', url: 'https://github.com/RandallYe/QANAD' },
      { label: 'Publication record', url: '/publications/#quantitative-activity-diagrams' },
      { label: 'Acceptance news, 12 November 2026', url: '/news/#2026-11-12-sosym-paper-accepted' },
      { label: 'First submission news, 29 February 2024', url: '/news/#20240229-submission-jss' },
    ],
    origin: {
      path: 'ActivityDiagram2PRISM_manuscript/qanad-review-timeline.md',
      sha256: '7506be5f313743b12439dff10cc84111a00ee4f8630b87fea7786aeefbcf6df4',
      note: 'Edited for publication at the author\'s request: the guest editor is no longer named, per-reviewer and per-round attributions are removed, and the editor\'s decision is described in general terms. Figure 1, the author\'s framework diagram, was added. detailed_framework.svg is its committed source: it was converted with pdftocairo (poppler 26.01.0) from the author\'s draw.io PDF export (SHA-256 549dd84cd13ba50a2ffabde5bffbd33fcd9e0db3283c0847aa420546244abb0a), which is not retained, and normalised to hex colours and 1/100 pt path and glyph coordinates. The Acknowledgements end with an added sentence thanking the co-authors. The copy also contains author-approved timeline summaries: a short summary and key changes for each stage, drawn from the post\'s own sections.',
      additions: [{ path: 'posts/qanad_review_timeline/detailed_framework.svg', sha256: '5e0d8ddbe44f39a0a03f5e821b3f748ed1e4afd65c1f7f86fefd4b9221a10aa1' }],
    },
  },
  {
    id: 'formal-analysis-loop',
    dir: 'posts/Iterated_analysis_of_code_with_formal/',
    file: 'formal-analysis-loop.md',
    date: '2026-12-10',
    dateLabel: '10 December 2026',
    math: false,
    figures: 2,
    thumbnail: { file: 'formal-analysis-loop-ring.svg', alt: 'The formal analysis loop' },
    // The author's diagrams keep their dusk-palette colours in both site themes.
    fixedPalette: true,
  },
  {
    id: 'unified-formal-framework-for-blockchain',
    dir: 'posts/Unified_formal_framework_for_blockchain/',
    file: 'bridge_gaps_from_theoretical_blockchain_consensus_papers_to_product_implementations.md',
    date: '2026-12-17',
    dateLabel: '17 December 2026',
    math: true,
    // The author's framework diagram leads the post and is its thumbnail. It is a PNG: the
    // draft named framework.svg, which does not exist. The text diagram stays in a code block.
    figures: 1,
    thumbnail: { file: 'framework.png', alt: 'Unified Formal Methods Framework: From Consensus Theory to Implementation' },
  },
  {
    id: 'steam-boiler-circus-animation',
    dir: 'posts/202612-CircusMC_steam_boilder_animation/',
    file: 'readme.md',
    date: '2026-12-28',
    dateLabel: '28 December 2026',
    math: false,
    // A still from the animation is the thumbnail only; the post opens with the animation itself.
    figures: 0,
    thumbnail: { file: 'steam-boiler-cycle-8.png', alt: 'Still from the animation: the boiler with its pumps, and the four processes' },
    // Embedded by the post through a relative <iframe>, so the copy sits beside the post's page.
    animation: 'steam_boiler_story.html',
  },
  {
    id: 'circusmc-three-locks',
    dir: 'posts/202612-CircusMC_lock_demo/',
    file: 'readme.md',
    date: '2026-12-28',
    dateLabel: '28 December 2026',
    // Published after the steam boiler post of the same date.
    sameDayOrder: 1,
    math: false,
    figures: 1,
    thumbnail: { file: 'four-tools.svg', alt: 'The four CircusMC tools: animator, model checker, graph export and refinement' },
    // A long interactive article, so the post links to it instead of embedding it. Its fonts
    // (Literata, and CircusMC Mono, a renamed subset of IBM Plex Mono) are inside the page; their licences are kept beside the copy.
    animation: 'circusmc-three-locks.html',
    embeddedFonts: true,
  },
  {
    id: 'steam-boiler-circus-to-cpp',
    dir: 'posts/20261231-CircusMC_steam_boilder_control/',
    file: 'readme.md',
    date: '2026-12-31',
    dateLabel: '31 December 2026',
    math: false,
    // As for the animation post: a still is the thumbnail only, and the post embeds the page itself.
    figures: 0,
    thumbnail: { file: 'steam-boiler-message-9.png', alt: 'Still from the page: pump 3 is blocked, and the C++ program reports that it has failed' },
    animation: 'steam_boiler_control.html',
  },
];

// Barlow for the animation, which names it through Google Fonts. The site loads no remote fonts, so
// unmodified files from @fontsource/barlow and @fontsource/barlow-condensed 6.0.1 (latin subset,
// SIL OFL 1.1) are kept in `public/posts/<id>/fonts/` with their licence, OFL.txt.
export const ANIMATION_FONTS = [
  { family: 'Barlow', weight: 400, file: 'barlow-latin-400-normal.woff2', sha256: 'ecda3dececea6918d19387ac89daa048fad345cbbb42abdbc8a151a6bdcf5e3a' },
  { family: 'Barlow', weight: 500, file: 'barlow-latin-500-normal.woff2', sha256: '2bb52fb4fc06f72bb4207d0ef3961530ae27fb9cddbda5581d70b14ba44e3d4e' },
  { family: 'Barlow', weight: 600, file: 'barlow-latin-600-normal.woff2', sha256: '87bea23eaaaeb69ed2a687734cdb54e8dd37f9abd02b19501d744a20e154e77a' },
  { family: 'Barlow Condensed', weight: 500, file: 'barlow-condensed-latin-500-normal.woff2', sha256: 'e8cdddcef568ba4cef55cdd77a45cf3591ff016e9f442b526ea59db961a9de1e' },
  { family: 'Barlow Condensed', weight: 600, file: 'barlow-condensed-latin-600-normal.woff2', sha256: '1db1bfc7c7e6edde1d77eadf04a87b4faa074e79a3b3cf8134fa6d1e0553e3a7' },
];

// The published copy of a post's animation: the author's page with its Google Fonts stylesheet
// replaced by the local files. Their URLs are relative, so they work under any base. Any other
// remote URL is an error. With `embeddedFonts` the page carries its fonts as data: URLs and is
// published unchanged.
export function publishedAnimation(html, { embeddedFonts = false } = {}) {
  let page = html;
  if (embeddedFonts) {
    if (html.includes('fonts.googleapis.com')) throw new Error('An animation with embedded fonts must not link to Google Fonts');
    const faces = html.match(/@font-face\s*\{[^}]*\}/g) ?? [];
    const embedded = face => {
      const urls = [...face.matchAll(/url\(\s*["']?([^)]*)/g)].map(match => match[1]);
      return urls.length > 0 && urls.every(url => url.startsWith('data:'));
    };
    if (!faces.length || !faces.every(embedded)) throw new Error('Expected every @font-face in the animation to embed its font');
  } else {
    const fonts = /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/[^"]*">\n/g;
    if ((html.match(fonts) ?? []).length !== 1) throw new Error('Expected exactly one Google Fonts stylesheet link in the animation');
    const faces = ANIMATION_FONTS.map(({ family, weight, file }) => `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(fonts/${file}) format("woff2")}\n`).join('');
    page = html.replace(fonts, `<style>\n${faces}</style>\n`);
  }
  const remote = page.match(/(?:https?:)?\/\/[\w-]+\.[\w.-]+\//);
  if (remote) throw new Error(`The animation refers to a remote resource: ${remote[0]}`);
  return page;
}

const slugify = text => text.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[#a-z0-9]+;/g, '')
  .replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');

// The source opens with a level-one title and an italic standfirst; they become the page
// title and summary. A figure image (SVG, or PNG for raster diagrams) may be followed by an
// optional italic "Figure N." caption.
export function renderMarkdownPost(markdown, assetUrl, { timeline } = {}) {
  const notes = timeline ? timelineNotes(markdown) : null;
  const { html } = markdownToHtml(notes ? markdown.replace(NOTES_BLOCK, '') : markdown);
  const header = html.match(/^<h1>([^<&]+)<\/h1>\n<p><em>([^<&]+)<\/em><\/p>\n/);
  if (!header) throw new Error('Expected a plain level-one title followed by an italic standfirst');
  let figures = 0;
  let body = html.slice(header[0].length).replace(
    /<p><img src="([\w-]+\.(?:svg|png))" alt="([^"]*)"><\/p>\n(?:<p><em>(Figure \d+\.[\s\S]*?)<\/em><\/p>)?/g,
    (_match, src, alt, caption) => {
      figures += 1;
      const image = `<figure><img src="${assetUrl}${src}" alt="${alt}">`;
      return caption ? `${image}<figcaption>${caption}</figcaption></figure>` : `${image}</figure>`;
    });
  if (/<img\b(?![^>]*src="\/)/.test(body)) throw new Error('Unresolved relative image in Markdown post');
  const ids = new Set();
  body = body.replace(/<h([2-6])>([\s\S]*?)<\/h\1>/g, (_match, level, text) => {
    const id = slugify(text);
    if (!id || ids.has(id)) throw new Error(`Ambiguous heading anchor: ${text}`);
    ids.add(id);
    return `<h${level} id="${id}">${text}</h${level}>`;
  });
  if (timeline) {
    const heading = body.indexOf(`<h2 id="${timeline}">`);
    const table = heading < 0 ? null : body.slice(heading).match(/^<h2[^>]*>[\s\S]*?<\/h2>\n(?:(?!<h2)[\s\S])*?(<table>[\s\S]*?<\/table>)/);
    if (!table) throw new Error(`No table under the timeline heading #${timeline}`);
    if (notes) {
      for (const [stage, { section, sectionTitle }] of notes) {
        const heading = body.match(new RegExp(`<h2 id="${section}">([\\s\\S]*?)</h2>`));
        if (!heading || heading[1] !== sectionTitle) throw new Error(`Timeline note for ${stage} must link to a section heading by its exact title: #${section}`);
      }
    }
    body = body.replace(table[1], timelineFromTable(table[1], timeline, notes));
  }
  return { title: header[1], summary: header[2], body, figures };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NONE = '—';

// Parse a "29 Feb 2024" cell into an ISO date, rejecting impossible dates.
export function isoDate(text) {
  const match = text.match(/^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/);
  const month = match ? MONTHS.indexOf(match[2]) : -1;
  if (month < 0) return null;
  const date = new Date(Date.UTC(Number(match[3]), month, Number(match[1])));
  if (date.getUTCDate() !== Number(match[1])) return null;
  return date.toISOString().slice(0, 10);
}

// Per-stage notes for the timeline sit in the Markdown between `<!-- timeline-notes ... -->` and
// `<!-- /timeline-notes -->`. Each entry is a `### <Stage>` heading (matching the table's Stage
// column), a `Section: [<heading>](#<anchor>)` line, a one-paragraph summary, a `Key changes...:`
// label and a one-line-per-item list; `==text==` marks the single most important change.
const NOTES_BLOCK = /\n<!-- timeline-notes[\s\S]*?-->\n([\s\S]*?)<!-- \/timeline-notes -->\n/;
const inline = markdown => {
  const html = markdownToHtml(markdown).html.trim();
  if (!/^<p>[\s\S]*<\/p>$/.test(html) || html.includes('</p>\n<p>')) throw new Error(`Timeline note must be one paragraph: ${markdown}`);
  return html.slice(3, -4).replace(/==([^=<]+)==/g, '<mark>$1</mark>');
};

export function timelineNotes(markdown) {
  const block = markdown.match(NOTES_BLOCK);
  if (!block) throw new Error('Timeline notes block is missing');
  const notes = new Map();
  for (const entry of block[1].split(/^### /m).slice(1)) {
    const match = entry.match(/^(.+)\n\nSection: \[([^\]]+)\]\(#([a-z0-9-]+)\)\n\n([^\n]+)\n\n(Key changes[^:\n]*):\n\n((?:- [^\n]+\n)+)\s*$/);
    if (!match) throw new Error(`Malformed timeline note: ### ${entry.split('\n', 1)[0]}`);
    const [, stage, sectionTitle, section, summary, label, list] = match;
    if (notes.has(stage)) throw new Error(`Duplicate timeline note: ${stage}`);
    const changes = list.trim().split('\n').map(item => inline(item.slice(2)));
    if (changes.length < 2 || changes.length > 4) throw new Error(`Timeline note for ${stage} needs two to four key changes`);
    const html = inline(summary) + changes.join('');
    if ((html.match(/<mark>/g) ?? []).length > 1 || /==/.test(html)) throw new Error(`Timeline note for ${stage} may mark at most one change`);
    notes.set(stage, { section, sectionTitle, summary: inline(summary), label, changes });
  }
  return notes;
}

const cells = (row, tag) => [...row.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'g'))].map(match => match[1].trim());

// Turn a rendered Markdown table (first column: stage; date columns; an "Outcome" column) into an
// ordered list. Each fact keeps its column header as a visible label, dates go into <time>, and
// the outcome is text; colour only repeats it. Empty ("—") cells are left out.
export function timelineFromTable(table, labelledBy, notes = null) {
  const headers = cells(table.match(/<thead>([\s\S]*?)<\/thead>/)[1], 'th');
  const rows = [...table.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].slice(1).map(row => cells(row[1], 'td'));
  const outcome = headers.indexOf('Outcome');
  if (outcome < 1 || rows.some(row => row.length !== headers.length)) throw new Error('Timeline table needs a stage column and an Outcome column');
  const dateColumns = headers.map((_header, column) => column > 0 && column !== outcome && rows.every(row => row[column] === NONE || isoDate(row[column])));
  let previous = '';
  const items = rows.map(row => {
    const facts = headers.map((header, column) => {
      if (column === 0 || row[column] === NONE) return '';
      if (column === outcome) return `<div class="post-timeline-outcome"><dt>${header}</dt><dd>${row[column]}</dd></div>`;
      if (!dateColumns[column]) return `<div><dt>${header}</dt><dd>${row[column]}</dd></div>`;
      const iso = isoDate(row[column]);
      if (iso < previous) throw new Error(`Timeline dates are out of order at ${row[0]}: ${row[column]}`);
      previous = iso;
      return `<div><dt>${header}</dt><dd><time datetime="${iso}">${row[column]}</time></dd></div>`;
    }).join('');
    const status = row[outcome].toLowerCase().replace(/[^a-z]+/g, '-');
    const head = `<div class="post-timeline-head"><p class="post-timeline-stage">${row[0]}</p><dl class="post-timeline-facts">${facts}</dl></div>`;
    if (!notes) return `<li class="post-timeline-item" data-outcome="${status}">${head}</li>`;
    const note = notes.get(row[0]);
    if (!note) throw new Error(`Timeline note missing for stage ${row[0]}`);
    const id = `timeline-${row[0].toLowerCase().replace(/[^a-z0-9]+/g, '-')}-changes`;
    const changes = note.changes.map(change => `<li>${change}</li>`).join('');
    return `<li class="post-timeline-item" data-outcome="${status}">${head}<div class="post-timeline-note"><p class="post-timeline-summary">${note.summary}</p>`
      + `<p class="post-timeline-key" id="${id}">${note.label}</p><ul class="post-timeline-changes" aria-labelledby="${id}">${changes}</ul>`
      + `<p class="post-timeline-more"><a href="#${note.section}">Read more in “${note.sectionTitle}”</a></p></div></li>`;
  });
  const unknown = notes ? [...notes.keys()].filter(stage => !rows.some(row => row[0] === stage)) : [];
  if (unknown.length) throw new Error(`Timeline notes name stages that are not in the table: ${unknown.join(', ')}`);
  return `<ol class="post-timeline" aria-labelledby="${labelledBy}">\n${items.join('\n')}\n</ol>`;
}

// Links to this site are written as root-relative route paths (e.g. `/research-projects/x/`);
// the post page passes them through `local()` and checks the routes again at build time.
export function internalLinks(body) {
  return [...body.matchAll(/href="(\/[^"]*)"/g)].map(([, href]) => {
    if (!/^\/(?:[a-z0-9-]+\/)*(?:#[\w-]+)?$/.test(href)) throw new Error(`Internal link must be a root-relative route path: ${href}`);
    return href.replace(/#.*$/, '');
  });
}

// A route exists when a static page, a research-project note or an authored post backs it.
export function routeExists(path) {
  const project = path.match(/^\/research-projects\/([a-z0-9-]+)\/$/);
  if (project) return existsSync(new URL(`src/content/research-projects/${project[1]}.md`, root));
  const post = path.match(/^\/posts\/([a-z0-9-]+)\/$/);
  if (post) return MARKDOWN_POSTS.some(({ id }) => id === post[1]);
  return existsSync(new URL(`src/pages${path}index.astro`, root));
}

export function buildPostRecord(post) {
  const sourcePath = `${post.dir}${post.file}`;
  const source = readFileSync(new URL(sourcePath, root));
  const { title, summary, body, figures } = renderMarkdownPost(source.toString('utf8'), `/${post.dir}`, post);
  if (figures !== post.figures) throw new Error(`${post.id}: expected ${post.figures} figures, found ${figures}`);
  for (const path of [...internalLinks(body), ...internalLinks((post.resources ?? []).map(({ url }) => `href="${url}"`).join(''))]) {
    if (!routeExists(path)) throw new Error(`${post.id}: link to unknown route ${path}`);
  }
  return {
    id: post.id,
    title,
    date: post.date,
    dateLabel: post.dateLabel,
    summary,
    ...(post.sameDayOrder !== undefined && { sameDayOrder: post.sameDayOrder }),
    math: post.math,
    sourcePath,
    sourceSha256: createHash('sha256').update(source).digest('hex'),
    ...(post.thumbnail && {
      thumbnail: `/${post.dir}${post.thumbnail.file}`,
      thumbnailAlt: post.thumbnail.alt,
      thumbnailSource: `${post.dir}${post.thumbnail.file}`,
    }),
    ...(post.publication && { publication: post.publication }),
    ...(post.resources && { resources: post.resources }),
    ...(post.origin && { origin: post.origin }),
    ...(post.fixedPalette !== undefined && { fixedPalette: post.fixedPalette }),
    body,
  };
}

// Newest first. Posts sharing a date are ordered by `sameDayOrder` (higher was published later,
// default 0), then by id, so the order never depends on input order.
export const newestFirst = (a, b) => b.date.localeCompare(a.date) || (b.sameDayOrder ?? 0) - (a.sameDayOrder ?? 0) || a.id.localeCompare(b.id);

if (import.meta.url === `file://${process.argv[1]}`) {
  const postsFile = new URL('src/data/posts.json', root);
  const ids = new Set(MARKDOWN_POSTS.map(post => post.id));
  const posts = JSON.parse(readFileSync(postsFile, 'utf8')).filter(post => !ids.has(post.id));
  for (const post of MARKDOWN_POSTS) {
    posts.push(buildPostRecord(post));
    if (post.animation) {
      const target = new URL(`public/posts/${post.id}/`, root);
      mkdirSync(target, { recursive: true });
      writeFileSync(new URL(post.animation, target), publishedAnimation(readFileSync(new URL(`${post.dir}${post.animation}`, root), 'utf8'), post));
    }
  }
  posts.sort(newestFirst);
  writeFileSync(postsFile, `${JSON.stringify(posts, null, 2)}\n`);
  console.log(`Rendered ${MARKDOWN_POSTS.map(post => post.id).join(', ')} into src/data/posts.json.`);
}
