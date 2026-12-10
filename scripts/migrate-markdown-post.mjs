// Render the authored Markdown posts into the validated posts data. The source folders under
// `posts/` are not published: the rendered body lives in posts.json, and SVG figures are inlined
// from `posts/` at build time (src/lib/post-figures.ts), so nothing is copied into `public/`.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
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
    dir: 'posts/formal_analysis_loop/',
    file: 'formal-analysis-loop.md',
    date: '2026-12-10',
    dateLabel: '10 December 2026',
    math: false,
    figures: 2,
    thumbnail: { file: 'fig1-analysis-loop.svg', alt: 'Figure 1. The formal analysis loop' },
    resources: [
      { label: 'LeiosFetch analysis notes (agda-cardano-common)', url: 'https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/Cardano_network/LeiosFetchKernel/README.md' },
      { label: 'Findings register: connection manager', url: 'https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/ConnectionManagement/reviews/connection-management-identified-issues-summary.md' },
      { label: 'Haskell replays: connection manager', url: 'https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/ConnectionManagement/SourceReplay/README.md' },
      { label: 'Reproduction test branch', url: 'https://github.com/RandallYe/ouroboros-consensus/tree/leiosfetch-repro-tests-89d8569de' },
      { label: 'Fix branch', url: 'https://github.com/RandallYe/ouroboros-consensus/tree/leiosfetch-fixes-89d8569de' },
      { label: 'Upstream PR #2574', url: 'https://github.com/IntersectMBO/ouroboros-consensus/pull/2574' },
      { label: 'Ongoing work: Cardano network CSP', url: '/research-projects/cardano-network-csp/' },
      { label: 'Ongoing work: Cardano connection manager', url: '/research-projects/cardano-connection-manager/' },
      { label: 'Related post: AI and formal methods', url: '/posts/ai-formal-software-engineering/' },
    ],
    origin: {
      path: 'posts/Formal_Analysis_loop.html',
      sha256: '33ae113d3be9d857658f40973f33f8a10d102f68d4900a2c73fa8cc62bae7951',
      note: "Converted at the author's request from a supplied one-page HTML explainer (SHA-256 33ae113d3be9d857658f40973f33f8a10d102f68d4900a2c73fa8cc62bae7951) prepared as a methods note: the prose was rewritten in the author's first-person voice, the two script-rendered diagrams were redrawn as theme-aware static SVGs, and figures and links were adapted to the post format. No technical claim, number or status was changed.",
      additions: [
        { path: 'posts/formal_analysis_loop/fig1-analysis-loop.svg', sha256: '9cade2030682cf88ef2283468024091c02c21876076c3b183177dd0c4cabc9b6' },
        { path: 'posts/formal_analysis_loop/fig2-two-rounds.svg', sha256: '3fcf349dd3a869649fee50631a2881bb0c3cd6495f4e0bb5b0a3e5457cf5d053' },
      ],
    },
  },
];

const slugify = text => text.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[#a-z0-9]+;/g, '')
  .replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');

// The source opens with a level-one title and an italic standfirst; they become the page
// title and summary. Each figure image is followed by its italic "Figure N." caption.
export function renderMarkdownPost(markdown, assetUrl, { timeline } = {}) {
  const notes = timeline ? timelineNotes(markdown) : null;
  const { html } = markdownToHtml(notes ? markdown.replace(NOTES_BLOCK, '') : markdown);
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
  if (figures !== post.figures) throw new Error(`${post.id}: expected ${post.figures} captioned figures, found ${figures}`);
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
  }
  posts.sort(newestFirst);
  writeFileSync(postsFile, `${JSON.stringify(posts, null, 2)}\n`);
  console.log(`Rendered ${MARKDOWN_POSTS.map(post => post.id).join(', ')} into src/data/posts.json.`);
}
