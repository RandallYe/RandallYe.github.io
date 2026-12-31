"""Verify selected posts, original figures, internal anchors and server-rendered maths."""
import re
from pathlib import Path
from html.parser import HTMLParser
import os
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1] / 'dist'
BASE = '/' + os.environ.get('ASTRO_BASE', '/').strip('/')
BASE = BASE.rstrip('/') + '/'

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.math = 0
        self.images = []
        self.figures = []
        self.ids = []
        self.links = []
        self.bundled = []
        self.frames = []
        self.feed(path.read_text())
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'math': self.math += 1
        if 'id' in attrs: self.ids.append(attrs['id'])
        if tag == 'svg' and 'themed-figure' in attrs.get('class', '').split(): self.figures.append(attrs)
        if tag == 'img' and ('/old_entry/post/' in attrs.get('src', '') or '/posts/SEFM_DataMod/' in attrs.get('src', '') or '/posts/formal_AI_workflow/' in attrs.get('src', '')): self.images.append(attrs)
        if tag == 'iframe': self.frames.append(attrs)
        if tag == 'a': self.links.append(attrs.get('href', ''))
        # Markdown-post PNG figures are bundled by Vite as hashed assets under _astro/.
        if tag == 'img' and attrs.get('src', '').startswith(BASE + '_astro/') and attrs.get('src', '').endswith('.png'): self.bundled.append(attrs)

index = ROOT / 'posts/index.html'
assert index.is_file()
listing = Page(index)
TOOLS_ALT = 'The four CircusMC tools: animator, model checker, graph export and refinement'
assert len(listing.images) == 3 and len(listing.figures) == 4, 'expected three legacy thumbnails and the four Markdown-post SVGs inlined'
assert all(image.get('alt') and image.get('src', '').startswith(BASE) for image in listing.images)
assert [figure.get('aria-label') for figure in listing.figures] == [TOOLS_ALT, 'The formal analysis loop', 'Figure 1. From current strands to continuous assurance', 'Figure 1. The detailed QANAD framework']
assert all(figure.get('role') == 'img' for figure in listing.figures)
# The two steam boiler stills and the unified framework diagram are PNG thumbnails, bundled rather than published under posts/.
FRAMEWORK_ALT = 'Unified Formal Methods Framework: From Consensus Theory to Implementation'
STILL_ALT = 'Still from the animation: the boiler with its pumps, and the four processes'
CONTROL_ALT = 'Still from the page: pump 3 is blocked, and the C++ program reports that it has failed'
assert [image.get('alt') for image in listing.bundled] == [CONTROL_ALT, STILL_ALT, FRAMEWORK_ALT], listing.bundled
assert all((ROOT / image['src'][len(BASE):]).is_file() for image in listing.bundled)
# Markdown-post folders are not published: figures are inlined, and the framework PDF is not retained.
for folder in ['202612-CircusMC_lock_demo', '202612-CircusMC_steam_boilder_animation', '20261231-CircusMC_steam_boilder_control', 'Iterated_analysis_of_code_with_formal', 'Unified_formal_framework_for_blockchain', 'formal_AI_workflow', 'qanad_review_timeline']:
    assert not (ROOT / 'posts' / folder).exists(), folder
assert not list(ROOT.rglob('detailed_framework.*')), 'the framework PDF/SVG must not be published'
assert not any('/posts/formal_AI_workflow/' in image.get('src', '') for image in listing.images)
# The posts that embed a page of their own, published beside them: file, frame title, first words of the post, date.
EMBEDDED = {
    'steam-boiler-circus-animation': ('steam_boiler_story.html', 'Animated run of the steam boiler model', r'This animation plays one run', '28 December 2026'),
    'steam-boiler-circus-to-cpp': ('steam_boiler_control.html', 'The C++ control program with a simulated steam boiler', r'An <a [^>]*>earlier post</a> animated a', '31 December 2026'),
}
for slug in ['steam-boiler-circus-to-cpp', 'circusmc-three-locks', 'steam-boiler-circus-animation', 'unified-formal-framework-for-blockchain', 'formal-analysis-loop', 'temporal-logic', 'steady-state-probabilities', 'sefm-datamod-report', 'ai-formal-software-engineering', 'qanad-review-timeline']:
    assert BASE + f'posts/{slug}/' in listing.links
    path = ROOT / f'posts/{slug}/index.html'
    page = Page(path)
    assert (page.images or page.figures or slug in ('qanad-review-timeline', 'unified-formal-framework-for-blockchain', *EMBEDDED)) and all(image.get('alt') for image in page.images)
    assert len(page.ids) == len(set(page.ids)), f'{slug}: duplicate IDs'
    if slug == 'sefm-datamod-report':
        assert len(page.images) == 6
        assert all(image['src'].startswith(BASE + 'posts/SEFM_DataMod/') for image in page.images)
        assert 'https://arxiv.org/abs/2410.00676' in page.links
        assert 'https://arxiv.org/abs/2411.03943' in page.links
    assert len(page.frames) == (slug in EMBEDDED), f'{slug}: unexpected iframe'
    if slug in EMBEDDED:
        file, frame_title, opening, date = EMBEDDED[slug]
        text = path.read_text()
        frame = page.frames[0]
        assert frame.get('title') == frame_title and frame.get('loading') == 'lazy'
        assert urljoin(BASE + f'posts/{slug}/', frame['src']) == BASE + f'posts/{slug}/{file}'
        assert frame['src'] in page.links, 'the embedded page should also open on its own'
        published = ROOT / 'posts' / slug / file
        assert published.is_file()
        assert published.read_bytes() == (ROOT.parent / 'public/posts' / slug / file).read_bytes()
        assert not re.search(r'(?:https?:)?//[\w-]+\.[\w.-]+/', published.read_text()), 'the embedded page must not load remote resources'
        # Barlow is served from beside the page; every font it names exists and none is unused.
        fonts = re.findall(r'url\((fonts/[\w.-]+\.woff2)\)', published.read_text())
        assert len(fonts) == 5 and all((published.parent / font).is_file() for font in fonts), fonts
        assert sorted(path.name for path in (published.parent / 'fonts').iterdir()) == sorted(['OFL.txt', *(font.split('/')[1] for font in fonts)])
        assert not re.search(r'deviation|README|\bD\d{2}\b', published.read_text()), 'the list of deviations is not published'
        project = BASE + 'research-projects/circus-model-checker/'
        assert project in page.links and BASE + f'posts/{slug}/' in Page(ROOT / 'research-projects/circus-model-checker/index.html').links
        # The still from the page is only a thumbnail, not part of the post.
        article = text.split('<article class="post-body"', 1)[1].split('</article>', 1)[0]
        assert not page.images and not page.figures and not page.bundled and page.math == 0
        assert '<img' not in article and re.match(r'^[^>]*>\s*<p>' + opening, article), 'the post should open with its first paragraph'
        assert date in text and 'Working notes — technical review' not in text
    if slug == 'circusmc-three-locks':
        text = path.read_text()
        article = text.split('<article class="post-body"', 1)[1].split('</article>', 1)[0]
        # The picture of the four tools leads the article, inlined so that it follows the theme. It is
        # wide, so on a small screen it scrolls in its own box.
        assert not page.images and not page.bundled and len(page.figures) == 1 and page.math == 0
        assert re.match(r'^[^>]*><figure><div class="figure-scroll" tabindex="0" role="group" aria-label="Scrollable diagram"><svg class="themed-figure"', article), 'the picture of the tools should lead the article'
        lead = page.figures[0]
        assert lead.get('role') == 'img' and lead.get('aria-label', '').startswith('Four small drawings.') and 'data-fixed-palette' not in lead
        assert '<img' not in article and ' style=' not in article
        assert not list(ROOT.rglob('four-tools*')), 'the picture is inlined, not published as a file'
        assert '<h1>CircusMC: four tools, one question: what can happen next?</h1>' in re.sub(r'<h1[^>]*>', '<h1>', text)
        # The interactive page is linked, not embedded, and is published beside the post with its font licences.
        assert page.links.count('circusmc-three-locks.html') == 1
        published = ROOT / 'posts' / slug / 'circusmc-three-locks.html'
        assert published.read_bytes() == (ROOT.parent / 'posts/202612-CircusMC_lock_demo/circusmc-three-locks.html').read_bytes()
        assert not re.search(r'(?:https?:)?//[\w-]+\.[\w.-]+/', published.read_text()), 'the interactive page must not load remote resources'
        back = [link for link in Page(published).links if not link.startswith('#')]
        assert [urljoin(BASE + f'posts/{slug}/circusmc-three-locks.html', link) for link in back] == [BASE + f'posts/{slug}/'], 'the interactive page should link back to the post'
        assert sorted(item.name for item in published.parent.iterdir()) == ['OFL-IBM-Plex-Mono.txt', 'OFL-Literata.txt', 'circusmc-three-locks.html', 'index.html']
        project = BASE + 'research-projects/circus-model-checker/'
        assert project in page.links and BASE + f'posts/{slug}/' in Page(ROOT / 'research-projects/circus-model-checker/index.html').links
        assert '28 December 2026' in text and 'Working notes — technical review' not in text
    if slug == 'unified-formal-framework-for-blockchain':
        text = path.read_text()
        article = text.split('<article class="post-body"', 1)[1].split('</article>', 1)[0]
        # The author's PNG framework diagram leads the article as a bundled, sized, eagerly loaded image.
        assert not page.images and not page.figures and len(page.bundled) == 1
        lead = page.bundled[0]
        assert re.match(r'^<article class="post-body"[^>]*><figure><img src="' + re.escape(lead['src']) + '"', '<article class="post-body"' + article), 'the framework diagram should lead the article'
        assert re.fullmatch(re.escape(BASE) + r'_astro/framework\.[\w-]+\.png', lead['src']), lead['src']
        assert (ROOT / lead['src'][len(BASE):]).is_file()
        assert lead.get('alt') == FRAMEWORK_ALT and lead.get('width') == '1500' and lead.get('height') == '820'
        assert lead.get('decoding') == 'async' and 'loading' not in lead
        assert article.count('<img') == 1 and article.count('<figure') == 1 and '<figcaption' not in article and 'framework.svg' not in text
        # The author's text diagram stays in a code block.
        assert article.count('<pre>') == 1 and '[ Theoretical Consensus Papers ]' in article and '6. Future Extensions in the Vision' in article
        assert page.math == 8, page.math
        assert '17 December 2026' in text and 'katex-error' not in text and 'Working notes — technical review' not in text
        for link in ['https://github.com/input-output-hk/csp-ptree-agda', 'https://github.com/input-output-hk/agda-cardano-common/tree/main/src/Network_CSP_Model']:
            assert link in page.links, link
    if slug == 'formal-analysis-loop':
        text = path.read_text()
        # The author's two figures are inlined without captions and keep their dusk palette.
        assert len(page.figures) == 2
        assert all(figure.get('data-fixed-palette') == 'true' for figure in page.figures)
        assert all(figure.get('aria-label') for figure in page.figures)
        assert page.figures[0].get('aria-label', '').startswith('A loop of six stages')
        assert all(figure.get('role') == 'img' and figure.get('viewbox') for figure in page.figures)
        assert text.count('<figcaption') == 0
        assert 'fill="#1a0f1f"' in text and 'fill="#ff8fa3"' in text
        assert ' style=' not in text and ' style="background' not in text
        article = text.split('<article class="post-body"', 1)[1].split('</article>', 1)[0]
        assert '<img' not in article
        assert '10 December 2026' in text and 'Date to be confirmed' not in text and 'katex-error' not in text
        assert not (ROOT / 'posts' / 'Iterated_analysis_of_code_with_formal').exists()
        assert not any('Iterated_analysis_of_code_with_formal' in image.get('src', '') for image in page.images)
        assert page.math == 0
        for link in [
            'https://github.com/IntersectMBO/ouroboros-consensus/tree/a030e37fe37dabe277ca5ff3addd06f798d13f38',
            'https://github.com/IntersectMBO/ouroboros-consensus/tree/89d8569de16c99bbea4d160bdd728e5c5ddd64fc',
            'https://github.com/IntersectMBO/ouroboros-network/tree/2f1c154f248659b89523d5679ca532f442e7ed2a',
            'https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/Cardano_network/LeiosFetchKernel/README.md',
            'https://github.com/input-output-hk/agda-cardano-common/tree/kangfeng/cardano_network_models/src/Network_CSP_Model/Cardano_network/LeiosFetchKernel/docs',
            'https://github.com/RandallYe/ouroboros-consensus/tree/leiosfetch-repro-tests-89d8569de',
            'https://github.com/RandallYe/ouroboros-consensus/tree/leiosfetch-fixes-89d8569de',
            'https://github.com/IntersectMBO/ouroboros-consensus/pull/2574',
            'https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/ConnectionManagement/CM_Summary.md',
            'https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/ConnectionManagement/reviews/connection-management-identified-issues-summary.md',
            'https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/ConnectionManagement/SourceReplay/README.md',
        ]:
            assert link in page.links, link
    elif slug == 'temporal-logic':
        assert all(image['src'].startswith(BASE + 'old_entry/') for image in page.images)
    elif slug == 'ai-formal-software-engineering':
        # Figures are inlined so they follow the theme toggle; none remain as <img>.
        assert not any('/posts/formal_AI_workflow/' in image.get('src', '') for image in page.images)
        assert [figure.get('aria-label', '')[:10] for figure in page.figures] == [f'Figure {n}. ' for n in range(1, 8)]
        assert all(figure.get('role') == 'img' and figure.get('viewbox') for figure in page.figures)
        assert path.read_text().count('<figcaption>Figure ') == 7
        assert page.math == 8, page.math
        text = path.read_text()
        assert '1 December 2026' in text and 'Date to be confirmed' not in text and 'Working notes — technical review' not in text and 'katex-error' not in text
        assert 'https://github.com/input-output-hk/csp-ptree-agda' in page.links
        assert 'https://doi.org/10.1145/2699417' not in page.links and 'https://arxiv.org/abs/2404.16075' not in page.links
        reading = path.read_text().split('id="further-reading"', 1)[1].split('<hr>', 1)[0]
        routes = ['research-projects/', 'research-projects/csp-agda-interaction-trees/', 'research-projects/cardano-network-csp/', 'research-projects/cardano-trace-verifier/', 'research-projects/cardano-connection-manager/']
        assert [f'href="{BASE}{route}"' in reading for route in routes] == [True] * 5, 'further reading should link to Ongoing work at the configured base'
        assert all((ROOT / route / 'index.html').is_file() for route in routes)
        assert 'github.com' not in reading
    if slug == 'qanad-review-timeline':
        text = path.read_text()
        timeline = text.split('<ol class="post-timeline" aria-labelledby="the-timeline-at-a-glance"', 1)[1].split('</ol>', 1)[0]
        assert 'id="the-timeline-at-a-glance"' in text and '<table' not in text
        assert timeline.count('<li class="post-timeline-item"') == 6 and timeline.count('<time datetime="') == 12
        assert '<time datetime="2024-02-29">29 Feb 2024</time>' in timeline and '<time datetime="2026-11-12">12 Nov 2026</time>' in timeline
        assert timeline.count('<dt>Outcome</dt>') == 6 and '<dd>Accepted</dd>' in timeline
        # Each stage carries a summary, a labelled key-changes list with one highlight, and a working section link.
        assert timeline.count('<p class="post-timeline-summary">') == 6 and timeline.count('<mark>') == 6
        assert len(re.findall(r'<p class="post-timeline-key" id="([\w-]+)">Key changes[^<]*</p><ul class="post-timeline-changes" aria-labelledby="\1">', timeline)) == 6
        anchors = re.findall(r'<a href="#([\w-]+)">Read more in', timeline)
        assert len(anchors) == 6 and all(f'id="{anchor}"' in text for anchor in anchors), anchors
        assert 'With F. Yan and S. Gerasimou' in text and '1 December 2026' in text
        assert len(page.figures) == 1 and page.figures[0].get('aria-label', '').startswith('Workflow diagram of the QANAD framework.')
        assert '<figcaption>Figure 1. The detailed QANAD framework' in text
        assert not any('detailed_framework' in link for link in page.links)
        assert 'detailed_framework.svg"' not in text, 'the framework figure should be inlined'
        assert '<div class="figure-scroll" tabindex="0" role="group" aria-label="Scrollable diagram"><svg class="themed-figure"' in text
        assert 'figure-scroll' not in (ROOT / 'posts/ai-formal-software-engineering/index.html').read_text()
        for link in ['https://arxiv.org/abs/2403.00169', 'https://github.com/RandallYe/QANAD', BASE + 'publications/#quantitative-activity-diagrams', BASE + 'news/#2026-11-12-sosym-paper-accepted', BASE + 'news/#20240229-submission-jss']:
            assert link in page.links, link
        for removed in ['Mirandola', 'Reviewer 1', 'Reviewer 2', 'Reviewer 3']:
            assert removed not in text, removed
    if slug == 'steady-state-probabilities':
        assert page.math > 50, page.math
        assert 'Working notes — technical review' in path.read_text()
        assert 'katex-error' not in path.read_text()
    elif slug == 'temporal-logic':
        assert page.math == 0
        assert 'https://plato.stanford.edu/entries/logic-temporal/' in page.links
for excluded in ['quantum-superposition', 'stochastic', 'bdi-model', 'robosoft-evolving-robot', 'robosoft-testing-robotic-systems']:
    assert not (ROOT / f'posts/{excluded}/index.html').exists()
assert BASE + 'posts/sefm-datamod-report/' in listing.links
alias = ROOT / 'Posts/SEFM_DataMod/cheddar_updates.html'
assert alias.exists()
redirect_page = Page(alias)
redirect = next((href for href in redirect_page.links if 'sefm-datamod-report' in href), None)
assert redirect and urljoin(BASE + 'Posts/SEFM_DataMod/cheddar_updates.html', redirect) == BASE + 'posts/sefm-datamod-report/'
latest = BASE + 'posts/steam-boiler-circus-to-cpp/'
locks = BASE + 'posts/circusmc-three-locks/'
boiler = BASE + 'posts/steam-boiler-circus-animation/'
framework = BASE + 'posts/unified-formal-framework-for-blockchain/'
loop = BASE + 'posts/formal-analysis-loop/'
ai = BASE + 'posts/ai-formal-software-engineering/'
home = Page(ROOT / 'index.html')
home_text = (ROOT / 'index.html').read_text()
assert BASE + 'posts/' in home.links and 'id="latest-post"' in home_text, 'home page should feature the latest post'
# The latest post's picture is the only post figure on the homepage.
latest_card = home_text.split('id="latest-post"', 1)[1].split('</section>', 1)[0]
assert not home.figures and not home.frames and [image.get('alt') for image in home.bundled] == [CONTROL_ALT], home.bundled
assert '<svg' not in latest_card and latest_card.count('<img class="visual-entry-image"') == 1 and 'visual-entry-text' not in latest_card
assert len(home.ids) == len(set(home.ids)), 'home: duplicate IDs'
# The AI post leaves the homepage card but stays the newest AI-related entry in the list and in news.
assert ai in Page(ROOT / 'news/index.html').links
qanad = BASE + 'posts/qanad-review-timeline/'
assert latest in home.links and locks not in home.links and boiler not in home.links and framework not in home.links and loop not in home.links and ai not in home.links and qanad not in home.links
assert listing.links.index(latest) < listing.links.index(locks) < listing.links.index(boiler) < listing.links.index(framework) < listing.links.index(loop) < listing.links.index(ai) < listing.links.index(qanad)
assert qanad in Page(ROOT / 'news/index.html').links and qanad in Page(ROOT / 'publications/index.html').links
for project in ['csp-agda-interaction-trees', 'cardano-network-csp', 'cardano-trace-verifier', 'cardano-connection-manager']:
    assert ai in Page(ROOT / f'research-projects/{project}/index.html').links, project
print(f'Post output checks passed at {BASE}: ten posts, the theme-aware CircusMC locks picture, interactive page, font licences and project links, the thumbnail, embedded page, frame, local fonts and project links of both steam boiler posts, the QANAD timeline, framework figure, thumbnail and links, inline theme-aware SVG figures and thumbnails (no published Markdown-post folders), the C++ steam boiler post as the homepage latest post, the bundled PNG lead figure and thumbnail of the unified framework post, Ongoing work further reading, news and ongoing-work links, original figures/references, native MathML and archive exclusions.')
