import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('posts contain the two selected archive articles, the SEFM/DataMod report and seven authored Markdown posts', () => {
  const posts = JSON.parse(read('src/data/posts.json'));
  assert.deepEqual(posts.map(post => post.id).sort(), ['ai-formal-software-engineering', 'circusmc-three-locks', 'formal-analysis-loop', 'qanad-review-timeline', 'sefm-datamod-report', 'steady-state-probabilities', 'steam-boiler-circus-animation', 'steam-boiler-circus-to-cpp', 'temporal-logic', 'unified-formal-framework-for-blockchain']);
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
    // Markdown-post thumbnails are read from posts/ (SVGs inlined, PNGs bundled); other thumbnails are published files.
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
  // Markdown-post folders are not copied into public/: it holds the preserved SEFM report and
  // the generated copies of the two steam boiler pages and the CircusMC locks page, and nothing else.
  assert.deepEqual(readdirSync(new URL('public/posts/', root)).sort(), ['SEFM_DataMod', 'circusmc-three-locks', 'steam-boiler-circus-animation', 'steam-boiler-circus-to-cpp']);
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
  assert.throws(() => renderMarkdownPost('# Title\n\n*Standfirst*\n\n![Figure](other.jpg)\n'), /relative image/);
  // A `./` prefix is not resolved, so a figure written that way fails instead of shipping broken.
  assert.throws(() => renderMarkdownPost('# Title\n\n*Standfirst*\n\n![Figure](./a.png)\n'), /relative image/);
  // PNG figures are resolved like SVGs; the build later bundles them as hashed assets.
  assert.equal(renderMarkdownPost('# Title\n\n*Standfirst*\n\n![A raster diagram](a.png)\n', '/assets/').body, '<figure><img src="/assets/a.png" alt="A raster diagram"></figure>');
  const { body } = renderMarkdownPost('# Title\n\n*Standfirst*\n\n![Figure 1. A](a.svg)\n\n*Figure 1. Caption.*\n', '/assets/');
  assert.equal(body, '<figure><img src="/assets/a.svg" alt="Figure 1. A"><figcaption>Figure 1. Caption.</figcaption></figure>\n');
  // A figure may have descriptive alt text and no caption; no empty <figcaption> is emitted.
  const uncaptioned = renderMarkdownPost('# Title\n\n*Standfirst*\n\n![A descriptive alt](a.svg)\n', '/assets/');
  assert.equal(uncaptioned.body, '<figure><img src="/assets/a.svg" alt="A descriptive alt"></figure>');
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

test('the author’s formal analysis loop figures keep their dusk palette in both themes', async () => {
  const { themeSvg } = await import('../src/lib/themed-svg.ts');
  const css = read('src/styles/global.css');
  const dir = 'posts/Iterated_analysis_of_code_with_formal/';
  const names = ['formal-analysis-loop-ring', 'formal-analysis-loop-rounds-layers'];
  const page = names.map(name => {
    const source = read(`${dir}${name}.svg`);
    const svg = themeSvg(source, `figure-${name}`, 'The formal analysis loop', { fixedPalette: true });
    assert.ok(!source.includes('style='), `${name}: the authored source has no inline styles`);
    assert.equal((source.match(/paint-order="stroke"/g) ?? []).length, 1, `${name}: label halo uses a presentation attribute`);
    // Only IDs, references and the accessible name change.
    const strip = markup => markup
      .replace(/\s(?:id|aria-labelledby|aria-label|class|data-fixed-palette)="[^"]*"/g, '')
      .replace(/url\(#[^)]+\)/g, 'url()');
    assert.equal(strip(svg), strip(source).trim(), name);
    assert.ok(svg.startsWith('<svg class="themed-figure" data-fixed-palette="true" aria-label="The formal analysis loop" '), name);
    assert.equal((svg.match(/aria-label=/g) ?? []).length, 1, `${name}: the source aria-label is replaced, not duplicated`);
    assert.ok(!svg.includes('style='), `${name}: inline styles are not emitted`);
    for (const [, id] of svg.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) assert.ok(svg.includes(` id="${id}"`), id);
    const colours = markup => [...markup.matchAll(/\s(fill|stroke)="(#[0-9A-Fa-f]{6}|none)"/g)].map(match => `${match[1]}=${match[2]}`);
    assert.deepEqual(colours(svg), colours(source), `${name}: authored colours are preserved`);
    return svg;
  }).join('');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  // The fixed marker scopes the one override needed for the shared palette mapping.
  assert.ok(css.includes(':root .themed-figure[data-fixed-palette] { --fig-paper:#FFFFFF; }'));
});

test('the formal analysis loop post is rebuilt from the author’s Markdown with two uncaptioned figures', async () => {
  const { MARKDOWN_POSTS, buildPostRecord, newestFirst } = await import('./migrate-markdown-post.mjs');
  const posts = JSON.parse(read('src/data/posts.json'));
  const post = posts.find(post => post.id === 'formal-analysis-loop');
  const config = MARKDOWN_POSTS.find(entry => entry.id === post.id);
  const source = readFileSync(new URL(post.sourcePath, root));
  assert.equal(post.sourcePath, 'posts/Iterated_analysis_of_code_with_formal/formal-analysis-loop.md');
  assert.equal(post.sourceSha256, createHash('sha256').update(source).digest('hex'));
  assert.deepEqual(buildPostRecord(config), post);
  assert.deepEqual([...posts].sort(newestFirst), posts);
  assert.equal(posts[4].id, 'formal-analysis-loop');
  assert.equal(post.date, '2026-12-10');
  assert.equal(post.dateLabel, '10 December 2026');
  assert.equal(post.title, 'Formal analysis loop: AI reads, Agda models, Haskell tests, the team decides');
  assert.equal(post.summary, 'Six stages, two independent checks on Cardano networking code, and a team that has the last word.');
  const figures = [...post.body.matchAll(/<figure><img src="([^"]+)" alt="([^"]+)"><\/figure>/g)];
  assert.equal(figures.length, 2);
  assert.equal((post.body.match(/<figcaption/g) ?? []).length, 0);
  assert.deepEqual(figures.map(([, src]) => src), [
    '/posts/Iterated_analysis_of_code_with_formal/formal-analysis-loop-ring.svg',
    '/posts/Iterated_analysis_of_code_with_formal/formal-analysis-loop-rounds-layers.svg',
  ]);
  for (const [, src] of figures) assert.ok(existsSync(new URL(src.slice(1), root)), src);
  assert.ok(!/<h1\b/.test(post.body));
  assert.equal((post.body.match(/<table>/g) || []).length, 2);
  assert.ok(post.body.includes('<h2 id="where-each-analysis-stands">'));
  assert.ok(post.body.includes('<h2 id="what-the-checks-do-not-establish">'));
  assert.equal(post.thumbnail, '/posts/Iterated_analysis_of_code_with_formal/formal-analysis-loop-ring.svg');
  assert.equal(post.thumbnailAlt, 'The formal analysis loop');
  assert.equal(post.fixedPalette, true);
  // The author's own copy needs no provenance note and lists its links inline.
  assert.ok(!('resources' in post) && !('origin' in post));
  assert.ok(post.body.includes('https://github.com/IntersectMBO/ouroboros-network/tree/2f1c154f248659b89523d5679ca532f442e7ed2a'));
  assert.ok(!post.body.includes('style='));
});

test('the unified framework post is rebuilt from the author’s Markdown with its PNG lead figure, text diagram and maths', async () => {
  const { MARKDOWN_POSTS, buildPostRecord } = await import('./migrate-markdown-post.mjs');
  const { typesetArticle } = await import('../src/lib/article-math.ts');
  const posts = JSON.parse(read('src/data/posts.json'));
  const post = posts.find(post => post.id === 'unified-formal-framework-for-blockchain');
  const source = read(post.sourcePath);
  assert.equal(post.sourcePath, 'posts/Unified_formal_framework_for_blockchain/bridge_gaps_from_theoretical_blockchain_consensus_papers_to_product_implementations.md');
  assert.equal(post.sourceSha256, createHash('sha256').update(source).digest('hex'));
  assert.deepEqual(buildPostRecord(MARKDOWN_POSTS.find(entry => entry.id === post.id)), post);
  assert.equal(posts[3].id, post.id);
  assert.equal(post.date, '2026-12-17');
  assert.equal(post.dateLabel, '17 December 2026');
  assert.equal(post.title, 'Bridge gaps from theoretical blockchain consensus protocol papers to product implementations: formal methods perspective?');
  assert.equal(post.summary, 'A vision for a unified formal methods framework, mechanized in Agda, connecting theoretical consensus specifications to certified production implementations.');
  assert.ok(!/<h1\b/.test(post.body));
  // The author's framework diagram is a PNG (the draft named a framework.svg that does not exist).
  // It leads the body, uncaptioned, and is also the thumbnail.
  const lead = '<figure><img src="/posts/Unified_formal_framework_for_blockchain/framework.png" alt="Unified Formal Methods Framework: From Consensus Theory to Implementation"></figure>';
  assert.ok(post.body.startsWith(lead));
  assert.equal((post.body.match(/<img\b/g) ?? []).length, 1);
  assert.ok(!post.body.includes('framework.svg') && !post.body.includes('<figcaption'));
  assert.equal(post.thumbnail, '/posts/Unified_formal_framework_for_blockchain/framework.png');
  assert.equal(post.thumbnailSource, 'posts/Unified_formal_framework_for_blockchain/framework.png');
  assert.equal(post.thumbnailAlt, 'Unified Formal Methods Framework: From Consensus Theory to Implementation');
  assert.ok(!('resources' in post) && !('origin' in post));
  // The author's diagram is text in a code block and is kept character for character.
  const diagram = source.match(/\n```\n([\s\S]*?)```\n/)[1];
  assert.ok(diagram.includes('┌───') && diagram.includes('csp-ptree-agda'));
  const typeset = typesetArticle(post.body);
  const block = typeset.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/)[1];
  assert.equal(block.replaceAll('&amp;', '&'), diagram);
  assert.equal((typeset.match(/<math /g) ?? []).length, 8);
  assert.ok(!typeset.includes('$') && !typeset.includes('katex-error'));
});

// A post's embedded page is published as a copy that names local Barlow files, and nothing else is changed.
const checkBarlowCopy = (config, { ANIMATION_FONTS, publishedAnimation }) => {
  // The published copy is the source with its Google Fonts stylesheet replaced, and only that.
  const source = read(`${config.dir}${config.animation}`);
  const published = read(`public/posts/${config.id}/${config.animation}`);
  const fonts = source.match(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/[^"]*">\n/g);
  assert.equal(fonts.length, 1);
  assert.equal(published, publishedAnimation(source));
  const [before, after] = source.split(fonts[0]);
  assert.ok(published.startsWith(before) && published.endsWith(after));
  const faces = published.slice(before.length, published.length - after.length);
  assert.match(faces, /^<style>\n(?:@font-face\{[^{}]+\}\n)+<\/style>\n$/);
  // The Barlow files sit beside the page under relative URLs, unmodified, with their licence.
  assert.deepEqual(readdirSync(new URL(`public/posts/${config.id}/`, root)).sort(), ['fonts', config.animation]);
  assert.deepEqual([...faces.matchAll(/url\(([^)]+)\)/g)].map(match => match[1]), ANIMATION_FONTS.map(({ file }) => `fonts/${file}`));
  assert.equal(faces.match(/font-display:swap/g).length, ANIMATION_FONTS.length);
  assert.deepEqual(ANIMATION_FONTS.map(({ family, weight }) => `${family} ${weight}`), ['Barlow 400', 'Barlow 500', 'Barlow 600', 'Barlow Condensed 500', 'Barlow Condensed 600']);
  assert.deepEqual(readdirSync(new URL(`public/posts/${config.id}/fonts/`, root)).sort(), ['OFL.txt', ...ANIMATION_FONTS.map(({ file }) => file)].sort());
  for (const { file, sha256 } of ANIMATION_FONTS) {
    assert.equal(createHash('sha256').update(readFileSync(new URL(`public/posts/${config.id}/fonts/${file}`, root))).digest('hex'), sha256, file);
  }
  assert.match(read(`public/posts/${config.id}/fonts/OFL.txt`), /The Barlow Project Authors[\s\S]*SIL Open Font License, Version 1\.1/);
  // The list of deviations is not published, so neither copy may refer to it.
  for (const page of [source, published]) assert.ok(!/deviation|README|\bD\d{2}\b/.test(page));
  assert.ok(!/(?:https?:)?\/\/[\w-]+\.[\w.-]+\//.test(published), 'no remote URLs');
  assert.throws(() => publishedAnimation(published), /Google Fonts/);
  assert.throws(() => publishedAnimation(source.replace('</head>', '<script src="https://example.org/x.js"></script></head>')), /remote/);
};

test('the steam boiler post embeds a published copy of its animation with local Barlow fonts', async () => {
  const migration = await import('./migrate-markdown-post.mjs');
  const { MARKDOWN_POSTS, buildPostRecord, internalLinks } = migration;
  const posts = JSON.parse(read('src/data/posts.json'));
  const post = posts.find(post => post.id === 'steam-boiler-circus-animation');
  const config = MARKDOWN_POSTS.find(entry => entry.id === post.id);
  assert.equal(post.sourcePath, 'posts/202612-CircusMC_steam_boilder_animation/readme.md');
  assert.deepEqual(buildPostRecord(config), post);
  assert.equal(posts[2].id, post.id);
  assert.equal(post.date, '2026-12-28');
  assert.equal(post.dateLabel, '28 December 2026');
  assert.equal(post.title, 'Steam boiler control: an animated Circus model');
  assert.ok(post.summary.length > 40);
  // The front matter and title are consumed, not rendered.
  assert.ok(post.body.startsWith('<p>This animation plays one run of a steam boiler control program'));
  // A still from the animation is the thumbnail only; the post itself opens with the animation.
  assert.ok(!/<img\b|<figure\b/.test(post.body));
  assert.equal(post.thumbnail, '/posts/202612-CircusMC_steam_boilder_animation/steam-boiler-cycle-8.png');
  assert.equal(post.thumbnailAlt, 'Still from the animation: the boiler with its pumps, and the four processes');
  assert.ok(!('resources' in post) && !('origin' in post));
  // One titled frame, addressed relative to /posts/<slug>/ so that it works under any base.
  const frames = [...post.body.matchAll(/<iframe\b[^>]*>/g)].map(([tag]) => tag);
  assert.equal(frames.length, 1);
  assert.match(frames[0], /\ssrc="steam_boiler_story\.html"/);
  assert.match(frames[0], /\stitle="Animated run of the steam boiler model"/);
  assert.ok(post.body.includes('<a href="steam_boiler_story.html">'));
  // The post and the project it belongs to link to each other.
  assert.deepEqual(internalLinks(post.body), ['/research-projects/circus-model-checker/']);
  assert.match(read('src/content/research-projects/circus-model-checker.md').split('\n---\n')[0], /^    url: \/posts\/steam-boiler-circus-animation\/$/m);
  checkBarlowCopy(config, migration);
});

test('the C++ steam boiler post embeds its recorded runs and quotes what the page and its checks show', async () => {
  const migration = await import('./migrate-markdown-post.mjs');
  const { MARKDOWN_POSTS, buildPostRecord, internalLinks } = migration;
  const posts = JSON.parse(read('src/data/posts.json'));
  const post = posts.find(post => post.id === 'steam-boiler-circus-to-cpp');
  assert.ok(post, 'steam-boiler-circus-to-cpp is not in posts.json');
  const config = MARKDOWN_POSTS.find(entry => entry.id === post.id);
  assert.equal(post.sourcePath, 'posts/20261231-CircusMC_steam_boilder_control/readme.md');
  assert.deepEqual(buildPostRecord(config), post);
  assert.equal(posts[0].id, post.id);
  assert.equal(post.date, '2026-12-31');
  assert.equal(post.dateLabel, '31 December 2026');
  assert.equal(post.title, 'Steam boiler control: from a Circus model to a C++ program');
  assert.ok(post.body.startsWith('<p>An <a href="/posts/steam-boiler-circus-animation/">earlier post</a>'));
  // A still from the page is the thumbnail only.
  assert.ok(!/<img\b|<figure\b/.test(post.body));
  assert.equal(post.thumbnail, `/${config.dir}steam-boiler-message-9.png`);
  assert.deepEqual(readdirSync(new URL(config.dir, root)).sort(), ['readme.md', 'steam-boiler-message-9.png', 'steam_boiler_control.html']);
  const frames = [...post.body.matchAll(/<iframe\b[^>]*>/g)].map(([tag]) => tag);
  assert.equal(frames.length, 1);
  assert.match(frames[0], /\ssrc="steam_boiler_control\.html"/);
  assert.match(frames[0], /\stitle="The C\+\+ control program with a simulated steam boiler"/);
  assert.ok(post.body.includes('<a href="steam_boiler_control.html">'));
  assert.deepEqual(internalLinks(post.body), ['/posts/steam-boiler-circus-animation/', '/research-projects/circus-model-checker/']);
  assert.match(read('src/content/research-projects/circus-model-checker.md').split('\n---\n')[0], /^    url: \/posts\/steam-boiler-circus-to-cpp\/$/m);
  // The post says "eleven recorded runs". The thumbnail shows the ninth message of the run with pump 3 blocked.
  const { runs } = JSON.parse(read(`${config.dir}${config.animation}`).match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]);
  assert.equal(Object.keys(runs).length, 11);
  // The commands for the project's repository are not published, since the site does not link to it.
  assert.ok(!/python3|repository/.test(read(`${config.dir}${config.animation}`)));
  assert.ok(post.body.includes('eleven recorded runs'));
  assert.match(runs['pump-blocked'].cycles[8].report, /^report 9 mode=degraded .*pump_failures=pfail3 /);
  // The Timer example: following the program's rule gives the six rows of the table, and then the first one again.
  const rows = [...post.body.matchAll(/<tr>\n<td>(?:<code>)?[^<]*(?:<\/code>)?<\/td>\n<td>(\d)<\/td>\n<td>(\d)<\/td>\n<td><code>(\w+)<\/code><\/td>/g)].map(([, time, ticks, event]) => [Number(time), Number(ticks), event]);
  assert.equal(rows.length, 6);
  let [time, ticks] = [0, 0];
  for (const row of [...rows, rows[0]]) {
    const event = ticks === 0 ? 'startcycle' : 'clocktick';
    assert.deepEqual(row, [time, ticks, event]);
    if (event === 'clocktick') time = (time + 1) % 5;
    ticks = ticks === 0 ? 5 : ticks - 1;
  }
  assert.ok(post.body.includes('refinement argument with machine-checked steps'));
  checkBarlowCopy(config, migration);
});

test('the CircusMC locks post leads with its theme-aware picture and links to an unchanged copy of the interactive page', async () => {
  const { MARKDOWN_POSTS, buildPostRecord, internalLinks, publishedAnimation } = await import('./migrate-markdown-post.mjs');
  const posts = JSON.parse(read('src/data/posts.json'));
  const post = posts.find(post => post.id === 'circusmc-three-locks');
  assert.ok(post, 'circusmc-three-locks is not in posts.json');
  const config = MARKDOWN_POSTS.find(entry => entry.id === post.id);
  assert.equal(post.sourcePath, 'posts/202612-CircusMC_lock_demo/readme.md');
  assert.deepEqual(buildPostRecord(config), post);
  // It shares its date with the steam boiler post and was published later.
  assert.equal(posts[1].id, post.id);
  assert.equal(post.sameDayOrder, 1);
  assert.equal(post.date, '2026-12-28');
  assert.equal(post.dateLabel, '28 December 2026');
  assert.equal(post.title, 'CircusMC: four tools, one question: what can happen next?');
  // No number of locks: the refinement part uses four others besides the first three.
  assert.equal(post.summary, "Small locks, explored with CircusMC's animator, model checker, graph export and refinement checker.");
  assert.ok(!('resources' in post) && !('origin' in post));
  // The picture leads the post and is its thumbnail.
  const picture = '/posts/202612-CircusMC_lock_demo/four-tools.svg';
  assert.ok(post.body.startsWith(`<figure><img src="${picture}" alt="Four small drawings.`));
  assert.equal(post.body.match(/<img\b/g).length, 1);
  assert.equal(post.thumbnail, picture);
  // It is an SVG that follows both themes: every colour has a mapping, and no raster copy is left.
  assert.deepEqual(readdirSync(new URL(config.dir, root)).sort(), ['circusmc-three-locks.html', 'four-tools.svg', 'readme.md']);
  const { themeSvg } = await import('../src/lib/themed-svg.ts');
  const css = read('src/styles/global.css');
  const drawing = read(picture.slice(1));
  assert.ok(!/\s(?:style|class|id)=|url\(|<image/.test(drawing), 'presentation attributes only');
  assert.ok(!post.fixedPalette);
  const colours = [...drawing.matchAll(/\s(fill|stroke)="([^"]+)"/g)].filter(([, , colour]) => colour !== 'none');
  for (const [, attribute, colour] of colours) {
    assert.ok(css.includes(`.themed-figure [${attribute}="${colour}"] { ${attribute}:var(--fig-`), `unmapped ${attribute} ${colour}`);
  }
  const inlined = themeSvg(drawing, 'figure-four-tools', 'Four tools');
  assert.ok(inlined.startsWith('<svg class="themed-figure" aria-label="Four tools" ') && inlined.includes(' role="img"'));
  // Counts from the interactive page: configurations and steps of the lock, once per state graph,
  // each with one unreachable place, and the specification (3, 4) beside the lock (8, 14).
  const parts = drawing.split('<!-- ').slice(1).map(part => [part.split(' -->')[0], (part.match(/<circle /g) ?? []).length, (part.match(/ fill="none"/g) ?? []).length]);
  assert.deepEqual(parts, [['Animator', 34, 40], ['Model checker', 34, 40], ['Graph export', 34, 40], ['Refinement', 11, 18]]);
  for (const [heading] of parts) assert.ok(drawing.includes(`>${heading}</text>`), heading);
  // The interactive page is a long article of its own, so it is linked rather than embedded.
  assert.ok(post.body.includes('<a href="circusmc-three-locks.html">'));
  assert.ok(!post.body.includes('<iframe'));
  assert.deepEqual(internalLinks(post.body), ['/research-projects/circus-model-checker/']);
  assert.match(read('src/content/research-projects/circus-model-checker.md').split('\n---\n')[0], /^    url: \/posts\/circusmc-three-locks\/$/m);
  // The page carries its own fonts, so the published copy is the source, byte for byte.
  const source = read(`${config.dir}circusmc-three-locks.html`);
  assert.equal(read(`public/posts/${post.id}/circusmc-three-locks.html`), source);
  assert.equal(publishedAnimation(source, { embeddedFonts: true }), source);
  // The numbers quoted in the post are those the page recorded from CircusMC.
  assert.ok(post.body.includes('33 configurations') && source.includes('INVARIANT HOLDS over 33 configs'));
  // Each embedded font family has its licence beside the page.
  assert.deepEqual(readdirSync(new URL(`public/posts/${post.id}/`, root)).sort(), ['OFL-IBM-Plex-Mono.txt', 'OFL-Literata.txt', 'circusmc-three-locks.html']);
  assert.deepEqual([...new Set([...source.matchAll(/font-family: '([^']+)';/g)].map(match => match[1]))].sort(), ['CircusMC Mono', 'Literata']);
  // “Plex” is a reserved font name, so the reduced font has its own name; the original is only credited.
  const markup = source.replace(/base64,[A-Za-z0-9+/=]+/g, '');
  assert.deepEqual(markup.match(/[^\n]*Plex[^\n]*/g), ['<style>/* Literata and CircusMC Mono, both under the SIL Open Font License 1.1, reduced to the characters used here. CircusMC Mono is a renamed, reduced version of IBM Plex Mono. */']);
  assert.equal(markup.match(/"CircusMC Mono"/g).length, 4);
  // The page leads back to the post, whose folder it is published in.
  assert.match(markup, /<header class="band" id="top">\n<p><a href="\.\/">Back to the post<\/a><\/p>\n<div class="head"><div><h1>/);
  assert.equal(markup.match(/href="\.\/"/g).length, 1);
  assert.match(read(`public/posts/${post.id}/OFL-Literata.txt`), /The Literata Project Authors[\s\S]*SIL OPEN FONT LICENSE Version 1\.1/);
  assert.match(read(`public/posts/${post.id}/OFL-IBM-Plex-Mono.txt`), /IBM Corp\.[\s\S]*SIL OPEN FONT LICENSE Version 1\.1/);
  // Embedded fonts are opt-in, and the option still rejects anything remote or missing.
  const embedded = { embeddedFonts: true };
  assert.throws(() => publishedAnimation(source), /Google Fonts/);
  assert.throws(() => publishedAnimation(source.replace('</head>', '<link rel="stylesheet" href="https://fonts.googleapis.com/markup?family=Barlow">\n</head>'), embedded), /Google Fonts/);
  assert.throws(() => publishedAnimation(source.replace('url(data:font/woff2', 'url(fonts/x.woff2'), embedded), /embed/);
  assert.throws(() => publishedAnimation('<!DOCTYPE html><title>No fonts</title>', embedded), /embed/);
  assert.throws(() => publishedAnimation(source.replace('</head>', '<script src="https://example.org/x.js"></script></head>'), embedded), /remote/);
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
  assert.deepEqual(posts.slice(0, 6).map(entry => entry.id), ['steam-boiler-circus-to-cpp', 'circusmc-three-locks', 'steam-boiler-circus-animation', 'unified-formal-framework-for-blockchain', 'formal-analysis-loop', 'ai-formal-software-engineering']);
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

test('Markdown-post PNG figures are bundled with their size, and only <figure> images are resolved', async () => {
  const source = read('src/lib/post-figures.ts');
  // The SEFM report's own copy under posts/ is not bundled; its images stay published from public/.
  assert.ok(source.includes("import.meta.glob<ImageMetadata>(['/posts/**/*.png', '!/posts/SEFM_DataMod/**']"));
  assert.ok(source.includes('width="${width}" height="${height}" decoding="async"'));
  const thumb = read('src/components/PostThumbnail.astro');
  assert.ok(thumb.includes('isBundledPostPng(src) ? postRasterSrc(src)'));

  // The SEFM report's plain <img> references keep their public paths and are not <figure> images.
  const report = JSON.parse(read('src/data/posts.json')).find(post => post.id === 'sefm-datamod-report');
  assert.ok(!/<figure><img src="\/posts\//.test(report.body));
  const png = readFileSync(new URL('posts/Unified_formal_framework_for_blockchain/framework.png', root));
  assert.equal(png.readUInt32BE(16), 1500);
  assert.equal(png.readUInt32BE(20), 820);
});
