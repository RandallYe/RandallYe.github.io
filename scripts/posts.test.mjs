import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('posts contain the two selected archive articles, the SEFM/DataMod report and the AI-FSE post', () => {
  const posts = JSON.parse(read('src/data/posts.json'));
  assert.deepEqual(posts.map(post => post.id).sort(), ['ai-formal-software-engineering', 'sefm-datamod-report', 'steady-state-probabilities', 'temporal-logic']);
  const audit = JSON.parse(read('docs/old-entry-inventory.json'));
  for (const post of posts) {
    if (post.sourcePath.startsWith('post/')) {
      const source = audit.files.find(file => file.path === post.sourcePath);
      assert.equal(post.sourceSha256, source.sha256);
    } else {
      const source = readFileSync(new URL(`public/${post.sourcePath}`, root));
      assert.equal(post.sourceSha256, createHash('sha256').update(source).digest('hex'));
    }
    assert.ok(!post.body.includes('<script'));
    assert.ok(post.thumbnailAlt && post.thumbnailSource, post.id);
    assert.ok(existsSync(new URL(`public${post.thumbnail}`, root)), post.thumbnail);
    const thumbSource = post.thumbnailSource.startsWith('post/') ? `public/old_entry/${post.thumbnailSource}` : `public/${post.thumbnailSource}`;
    assert.ok(existsSync(new URL(thumbSource, root)), post.thumbnailSource);
    assert.ok(!post.body.includes('twitter.com/intent'));
    for (const match of post.body.matchAll(/src="(\/old_entry\/[^"#]+)"/g)) assert.ok(existsSync(new URL(`public${match[1]}`, root)), match[1]);
    for (const match of post.body.matchAll(/src="(\/posts\/[^"#]+)"/g)) assert.ok(existsSync(new URL(`public${match[1]}`, root)), match[1]);
  }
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
  const { renderMarkdownPost, SOURCE_PATH } = await import('./migrate-markdown-post.mjs');
  const { typesetArticle } = await import('../src/lib/article-math.ts');
  const post = JSON.parse(read('src/data/posts.json')).find(post => post.id === 'ai-formal-software-engineering');
  const source = readFileSync(new URL(SOURCE_PATH, root));
  assert.equal(post.sourcePath, SOURCE_PATH);
  assert.deepEqual(readFileSync(new URL(`public/${SOURCE_PATH}`, root)), source);
  assert.equal(post.sourceSha256, createHash('sha256').update(source).digest('hex'));
  const rendered = renderMarkdownPost(source.toString('utf8'));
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
  for (const [, src] of figures) {
    assert.ok(existsSync(new URL(`public${src}`, root)), src);
    assert.deepEqual(readFileSync(new URL(`public${src}`, root)), readFileSync(new URL(src.slice(1), root)), src);
  }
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
