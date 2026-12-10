import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('posts contain the two selected archive articles, the SEFM/DataMod report and three authored Markdown posts', () => {
  const posts = JSON.parse(read('src/data/posts.json'));
  assert.deepEqual(posts.map(post => post.id).sort(), ['ai-formal-software-engineering', 'formal-analysis-loop', 'qanad-review-timeline', 'sefm-datamod-report', 'steady-state-probabilities', 'temporal-logic']);
  const audit = JSON.parse(read('docs/old-entry-inventory.json'));
  for (const post of posts) {
    if (post.sourcePath.startsWith('post/')) {
      const source = audit.files.find(file => file.path === post.sourcePath);
      assert.equal(post.sourceSha256, source.sha256);
    } else {
      // Markdown posts are hashed in their unpublished posts/ folder; the SEFM report in public/.
      const source = readFileSync(new URL(post.sourcePath.endsWith('.md') ? post.sourcePath : `public/${post.sourcePath}`, root));
      assert.equal(post.sourceSha256, createHash('sha256').update(source).digest('hex'));
    }
    assert.ok(!post.body.includes('<script'));
    assert.ok(post.thumbnail && post.thumbnailAlt && post.thumbnailSource, post.id);
    // Markdown-post SVG thumbnails are inlined from posts/; other thumbnails are published files.
    const inlined = post.sourcePath.endsWith('.md');
    assert.ok(existsSync(new URL(inlined ? post.thumbnail.slice(1) : `public${post.thumbnail}`, root)), post.thumbnail);
    const thumbSource = post.thumbnailSource.startsWith('post/') ? `public/old_entry/${post.thumbnailSource}` : inlined ? post.thumbnailSource : `public/${post.thumbnailSource}`;
    assert.ok(existsSync(new URL(thumbSource, root)), post.thumbnailSource);
    assert.ok(!post.body.includes('twitter.com/intent'));
    for (const match of post.body.matchAll(/src="(\/old_entry\/[^"#]+)"/g)) assert.ok(existsSync(new URL(`public${match[1]}`, root)), match[1]);
    for (const match of post.body.matchAll(/src="(\/posts\/[^"#]+)"/g)) {
      assert.ok(existsSync(new URL(post.sourcePath.endsWith('.md') ? match[1].slice(1) : `public${match[1]}`, root)), match[1]);
    }
  }
  // Markdown-post folders are not copied into public/; only the preserved SEFM report is there.
  assert.deepEqual(readdirSync(new URL('public/posts/', root)), ['SEFM_DataMod']);
  assert.ok(posts.find(post => post.id === 'temporal-logic').body.includes('plato.stanford.edu/entries/logic-temporal/'));
  assert.ok(posts.find(post => post.id === 'steady-state-probabilities').body.includes('expected-value-of-the-number-of-visits'));
  const report = posts.find(post => post.id === 'sefm-datamod-report');
  assert.equal((report.body.match(/<img\b/g) || []).length, 6);
  assert.ok(report.body.includes('/posts/SEFM_DataMod/workflow.png'));
  assert.ok(report.body.includes('https://arxiv.org/abs/2410.00676'));
  assert.ok(report.body.includes('https://arxiv.org/abs/2411.03943'));
});

test('all archived equations render to native MathML without changing HTML anchors', async () => {
  const { typesetArticle } = await import('../src/lib/article-math.ts');
  const post = JSON.parse(read('src/data/posts.json')).find(post => post.id === 'steady-state-probabilities');
  const result = typesetArticle(post.body);
  assert.ok((result.match(/<math /g) || []).length > 50);
  assert.ok(result.includes('<mtable'));
  assert.ok(result.includes('id="expected-value-of-the-number-of-visits"'));
  assert.ok(!result.includes('katex-error'));
});

test('the AI-FSE Markdown post is reproducible from its unchanged source with resolved figures and maths', async () => {
  const { renderMarkdownPost, MARKDOWN_POSTS } = await import('./migrate-markdown-post.mjs');
  const { typesetArticle } = await import('../src/lib/article-math.ts');
  const post = JSON.parse(read('src/data/posts.json')).find(post => post.id === 'ai-formal-software-engineering');
  const config = MARKDOWN_POSTS.find(entry => entry.id === post.id);
  const SOURCE_PATH = `${config.dir}${config.file}`;
  const source = readFileSync(new URL(SOURCE_PATH, root));
  assert.equal(post.sourcePath, SOURCE_PATH);
  assert.equal(post.sourceSha256, createHash('sha256').update(source).digest('hex'));
  const rendered = renderMarkdownPost(source.toString('utf8'), `/${config.dir}`, config);
  assert.equal(rendered.figures, 7);
  assert.equal(post.title, rendered.title);
  assert.equal(post.title, source.toString('utf8').match(/^# (.+)$/m)[1]);
  assert.equal(post.summary, rendered.summary);
  assert.equal(post.body, rendered.body);
  // The source has no date; 1 December 2026 was confirmed by the author.
  assert.equal(post.date, '2026-12-01');
  assert.equal(post.dateLabel, '1 December 2026');
  const figures = [...post.body.matchAll(/<figure><img src="(\/posts\/formal_AI_workflow\/fig\d-[\w-]+\.svg)" alt="Figure \d\. [^"]+"><figcaption>Figure \d\. /g)];
  assert.equal(figures.length, 7);
  for (const [, src] of figures) assert.ok(existsSync(new URL(src.slice(1), root)), src);
  assert.ok(!/<h1\b/.test(post.body));
  assert.ok(post.body.includes('<h3 id="verify-the-verifier">'));
  assert.ok(post.body.includes('<pre><code class="language-agda">'));
  assert.equal((post.body.match(/<table>/g) || []).length, 6);
  const typeset = typesetArticle(post.body);
  assert.equal((typeset.match(/<math /g) || []).length, 8);
  assert.equal((typeset.match(/<math [^>]*display="block"/g) || []).length, 1);
  assert.ok(!typeset.includes('$') && !typeset.includes('katex-error'));
});

test('Markdown post rendering rejects unresolved figures and a missing standfirst', async () => {
  const { renderMarkdownPost } = await import('./migrate-markdown-post.mjs');
  assert.throws(() => renderMarkdownPost('# Title\n\nNo standfirst.\n'), /standfirst/);
  assert.throws(() => renderMarkdownPost('# Title\n\n*Standfirst*\n\n![Figure](other.png)\n'), /relative image/);
  const { body } = renderMarkdownPost('# Title\n\n*Standfirst*\n\n![Figure 1. A](a.svg)\n\n*Figure 1. Caption.*\n', '/assets/');
  assert.equal(body, '<figure><img src="/assets/a.svg" alt="Figure 1. A"><figcaption>Figure 1. Caption.</figcaption></figure>\n');
});

test('the AI-FSE post is announced in news and linked from the ongoing work it discusses', () => {
  const url = '/posts/ai-formal-software-engineering/';
  const note = JSON.parse(read('src/data/news.json')).find(item => item.id === '2026-12-01-ai-formal-methods-post');
  assert.equal(note.date, '2026-12-01');
  assert.deepEqual(note.resources, [{ label: 'Read the post', url }]);
  for (const project of ['csp-agda-interaction-trees', 'cardano-network-csp', 'cardano-trace-verifier', 'cardano-connection-manager']) {
    assert.ok(read(`src/content/research-projects/${project}.md`).includes(`    url: ${url}\n`), project);
  }
});

test('AI-FSE figures inline with scoped IDs and every authored colour has a dark-mode mapping', async () => {
  const { themeSvg } = await import('../src/lib/themed-svg.ts');
  const css = read('src/styles/global.css');
  const dir = 'posts/formal_AI_workflow/';
  const names = ['fig1-current-strands', 'fig2-feedback-loop', 'fig3-workflow', 'fig4-two-routes', 'fig5-trace-evidence', 'fig6-architecture', 'fig7-evidence-graph'];
  const page = names.map(name => {
    const source = read(`${dir}${name}.svg`);
    const svg = themeSvg(source, `figure-${name}`, `Figure for ${name}`);
    // Only IDs, references and the accessible name change; colours, geometry and text do not.
    const strip = markup => markup.replace(/\s(?:id|aria-labelledby|aria-label|class)="[^"]*"/g, '').replace(/url\(#[^)]+\)/g, 'url()');
    assert.equal(strip(svg), strip(source), name);
    assert.ok(svg.startsWith(`<svg class="themed-figure" aria-label="Figure for ${name}" `));
    for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(svg.includes(` id="${id}"`), id);
    for (const [, attribute, colour] of source.matchAll(/\s(fill|stroke)="(#[0-9A-Fa-f]{6})"/g)) {
      assert.ok(css.includes(`.themed-figure [${attribute}="${colour}"] { ${attribute}:var(--fig-`), `${name}: unmapped ${attribute} ${colour}`);
    }
    return svg;
  }).join('');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  // The manual toggle and the no-JavaScript system preference both switch the figure palette.
  assert.ok(css.includes(':root[data-theme="dark"] .themed-figure {'));
  assert.ok(css.includes(':root:not([data-theme]) .themed-figure {'));
  assert.throws(() => themeSvg('<svg xmlns="http://www.w3.org/2000/svg"><script>x</script></svg>', 'bad', 'x'), /unsupported SVG element/);
  assert.throws(() => themeSvg('<svg xmlns="http://www.w3.org/2000/svg"><path marker-end="url(#missing)"/></svg>', 'bad', 'x'), /unknown ID/);
});

test('formal analysis loop figures inline with scoped IDs and every authored colour mapped', async () => {
  const { themeSvg } = await import('../src/lib/themed-svg.ts');
  const css = read('src/styles/global.css');
  const dir = 'posts/formal_analysis_loop/';
  const names = ['fig1-analysis-loop', 'fig2-two-rounds'];
  const page = names.map(name => {
    const source = read(`${dir}${name}.svg`);
    const svg = themeSvg(source, `figure-${name}`, `Figure for ${name}`);
    // Only IDs, references and the accessible name change; colours, geometry and text do not.
    const strip = markup => markup.replace(/\s(?:id|aria-labelledby|aria-label|class)="[^"]*"/g, '').replace(/url\(#[^)]+\)/g, 'url()');
    assert.equal(strip(svg), strip(source), name);
    assert.ok(svg.startsWith(`<svg class="themed-figure" aria-label="Figure for ${name}" `));
    for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(svg.includes(` id="${id}"`), id);
    for (const [, attribute, colour] of source.matchAll(/\s(fill|stroke)="(#[0-9A-Fa-f]{6})"/g)) {
      assert.ok(css.includes(`.themed-figure [${attribute}="${colour}"] { ${attribute}:var(--fig-`), `${name}: unmapped ${attribute} ${colour}`);
    }
    return svg;
  }).join('');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test('the formal analysis loop post is rebuilt from its Markdown with two inlined figures and recorded provenance', async () => {
  const { MARKDOWN_POSTS, buildPostRecord, newestFirst } = await import('./migrate-markdown-post.mjs');
  const posts = JSON.parse(read('src/data/posts.json'));
  const post = posts.find(post => post.id === 'formal-analysis-loop');
  const config = MARKDOWN_POSTS.find(entry => entry.id === post.id);
  assert.deepEqual(buildPostRecord(config), post);
  assert.deepEqual([...posts].sort(newestFirst), posts);
  assert.equal(posts[0].id, 'formal-analysis-loop');
  // The source has no date; 10 December 2026 is the date the author asked for ("written today").
  assert.equal(post.date, '2026-12-10');
  assert.equal(post.dateLabel, '10 December 2026');
  assert.equal(post.title, 'The formal analysis loop: AI reads, Agda models, Haskell tests, I decide');
  assert.equal(post.summary, 'Six stages, two mechanical checks and two rounds of analysis on Cardano networking code.');
  const figures = [...post.body.matchAll(/<figure><img src="(\/posts\/[^"]+\.svg)" alt="(Figure \d\. [^"]+)"><figcaption>/g)];
  assert.equal(figures.length, 2);
  assert.deepEqual(figures.map(([, src]) => src), ['/posts/formal_analysis_loop/fig1-analysis-loop.svg', '/posts/formal_analysis_loop/fig2-two-rounds.svg']);
  for (const [, src] of figures) assert.ok(existsSync(new URL(src.slice(1), root)), src);
  assert.ok(!/<h1\b/.test(post.body));
  assert.equal((post.body.match(/<table>/g) || []).length, 2);
  assert.ok(post.body.includes('<h2 id="where-each-analysis-stands">'));
  assert.ok(post.body.includes('<h2 id="what-the-checks-do-not-establish">'));
  assert.equal(post.thumbnail, '/posts/formal_analysis_loop/fig1-analysis-loop.svg');
  assert.equal(post.thumbnailAlt, 'Figure 1. The formal analysis loop');
  assert.deepEqual(post.resources.map(({ label }) => label), [
    'LeiosFetch analysis notes (agda-cardano-common)',
    'Findings register: connection manager',
    'Haskell replays: connection manager',
    'Reproduction test branch',
    'Fix branch',
    'Upstream PR #2574',
    'Ongoing work: Cardano network CSP',
    'Ongoing work: Cardano connection manager',
    'Related post: AI and formal methods',
  ]);
  assert.deepEqual(post.resources.slice(-3).map(({ url }) => url), ['/research-projects/cardano-network-csp/', '/research-projects/cardano-connection-manager/', '/posts/ai-formal-software-engineering/']);
  assert.equal(post.origin.path, 'posts/Formal_Analysis_loop.html');
  assert.equal(post.origin.sha256, '33ae113d3be9d857658f40973f33f8a10d102f68d4900a2c73fa8cc62bae7951');
  assert.match(post.origin.note, /supplied one-page HTML explainer/);
  // The supplied HTML is kept untracked as provenance and still matches its recorded hash.
  const original = readFileSync(new URL(post.origin.path, root));
  assert.equal(createHash('sha256').update(original).digest('hex'), post.origin.sha256);
  assert.deepEqual(post.origin.additions, ['posts/formal_analysis_loop/fig1-analysis-loop.svg', 'posts/formal_analysis_loop/fig2-two-rounds.svg'].map(path => ({ path, sha256: createHash('sha256').update(readFileSync(new URL(path, root))).digest('hex') })));
});

test('AI-FSE further reading points to the site\'s Ongoing work routes', async () => {
  const { internalLinks, routeExists } = await import('./migrate-markdown-post.mjs');
  const { assertInternalRoutes } = await import('../src/lib/route-check.ts');
  const post = JSON.parse(read('src/data/posts.json')).find(post => post.id === 'ai-formal-software-engineering');
  const reading = post.body.slice(post.body.indexOf('<h2 id="further-reading">'), post.body.indexOf('<hr>'));
  const links = [...reading.matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
  const routes = ['/research-projects/', '/research-projects/csp-agda-interaction-trees/', '/research-projects/cardano-network-csp/', '/research-projects/cardano-trace-verifier/', '/research-projects/cardano-connection-manager/'];
  assert.deepEqual(links, routes);
  assert.deepEqual(internalLinks(post.body), routes);
  for (const route of routes) assert.ok(routeExists(route), route);
  assert.ok(!routeExists('/research-projects/no-such-project/'));
  // Titles match the project pages.
  for (const [, slug, title] of reading.matchAll(/<a href="\/research-projects\/([a-z0-9-]+)\/">([^<]+)<\/a>/g)) {
    assert.ok(read(`src/content/research-projects/${slug}.md`).includes(`\ntitle: ${title}\n`), slug);
  }
  for (const removed of ['https://doi.org/10.1145/2699417', 'https://arxiv.org/abs/2404.16075', 'Newcombe', 'Cirstea']) assert.ok(!post.body.includes(removed), removed);
  assert.throws(() => internalLinks('<a href="/research-projects/x.md">x</a>'), /root-relative route path/);
  assert.doesNotThrow(() => assertInternalRoutes(post.body, new Set(routes), 'post'));
  assert.throws(() => assertInternalRoutes('<a href="/research-projects/missing/">x</a>', new Set(routes), 'post'), /unknown route \/research-projects\/missing\//);
  assert.doesNotThrow(() => assertInternalRoutes('<img src="/old_entry/a.png"><a href="/old_entry/a.png">', new Set(), 'post'));
});

test('the QANAD post is an edited copy with recorded provenance, rebuilt from its Markdown', async () => {
  const { MARKDOWN_POSTS, buildPostRecord, newestFirst } = await import('./migrate-markdown-post.mjs');
  const posts = JSON.parse(read('src/data/posts.json'));
  const post = posts.find(post => post.id === 'qanad-review-timeline');
  const config = MARKDOWN_POSTS.find(entry => entry.id === post.id);
  assert.deepEqual(buildPostRecord(config), post);
  assert.deepEqual([...posts].sort(newestFirst), posts);
  // QANAD shares its date with the AI post, which is featured and so comes first.
  assert.equal(post.sameDayOrder, undefined);
  assert.equal(posts.find(entry => entry.id === 'ai-formal-software-engineering').sameDayOrder, 1);
  assert.deepEqual(posts.slice(0, 2).map(entry => entry.id), ['formal-analysis-loop', 'ai-formal-software-engineering']);
  const source = readFileSync(new URL(post.sourcePath, root));
  assert.equal(post.title, 'Three years, two journals, one paper: the revision history of QANAD');
  assert.equal(post.summary, 'From a "comprehensive verification framework" to a precisely scoped model-driven tool.');
  assert.equal(post.date, '2026-12-01');
  assert.equal(post.dateLabel, '1 December 2026');
  // The published copy is edited; the original's hash differs and is recorded.
  assert.equal(post.origin.sha256, '7506be5f313743b12439dff10cc84111a00ee4f8630b87fea7786aeefbcf6df4');
  assert.notEqual(post.sourceSha256, post.origin.sha256);
  for (const withheld of ['Mirandola', 'Reviewer 1', 'Reviewer 2', 'Reviewer 3', 'Reviewer numbers', 'The editor asked']) {
    assert.ok(!source.toString('utf8').includes(withheld), withheld);
  }
  assert.ok(!post.body.includes('<table'));
  // The co-author acknowledgement, added at the author's request, closes the Acknowledgements.
  const thanks = '<p>I would like to thank my co-authors, Fang and Simon, for their work on the paper through every round of revision.</p>\n<h2 id="what-actually-changed-over-three-years">';
  assert.ok(post.body.includes(thanks));
  assert.match(post.origin.note, /added sentence thanking the co-authors/);
});

test('the QANAD timeline is an ordered list derived from the Markdown table', async () => {
  const { timelineFromTable, isoDate } = await import('./migrate-markdown-post.mjs');
  const post = JSON.parse(read('src/data/posts.json')).find(post => post.id === 'qanad-review-timeline');
  const markdown = read(post.sourcePath);
  const rows = markdown.split('\n').filter(line => /^\| (JSS|SoSyM)/.test(line)).map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
  assert.equal(rows.length, 6);
  const list = post.body.match(/<ol class="post-timeline" aria-labelledby="the-timeline-at-a-glance">[\s\S]*?<\/ol>/)[0];
  // One item per line; each item holds a nested key-changes list, so items are split by line.
  const items = list.split('\n').map(line => line.match(/^<li class="post-timeline-item" data-outcome="([a-z-]+)">([\s\S]*)<\/li>$/)).filter(Boolean);
  assert.equal(items.length, rows.length);
  items.forEach(([, outcome, item], index) => {
    const [stage, submitted, decision, result, length] = rows[index];
    assert.ok(item.includes(`<p class="post-timeline-stage">${stage}</p>`), stage);
    assert.ok(item.includes(`<dt>Submitted</dt><dd><time datetime="${isoDate(submitted)}">${submitted}</time></dd>`), stage);
    assert.ok(item.includes(`<dt>Decision</dt><dd><time datetime="${isoDate(decision)}">${decision}</time></dd>`), stage);
    assert.ok(item.includes(`<dt>Outcome</dt><dd>${result}</dd>`), stage);
    assert.equal(outcome, result.toLowerCase().replace(/ /g, '-'));
    assert.equal(item.includes('<dt>Length</dt>'), length !== '—', stage);
  });
  assert.equal(isoDate('29 Feb 2024'), '2024-02-29');
  assert.equal(isoDate('29 Feb 2025'), null);
  assert.equal(isoDate('2024-02-29'), null);
  const table = '<table>\n<thead>\n<tr>\n<th>Stage</th>\n<th>Date</th>\n<th>Outcome</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>B</td>\n<td>2 Mar 2024</td>\n<td>Accepted</td>\n</tr>\n<tr>\n<td>A</td>\n<td>1 Mar 2024</td>\n<td>Rejected</td>\n</tr>\n</tbody>\n</table>';
  assert.throws(() => timelineFromTable(table, 'x'), /out of order/);
  assert.throws(() => timelineFromTable(table.replaceAll('Outcome', 'Result'), 'x'), /Outcome column/);
});

test('every QANAD timeline stage has a summary, labelled key changes and a link to its section', async () => {
  const { MARKDOWN_POSTS, renderMarkdownPost } = await import('./migrate-markdown-post.mjs');
  const post = JSON.parse(read('src/data/posts.json')).find(post => post.id === 'qanad-review-timeline');
  const config = MARKDOWN_POSTS.find(entry => entry.id === post.id);
  const list = post.body.match(/<ol class="post-timeline"[\s\S]*?<\/ol>/)[0];
  const sections = {
    'JSS special issue': '2024-the-ambitious-first-draft',
    'JSS standard': 'december-2024-cut-simplify-reframe',
    'SoSyM original': 'june-2025-a-modelling-audience',
    'SoSyM revision 1': 'january-2026-from-prose-to-rules',
    'SoSyM revision 2': 'july-2026-soundness-and-a-limitation-we-had-missed',
    'SoSyM revision 3': 'october-2026-the-revision-that-mostly-deleted',
  };
  const items = list.split('\n').filter(line => line.startsWith('<li class="post-timeline-item"'));
  assert.equal(items.length, 6);
  items.forEach((item, index) => {
    const [stage, section] = Object.entries(sections)[index];
    assert.ok(item.includes(`<p class="post-timeline-stage">${stage}</p>`), stage);
    assert.match(item, /<p class="post-timeline-summary">[^<]{40,}/, stage);
    const label = item.match(/<p class="post-timeline-key" id="([\w-]+)">(Key changes[^<]*)<\/p><ul class="post-timeline-changes" aria-labelledby="\1">([\s\S]*?)<\/ul>/);
    assert.ok(label, stage);
    const changes = label[3].match(/<li>/g).length;
    assert.ok(changes >= 2 && changes <= 4, stage);
    assert.equal((item.match(/<mark>/g) ?? []).length, 1, stage);
    const link = item.match(/<a href="#([\w-]+)">Read more in “([^”]+)”<\/a>/);
    assert.equal(link?.[1], section, stage);
    assert.ok(post.body.includes(`<h2 id="${section}">${link[2]}</h2>`), stage);
  });
  // The notes block is consumed by the migration and never rendered as prose.
  assert.ok(!post.body.includes('timeline-notes') && !post.body.includes('Section: ') && !post.body.includes('=='));
  const markdown = read(post.sourcePath);
  const render = text => renderMarkdownPost(text, `/${config.dir}`, config);
  const entry = /\n### JSS standard\n[\s\S]*?(?=\n### )/;
  assert.throws(() => render(markdown.replace(entry, '')), /Timeline note missing for stage JSS standard/);
  assert.throws(() => render(markdown.replace('### JSS standard', '### JSS rapid')), /missing for stage JSS standard/);
  assert.throws(() => render(markdown.replace(/(<!-- \/timeline-notes -->)/, markdown.match(entry)[0].replace('JSS standard', 'JSS rapid').slice(1) + '\n\n$1')), /not in the table: JSS rapid/);
  assert.throws(() => render(markdown.replace('(#june-2025-a-modelling-audience)', '(#june-2025)')), /exact title/);
  assert.throws(() => render(markdown.replace('- A new background subsection', '- ==A== new background subsection')), /at most one/);
  assert.throws(() => render(markdown.replace(/<!-- timeline-notes[\s\S]*<!-- \/timeline-notes -->\n/, '')), /notes block is missing/);
});

test('the QANAD post links the camera-ready paper and news, and both link back', async () => {
  const { coAuthors, joinNames } = await import('../src/lib/co-authors.ts');
  const post = JSON.parse(read('src/data/posts.json')).find(post => post.id === 'qanad-review-timeline');
  const url = '/posts/qanad-review-timeline/';
  const news = JSON.parse(read('src/data/news.json'));
  const publication = JSON.parse(read('src/data/publications.json')).find(record => record.id === post.publication);
  assert.equal(joinNames(coAuthors(publication.authors)), 'F. Yan and S. Gerasimou');
  assert.deepEqual(coAuthors('K. Ye and A. B'), ['A. B']);
  assert.throws(() => coAuthors('A. B and C. D'), /does not include/);
  assert.equal(joinNames(['A', 'B', 'C']), 'A, B and C');
  const accepted = news.find(item => item.id === '2026-11-12-sosym-paper-accepted');
  const camera = accepted.resources.find(resource => resource.label === 'Camera-ready version (arXiv)');
  assert.deepEqual(post.resources[0], camera);
  // The tool and artefact repository follows the camera-ready version, on the post and on the publication.
  const artefact = { label: 'QANAD tool and artefact (GitHub)', url: 'https://github.com/RandallYe/QANAD' };
  assert.deepEqual(post.resources[1], artefact);
  assert.ok(publication.resources.some(resource => resource.url === artefact.url && resource.label === artefact.label));
  for (const id of ['2026-11-12-sosym-paper-accepted', '20240229-submission-jss']) {
    assert.ok(post.resources.some(resource => resource.url === `/news/#${id}`), id);
    assert.ok(news.some(item => item.id === id), id);
  }
  assert.ok(post.resources.some(resource => resource.url === `/publications/#${post.publication}`));
  assert.ok(accepted.resources.some(resource => resource.url === url && resource.label.startsWith('Related post: ')));
  assert.ok(publication.resources.some(resource => resource.url === url && resource.label.startsWith('Related post: ')));
});

test('the QANAD framework figure is a committed SVG, themed like the other figures', async () => {
  const { themeSvg } = await import('../src/lib/themed-svg.ts');
  const post = JSON.parse(read('src/data/posts.json')).find(post => post.id === 'qanad-review-timeline');
  const svgPath = 'posts/qanad_review_timeline/detailed_framework.svg';
  // The SVG is the source; its hash is recorded as an addition to the edited copy. The PDF it was
  // converted from is not retained, published or linked.
  assert.deepEqual(post.origin.additions, [{ path: svgPath, sha256: createHash('sha256').update(readFileSync(new URL(svgPath, root))).digest('hex') }]);
  assert.match(post.origin.note, /draw\.io PDF export \(SHA-256 549dd84c[0-9a-f]+\), which is not retained/);
  assert.ok(!existsSync(new URL('posts/qanad_review_timeline/detailed_framework.pdf', root)));
  assert.ok(!existsSync(new URL('public/posts/qanad_review_timeline/', root)));
  assert.ok(!post.resources.some(resource => resource.url.includes('detailed_framework')));
  const figure = post.body.match(/<figure><img src="\/posts\/qanad_review_timeline\/detailed_framework\.svg" alt="(Workflow diagram of the QANAD framework\.[^"]+)"><figcaption>(Figure 1\. The detailed QANAD framework[^<]+)<\/figcaption><\/figure>/);
  assert.ok(figure, 'figure with alt text and caption');
  // It sits in the January 2026 section, after the sentence about the new high-level workflow section.
  const section = post.body.slice(post.body.indexOf('<h2 id="january-2026-from-prose-to-rules">'), post.body.indexOf('<h2 id="july-2026'));
  assert.ok(section.includes('high-level workflow section') && section.includes(figure[0]));
  const source = read(svgPath);
  const svg = themeSvg(source, 'figure-detailed_framework', figure[1]);
  for (const [, id] of svg.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) assert.ok(svg.includes(` id="${id}"`), id);
  assert.throws(() => themeSvg(source.replace('xlink:href="#glyph', 'xlink:href="https://example.org/#glyph'), 'bad', 'x'), /links are not inlined/);
  const css = read('src/styles/global.css');
  for (const [, attribute, colour] of source.matchAll(/\s(fill|stroke)="(#[0-9A-F]{6})"/g)) {
    assert.ok(css.includes(`.themed-figure [${attribute}="${colour}"] { ${attribute}:var(--fig-`), `unmapped ${attribute} ${colour}`);
  }
  assert.equal(post.thumbnail, `/${svgPath}`);
  assert.equal(post.thumbnailAlt, 'Figure 1. The detailed QANAD framework');
});
